"""Isolated local CLI integration. No model calls."""
import sys,os,json,unittest,tempfile,time
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'app'))
import desk, runtime

class Desk(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root=Path(tmp.name)
        self.q=SimpleNamespace(DATA=root,N=80,latest=lambda:'v1',sketch_frame=lambda k,n:b'png')
        self.enterContext(patch.object(runtime,'DATA',root))
        self.file=root/'test-cli'
        self.file.write_text('#!/bin/sh\ncat >/dev/null\nsleep .16\necho \'{"type":"item.completed","item":{"type":"agent_message","text":"ready"}}\'\necho \'{"type":"turn.completed","usage":{"input_tokens":10,"output_tokens":4,"cached_input_tokens":3}}\'\n')
        self.file.chmod(0o755)
        self.enterContext(patch.object(desk,'binary',lambda name:str(self.file) if name in desk.agents else None))
        self.payload=dict(role='direction',agent='codex',a=2,b=23,frame=3,version='v1',confirm=True,title='test',prompt='test')
    def op(self,op,**params):
        return desk.dispatch(self.q,dict(op=op,**params))
    def wait(self):
        for i in range(240):
            rows=self.op('list')['jobs']
            if all(j['state'] not in ('running','queued') for j in rows):return rows
            time.sleep(.03)
        self.fail('queue stuck')
    def test_reject(self):
        for change in [dict(frame=24),dict(a=-1),dict(b=81),dict(version='old'),dict(confirm=False),dict(agent='other')]:
            with self.assertRaises(ValueError):self.op('enqueue',**{**self.payload,**change})
    @unittest.skipIf(os.name=='nt','POSIX fixture')
    def test_queue(self):
        from threading import Event
        started,release=Event(),Event()
        original=desk.invoke
        def gate(q,j,handle):
            started.set()
            if not release.wait(5):raise RuntimeError('queue test timeout')
            return original(q,j,handle)
        self.enterContext(patch.object(desk,'invoke',gate))
        self.addCleanup(release.set)
        for i in range(4):
            rows=self.op('enqueue',**dict(self.payload,title=str(i)))['jobs']
            if i==0:self.assertTrue(started.wait(2))
        self.assertTrue(rows[-1]['overlap'])
        self.op('cancel',id=rows[1]['id'])
        self.op('first',id=rows[3]['id'])
        self.op('edit',id=rows[3]['id'],prompt='changed')
        release.set()
        result=self.wait()
        self.assertEqual([j['title'] for j in result if j['state']=='done'],['0','3','2'])
        self.assertEqual(next(j for j in result if j['title']=='3')['prompt'],'changed')
        self.assertEqual(result[0]['reply'],'ready')
        self.assertEqual(result[0]['usage']['total'],14)
    @unittest.skipIf(os.name=='nt','POSIX fixture')
    def test_claude(self):
        self.file.write_text('#!/bin/sh\ncat >/dev/null\necho \'{"type":"result","result":"ok","usage":{"input_tokens":2,"cache_read_input_tokens":7,"output_tokens":5}}\'\n')
        self.op('enqueue',**dict(self.payload,agent='claude',attachment=dict(key='source',n=3)))
        j=self.wait()[0]
        self.assertEqual((j['reply'],j['usage']['total']),('ok',14))
        self.assertFalse(list((self.q.DATA/'desk-frames').glob('*')))
    def test_version_boundary(self):
        with patch.object(desk.threading.Thread,'start'):
            row=self.op('enqueue',**self.payload)['jobs'][0]
            self.q.latest=lambda:'v2'
            with self.assertRaises(ValueError):self.op('edit',id=row['id'],prompt='new')
            with patch.object(desk,'invoke') as invoke:
                desk.worker(self.q)
                invoke.assert_not_called()
            self.assertEqual(self.op('list')['jobs'][0]['state'],'interrupted')

    def test_edit_preserves_context(self):
        with patch.object(desk.threading.Thread,'start'):
            req=dict(self.payload,message='original',prompt='CUT 2\noriginal',title='original')
            row=self.op('enqueue',**req)['jobs'][0]
            result=self.op('edit',id=row['id'],prompt='new')['jobs'][0]
            self.assertEqual((result['prompt'],result['title']),('CUT 2\nnew','new'))
            self.op('cancel',id=row['id'])

    def test_live_text(self):
        j=dict(agent='claude',reply='')
        desk.parse(j,dict(type='assistant',message=dict(content=[dict(type='text',text='preview')])))
        self.assertEqual(j['reply'],'preview')
        desk.parse(j,dict(type='result',result='done'))
        self.assertEqual(j['reply'],'done')
        self.assertNotIn('usage',j)

    def test_request_version(self):
        with self.assertRaises(ValueError):
            self.op('enqueue',**self.payload,requestVersion='previous')
        self.assertFalse(self.op('list')['jobs'])

    def test_draft_isolation(self):
        self.op('draft',key='task-1',value=' 질문 ')
        self.op('draft',key='task-2',value='different')
        other=SimpleNamespace(DATA=self.q.DATA/'other')
        self.assertEqual(desk.dispatch(other,{'op':'drafts'}),{})
        self.assertEqual(self.op('drafts')['task-1'],' 질문 ')
        self.op('draft',key='task-1',value='')
        self.assertEqual(self.op('drafts'),{'task-2':'different'})
        self.assertFalse((self.q.DATA/'HANDOFF.md').exists())

    def test_preview_is_frozen(self):
        import base64,io,hashlib
        from PIL import Image
        image=io.BytesIO()
        Image.new('RGB',(2,2),'yellow').save(image,format='PNG')
        encoded=base64.b64encode(image.getvalue()).decode()
        with patch.object(desk.threading.Thread,'start'):
            with self.assertRaises(ValueError):
                self.op('enqueue',**self.payload,attachment=dict(key='source',n=3),png='bad!')
            job=self.op('enqueue',**self.payload,attachment=dict(key='source',n=3),png=encoded)['jobs'][0]
            self.assertEqual(self.op('snapshot',id=job['id'])['png'],encoded)
            self.assertNotIn(encoded,desk.path(self.q).read_text())
            self.assertEqual(job['attachment']['sha256'],hashlib.sha256(image.getvalue()).hexdigest())
            self.op('cancel',id=job['id'])
            with self.assertRaises(ValueError):self.op('snapshot',id=job['id'])

    def test_camera_not_motion(self):
        self.op('settings',rules='',style=dict(camera='pan',motion='wave'))
        self.assertEqual(self.op('list')['style'],dict(camera='pan',motion='wave'))

    def test_resume(self):
        desk.save(self.q,dict(jobs=[dict(id='z',state='running')]))
        self.assertEqual(self.op('list')['jobs'][0]['state'],'interrupted')
    def test_series(self):
        opts=dict(analysis='codex',review='claude',rules='protect faces',style={'hook':'test'})
        self.op('template',name='story',template=opts)
        self.op('settings',**opts)
        info=self.op('list')
        self.assertEqual(info['rules'],opts['rules'])
        self.assertEqual(info['templates']['story'],opts)
        self.assertEqual(info['settings']['review'],'claude')
        self.assertFalse((self.q.DATA/'HANDOFF.md').exists())
