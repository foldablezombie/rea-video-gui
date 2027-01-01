"""The official package stays intact. Client completion and editor import are separate."""
from pathlib import Path
import json
import os
import unittest
import zipfile
from PIL import Image
import test_sketch
import analysis_store as store
import preferences
import workflow
import local


class Analysis(unittest.TestCase):
    def setUp(self):
        test_sketch.Sketch.setUp(self)
        self.q.save(self.p,'')
        self.j=self.call('prepare',kind='analysis')['jobs'][0]
        self.root=Path(self.j['delivery']['directory'])
        self.marker=Path(self.j['delivery']['marker'])
        self.receipt=self.j['delivery']['receipt']
        (self.root/'video/shots').mkdir(parents=True)
        (self.root/'VIDEO.md').write_text('---\nvideomd: 1\nsource: {sha256: '+self.q.HASH+'}\nshots: 1\n---\n')
        (self.root/'video/shots/01.md').write_text('---\ntime: [0, 2]\n---\nFrame')
        (self.root/'breakdown.json').write_text(json.dumps(dict(shots=[{}],source=dict(sha256=self.q.HASH))))
        (self.root/'report.html').write_text('<h1 onclick="bad()">Safe</h1><script>alert(7)</script><img src="https://example.org/x">')
        (self.root/'report.md').write_text('# Report')
        (self.root/'review_answers.json').write_text(json.dumps(dict(shots=[dict(id='shot_001',evidence=['reviewed'],label_probs={'anim_2d':1})])))
        Image.new('RGB',(120,90)).save(self.root/'storyboard.jpg')

    def call(self,op,**kw):
        return workflow.dispatch(self.q,dict(op=op,version=self.q.latest(),**kw),local.probe)

    def status(self):
        return self.call('poll')['jobs'][0]['status']

    def test_report_preview_and_archive(self):
        self.assertEqual(self.status(),'collecting')
        preferences.write(self.marker,self.receipt)
        self.assertEqual(self.status(),'ready')
        self.call('receive',id=self.j['id'])
        q=local.Project((self.q.PROJECT,None,self.q.FILES['original']))
        self.assertTrue(workflow.analysis_action(q,dict(op='list'))['full'])
        self.assertEqual(workflow.analysis_action(q,dict(op='preview',name='report.html'))['text'],'<h1>Safe</h1>')
        (self.root/'stems').mkdir()
        (self.root/'stems/music.wav').write_bytes(b'wave')
        (self.root/'secret.env').write_text('do not include')
        (self.root/'ref.mp4').write_bytes(b'original video')
        result=workflow.analysis_action(q,dict(op='export',id=self.j['id']))
        with zipfile.ZipFile(result['path']) as archive:
            self.assertIsNone(archive.testzip())
            self.assertEqual(archive.read('package/stems/music.wav'),b'wave')
            self.assertIn('package/report.html',archive.namelist())
            self.assertIn('complete.json',archive.namelist())
            self.assertNotIn('package/secret.env',archive.namelist())
            self.assertNotIn('package/ref.mp4',archive.namelist())
        self.assertEqual(self.call('prepare',kind='plan')['jobs'][-1]['kind'],'plan')

    def test_delegation_and_wrong_review(self):
        req=json.loads(Path(self.j['path']).read_text())
        self.assertEqual(req['output'],str(self.root))
        self.assertIn('$rea-video',req['delivery']['instructions'])
        preferences.write(self.marker,self.receipt)
        item=dict(id='shot_002',evidence=['reviewed'],label_probs={'anim_2d':1})
        (self.root/'review_answers.json').write_text(json.dumps(dict(shots=[item,item])))
        self.assertEqual(self.status(),'partial')

    def test_invalid_or_unfinished(self):
        preferences.write(self.marker,dict(self.receipt,id='other'))
        self.assertEqual(self.status(),'invalid')
        preferences.write(self.marker,dict(self.receipt,source='mismatch'))
        self.assertEqual(self.status(),'invalid')
        preferences.write(self.marker,self.receipt)
        (self.root/'review_answers.json').write_text('{"shots":[]}')
        self.assertEqual(self.status(),'partial')
        (self.root/'breakdown.json').write_text('{}')
        self.assertEqual(self.status(),'invalid')
        with self.assertRaises(ValueError):self.call('receive',id=self.j['id'],allowPartial=True)
        self.assertFalse((workflow.home(self.q)/'analysis.json').exists())

    def test_older_packages(self):
        path=workflow.home(self.q)/'project.json'
        registry=preferences.read(path)
        registry['jobs'][0].pop('delivery')
        preferences.write(path,registry)
        (self.root/'breakdown.json').unlink()
        self.assertEqual(self.status(),'ready')
        self.assertTrue(self.call('receive',id=self.j['id'])['reload'])
        report=workflow.analysis_action(self.q,dict(op='list',id=self.j['id']))
        self.assertFalse(report['verified'])
        self.assertIn('breakdown.json',report['missing'])

    def test_paths_and_text_paging(self):
        for name in ('../request.json','/report.md','video/../VIDEO.md','bad/other.txt','video/.private.md','video/../../secrets'):
            with self.assertRaises(ValueError):store.data_path(self.root,name)
        if os.name!='nt':
            (self.root/'video/linked.md').symlink_to(self.root/'report.md')
            with self.assertRaises(ValueError):store.preview(self.root,'video/linked.md')
        content='거품'*50000
        (self.root/'report.md').write_text(content)
        a=store.preview(self.root,'report.md')
        b=store.preview(self.root,'report.md',a['more'])
        self.assertEqual(a['text']+b['text'],content)

    def test_handoff_distinguishes_complete_unverified_and_stale(self):
        import handoff
        preferences.write(self.marker,self.receipt)
        self.call('receive',id=self.j['id'])
        q=local.Project((self.q.PROJECT,None,self.q.FILES['original']))
        def check():
            return handoff.analysis_context(q,[(0,24)])
        self.assertEqual(check()['status'],'complete')
        status=workflow.dispatch(q,dict(op='analysis-status'),local.probe)
        self.assertEqual(status['status'],'complete')
        job=workflow.dispatch(q,dict(op='prepare',kind='key',text='Short test',scope=dict(a=0,b=24),version=q.latest()),local.probe)['jobs'][-1]
        req=json.loads(Path(job['path']).read_text())
        self.assertEqual(job['analysisStatus']['status'],'complete')
        self.assertEqual(req['analysisContext']['shots'][0]['id'],1)
        self.assertEqual(req['policy']['priority'][0],'scope, protection masks and approval gates')
        self.assertEqual(check()['reviewed'],1)
        self.assertTrue(check()['verified'])
        self.marker.unlink()
        self.assertEqual(check()['status'],'unverified')
        preferences.write(self.marker,dict(self.receipt,source='stale'))
        self.assertEqual(check()['status'],'invalid')
        preferences.write(self.marker,dict(self.receipt,status='partial',review='limited'))
        self.assertEqual(check()['status'],'partial')
