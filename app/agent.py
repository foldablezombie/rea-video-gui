"""Local command-line client for an editor-enabled session. Python standard library only."""
import argparse
import base64
import http.client
import json
import os
from pathlib import Path
import re
import sys


def data_dir():
    if sys.platform == 'win32':
        root = os.getenv('LOCALAPPDATA', Path.home()/'AppData/Local')
    elif sys.platform == 'darwin':
        root = Path.home()/'Library/Application Support'
    else:
        root = os.getenv('XDG_DATA_HOME',Path.home()/'.local/share')
    return Path(os.getenv('REA_GUI_DATA',Path(root)/'rea-video-gui')).expanduser()


def call(session, payload):
    if not re.fullmatch('[a-f0-9]{16}',session):
        raise ValueError('Invalid session ID')
    path = data_dir()/'control'/(session+'.json')
    if path.is_symlink() or not path.is_file():
        raise ValueError('Session unavailable. Enable local control in the editor.')
    settings = json.loads(path.read_text(encoding='utf8'))
    conn = http.client.HTTPConnection('127.0.0.1',int(settings['port']),timeout=67)
    try:
        conn.request('POST','/rea-control/v1',json.dumps(payload,ensure_ascii=False).encode(),
                     {'Content-Type':'application/json','Authorization':'Bearer '+settings['secret']})
        return json.loads(conn.getresponse().read())
    finally:
        conn.close()


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('session')
    sub=parser.add_subparsers(dest='op',required=True)
    for name in ['state','targets','recording']:
        sub.add_parser(name)
    sub.add_parser('changes').add_argument('since',type=int)
    img=sub.add_parser('frame')
    img.add_argument('output',type=Path)
    img.add_argument('--time',type=float)
    img.add_argument('--width',type=int,default=640)
    img.add_argument('--crop',nargs=4,type=float,metavar=('X','Y','W','H'))
    img.add_argument('--base',help='Video key from state, e.g. source')
    for name in ('run','replay'):
        cmd=sub.add_parser(name)
        cmd.add_argument('file',help='JSON file or - for stdin')
        cmd.add_argument('--expect',type=int,help='Require a specific state revision')
    a=parser.parse_args()
    body={'op':a.op}
    if a.op=='frame':
        if a.output.exists():
            raise ValueError('Choose a new output path')
        body.update({k:v for k,v in vars(a).items() if k in ('time','width','crop','base') and v is not None})
    elif a.op=='changes':
        body.update(since=a.since)
    elif a.op in ('run','replay'):
        raw=json.loads(sys.stdin.buffer.read() if a.file=='-' else Path(a.file).read_bytes())
        if a.op=='run':
            body['commands']=raw
        else:
            body['recording']=raw
        if a.expect is not None:
            body['expect']=a.expect
    result=call(a.session,body)
    if a.op=='frame' and 'jpeg' in result:
        image=base64.b64decode(result.pop('jpeg'),validate=True)
        with a.output.open('xb') as out:
            out.write(image)
        result['file']=str(a.output)
    print(json.dumps(result,ensure_ascii=False,separators=(',',':')))
    return 0 if result.get('ok') else 1


if __name__=='__main__':
    try:
        if hasattr(sys.stdout,'reconfigure'):
            sys.stdout.reconfigure(encoding='utf-8')
        sys.exit(main())
    except (OSError,ValueError,KeyError,http.client.HTTPException) as exc:
        print(json.dumps({'ok':False,'error':str(exc)}),file=sys.stderr)
        sys.exit(2)
