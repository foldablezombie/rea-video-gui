"""Opt-in control on a temporary loopback server. No user projects or settings."""
import http.client
import os
from pathlib import Path
import sys
import tempfile
import threading
import unittest
from concurrent.futures import ThreadPoolExecutor
from unittest.mock import patch

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'app'))
import agent
import control
import local
import runtime


class ControlTests(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root=Path(tmp.name)
        self.enterContext(patch.object(runtime,'DATA',self.root))
        self.enterContext(patch.dict(os.environ,REA_GUI_DATA=tmp.name))
        server=local.server()
        self.server=server
        self.ctrl=server.control
        thread=threading.Thread(target=server.serve_forever,args=(.025,),daemon=True)
        thread.start()
        self.addCleanup(thread.join,2)
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        self.addCleanup(self.ctrl.close)

    def post(self,auth,body=b'{}',**extra):
        conn=http.client.HTTPConnection('127.0.0.1',self.server.server_port,timeout=2)
        try:
            conn.request('POST',control.ROUTE,body,{'Content-Type':'application/json','Authorization':auth,**extra})
            return conn.getresponse().status
        finally:
            conn.close()

    def test_off_and_revoke(self):
        self.assertFalse((self.root/'control').exists())
        self.assertEqual(self.post(''),403)
        session=self.ctrl.start('project')
        path=self.ctrl.path
        if sys.platform!='win32':
            self.assertEqual(path.stat().st_mode & 0o777,0o600)
        auth='Bearer '+self.ctrl.secret
        with self.assertRaises(ValueError):
            self.ctrl.start('another')
        self.ctrl.editor('other','control-disable',session)
        self.assertTrue(self.ctrl.authorized(auth))
        self.ctrl.editor('project','control-disable',session)
        self.assertFalse(path.exists())
        self.assertEqual(self.post(auth),403)

    def test_validation(self):
        self.ctrl.start('project')
        auth='Bearer '+self.ctrl.secret
        self.assertEqual(self.post('invalid'),403)
        self.assertEqual(self.post(auth,Origin='https://example.com'),403)
        self.assertEqual(self.post(auth,Host='example.com'),403)
        self.assertEqual(self.post(auth,b'{"op":"eval"}'),400)
        self.assertEqual(self.post(auth,b'{"op":[]}'),400)

    def test_one_job(self):
        s=self.ctrl.start('project')
        with ThreadPoolExecutor(max_workers=1) as executor:
            result=executor.submit(agent.call,s['session'],dict(op='state'))
            try:
                job=self.ctrl.editor('project','control-wait',s)
                self.assertEqual(job['request'],dict(op='state'))
                self.assertEqual(agent.call(s['session'],dict(op='state'))['error'],'busy')
                self.ctrl.editor('project','control-answer',dict(s,id=job['id'],answer={'ok':True}))
                self.assertEqual(result.result(2),dict(ok=True))
            finally:
                self.ctrl.close()

    def test_expiry(self):
        self.ctrl.start('project')
        path=self.ctrl.path
        self.ctrl.last-=control.IDLE+1
        self.assertFalse(self.ctrl.authorized('Bearer '+self.ctrl.secret))
        self.assertFalse(path.exists())
        with self.assertRaises(ValueError):
            agent.call('../test',{})
