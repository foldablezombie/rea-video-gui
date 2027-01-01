"""Single-project, opt-in mailbox between the local CLI and a live editor."""
import hmac
import json
import os
import secrets
import threading
import time

import runtime

ROUTE = '/rea-control/v1'
IDLE = 15 * 60
TIMEOUT = 60
MAX_BYTES = 512 * 1024
OPERATIONS = {'state', 'changes', 'frame', 'targets', 'recording', 'run', 'replay'}


class Control:
    def __init__(self, port):
        self.port = port
        self.lock = threading.Condition()
        self.owner = self.secret = self.path = self.pending = None
        self.last = self.heartbeat = 0

    def close(self):
        with self.lock:
            path = self.path
            self.owner = self.secret = self.path = self.pending = None
            self.lock.notify_all()
            if path:
                try:
                    path.unlink(missing_ok=True)
                except OSError:
                    pass  # Already revoked in memory.

    def _expire(self):
        now = time.monotonic()
        if self.owner and (now-self.last > IDLE or now-self.heartbeat > TIMEOUT+10):
            self.close()

    def start(self, project):
        with self.lock:
            self._expire()
            if self.owner:
                raise ValueError('이미 제어 중인 창이 있습니다.')
            directory = runtime.DATA/'control'
            directory.mkdir(mode=0o700, parents=True, exist_ok=True)
            if directory.is_symlink():
                raise ValueError('control')
            sid, secret = secrets.token_hex(8), secrets.token_hex(32)
            path = directory/(sid+'.json')
            fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
            with os.fdopen(fd, 'w', encoding='utf8') as f:
                json.dump(dict(port=self.port, secret=secret), f)
            self.path, self.secret = path, secret
            self.owner = (project, secrets.token_hex(24))
            self.last = self.heartbeat = time.monotonic()
            return dict(session=sid, channel=self.owner[1])

    def editor(self, project, operation, data):
        with self.lock:
            if operation == 'control-enable':
                return self.start(project)
            owner = (project, data.get('channel'))
            self._expire()
            if self.owner != owner:
                return {'closed': True}
            if operation == 'control-disable':
                self.close()
                return {'closed': True}
            self.heartbeat = time.monotonic()
            if operation == 'control-answer':
                job = self.pending
                if job and job['id'] == data.get('id') and job['sent']:
                    job['answer'] = data['answer']
                    self.lock.notify_all()
                return {}
            def ready():
                return self.owner != owner or (self.pending and not self.pending['sent'])
            self.lock.wait_for(ready, timeout=7)
            self._expire()
            if self.owner != owner:
                return {'closed': True}
            if not self.pending or self.pending['sent']:
                return {}
            self.pending['sent'] = True
            return {k:self.pending[k] for k in ('id','request')}

    def authorized(self, header):
        with self.lock:
            self._expire()
            return bool(self.secret and header.isascii() and
                        hmac.compare_digest(header,'Bearer '+self.secret))

    def request(self, header, data):
        with self.lock:
            if not self.authorized(header):
                return 403, {'error':'disabled_or_invalid_session'}
            if not isinstance(data,dict) or not isinstance(data.get('op'),str) or data['op'] not in OPERATIONS:
                return 400, {'error':'invalid_operation'}
            if self.pending:
                return 409, {'error':'busy'}
            self.last = time.monotonic()
            job = dict(id=secrets.token_hex(10),request=data,sent=False)
            self.pending = job
            self.lock.notify_all()
            if not self.lock.wait_for(lambda:'answer' in job or self.pending is not job, timeout=TIMEOUT):
                self.close()
                return 504, {'error':'timeout_check_editor_before_retry'}
            if 'answer' not in job:
                return 409, {'error':'session_closed'}
            if self.pending is job:
                self.pending = None
            return 200, job['answer']


def dispatch(handler):
    """No UI URL, bearer value, browser origin or editor route is exposed to the client."""
    auth = handler.headers.get('Authorization','')
    control = handler.server.control
    if (handler.command != 'POST' or handler.client_address[0] != '127.0.0.1'
            or handler.headers.get('Host') != handler.server.host
            or 'Origin' in handler.headers or not control.authorized(auth)):
        return handler.send({'error':'disabled_or_invalid_session'},403)
    length = int(handler.headers.get('Content-Length','0'))
    if not 0 < length <= MAX_BYTES or handler.headers.get_content_type() != 'application/json':
        return handler.send({'error':'invalid_payload'},400)
    data = json.loads(handler.rfile.read(length))
    code, answer = control.request(auth,data)
    handler.send(answer,code)
