"""The native window passes paths to scan/open, never media to the importer."""
import http.client
import json
from pathlib import Path
import sys
import tempfile
import threading
import unittest
import unicodedata
from unittest.mock import patch

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'app'))
import local, projects, runtime


class Desktop(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name).resolve()
        self.data = self.root / "data"
        scope = patch.object(runtime, "DATA", self.data)
        scope.start()
        self.addCleanup(scope.stop)
        self.http = local.server()
        self.http.desktop = True
        self.addCleanup(self.http.server_close)
        threading.Thread(target=self.http.serve_forever, args=(0.02,), daemon=True).start()
        self.addCleanup(self.http.shutdown)

    def request(self, path, data=None, expected=200):
        conn = http.client.HTTPConnection(self.http.host, timeout=15)
        try:
            headers = {'Origin': 'http://' + self.http.host, 'X-REA': 'local'}
            conn.request('GET' if data is None else 'POST', path,
                         None if data is None else json.dumps(data).encode(), headers)
            response = conn.getresponse()
            body = json.loads(response.read())
            self.assertEqual(response.status, expected, body)
            return body
        finally:
            conn.close()

    def test_native_roundtrip(self):
        root = self.root / "원본 & Maru's 01"
        root.mkdir()
        video = root / 'one.mp4'
        local.ff(['-f','lavfi','-i','color=size=160x90:rate=24:duration=1',
                  '-pix_fmt','yuv420p','-c:v','libx264',video])
        before = video.stat()
        for save in ('', str(self.root)):
            original = local.Project(projects.list_options(str(root))[0][1], Path(save) if save else None)
            original.INITIAL['memo'] = '기존 기록'
            previous = original.save(original.INITIAL,'')['version']
            prefix = self.http.prefix
            label, = self.request(prefix+'scan', {'root':str(root)})['options']
            opened = self.request(prefix+'open',dict(root=str(root),label=label,index=0,saveRoot=save))
            data = self.request(opened['url']+'data')
            self.assertEqual(Path(data['root']),root)
            self.assertEqual(data['importName'],'')
            self.assertEqual(data['version'],previous)
            self.assertEqual(data['state']['memo'],'기존 기록')
            self.assertEqual(Path(data['output']),original.DATA)
            exported = Path(self.request(opened['url']+'export-json',{'state':data['state']})['path'])
            self.assertEqual(json.loads(exported.read_text())['memo'],'기존 기록')
            self.assertEqual(exported.parent, original.DATA/'downloads')
            if sys.platform=='darwin':
                alt = unicodedata.normalize('NFC',str(root))
                reopened = local.Project(projects.list_options(alt)[0][1],Path(save) if save else None)
                self.assertEqual(reopened.latest(),previous)
                self.assertEqual(reopened.DATA,original.DATA)
        self.assertEqual(list(root.iterdir()),[video])
        self.assertEqual(video.stat().st_ino,before.st_ino)
        self.assertEqual(video.stat().st_mtime_ns,before.st_mtime_ns)
        self.assertFalse((self.data/'imports').exists())
        (root/'two.mp4').touch()
        self.assertEqual(len(self.request(prefix+'scan',{'root':str(root)})['options']),2)

    def test_upload_disabled_and_invalid_drop(self):
        self.request(self.http.prefix+'drop?header=2', {},404)
        self.request(self.http.prefix+'scan',{'root':str(self.root/'no-such-path')},400)
        self.assertFalse(self.data.exists())

    @unittest.skipIf(sys.platform=='win32','POSIX folder names')
    def test_path_preserved(self):
        root = self.root / '말미 공백 " '
        root.mkdir()
        self.assertEqual(projects.directory(str(root)),root)
