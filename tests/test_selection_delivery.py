"""A copied sketch becomes a monitored, review-only keyframe job."""
import io
import json
from pathlib import Path
import unittest
from PIL import Image
import test_sketch
import local
import preferences
import selection
import workflow


class SelectionDelivery(unittest.TestCase):
    setUp=test_sketch.Sketch.setUp
    save=test_sketch.Sketch.save
    ids=['sketch/s1/layer/add']

    def call(self,op,**args):
        return workflow.dispatch(self.q,dict(op=op,version=self.q.latest(),**args),local.probe)

    def request(self):
        self.p['sketches'][0]['layers'][0].update(kind='replace',name='cracker',replacement='foam')
        buf=io.BytesIO()
        Image.new('RGB',(160,90),'white').save(buf,'PNG')
        self.p['sketches'][0]['original']=self.q.attach('ref','png',buf.getvalue())['key']
        self.save()
        return selection.focus(self.q,self.q.latest(),'sketch',[],self.ids,dict(a=12,b=24))

    def track(self,req):
        return self.call('track-selection',token=Path(req['path']).parent.name)['jobs'][-1]

    def test_preview_and_environment(self):
        preferences.settings(dict(googlePlan='pro',preferredTool='flow'))
        r=self.request()
        d=r['data']
        self.assertFalse(self.call('poll')['jobs'])
        self.assertFalse(d['clarifications'])
        self.assertEqual(d['environment']['googlePlan'],'pro')
        self.assertEqual(d['environment']['preferredTool'],'flow')
        self.assertIn('delivery',d['reading']['required'])
        self.assertIn('references',d['reading']['optional'])
        self.assertIn('one concise question',d['policy']['clarification'])
        s=d['changes'][0]['after']
        self.assertEqual((s['layer']['target'],s['layer']['replacement']),('cracker','foam'))
        self.assertEqual(len(list(Path(r['path']).parent.glob('*preview.png'))),1)
        with Image.open(s['preview']) as im:
            self.assertEqual(im.getpixel((100,40))[:3],(255,255,255))
            self.assertLess(im.getpixel((5,40))[1],255)
            self.assertGreater(im.getpixel((5,40))[1],0)
        preferences.settings(dict(googlePlan='unspecified'))
        new=selection.focus(self.q,self.q.latest(),'sketch',[],self.ids,dict(a=12,b=24))
        self.assertNotEqual(r['path'],new['path'])
        self.assertEqual(json.loads(Path(r['path']).read_bytes()),d)

    def test_watched_return_requires_review(self):
        r=self.request()
        j=self.track(r)
        self.assertEqual(j['id'],self.track(r)['id'])
        self.assertEqual(len(self.call('poll')['jobs']),1)
        self.assertEqual(j['status'],'waiting')
        dest=Path(j['output'])
        self.assertEqual(dest,Path(r['path']).parent/'output/keyframe.png')
        self.assertEqual(j['frame'],20)
        self.assertIn('foam',j['task']['text'])
        for size,fmt in [((10,10),'PNG'),((160,90),'JPEG'),((160,90),'PNG')]:
            Image.new('RGB',size).save(dest,fmt)
            expected='ready' if size==(160,90) and fmt=='PNG' else 'invalid'
            self.assertEqual(self.call('poll')['jobs'][0]['status'],expected)
        result=self.call('receive',id=j['id'])
        self.assertTrue(result['candidate'])
        self.assertEqual(self.q.latest(),j['version'])
        self.p['review']=result['review']
        self.save()
        self.assertEqual(self.call('poll')['jobs'][0]['status'],'compare')
        with self.assertRaises(ValueError):
            self.call('prepare',kind='video',parent=j['id'])

    def test_tamper_and_stale_return(self):
        r=self.request()
        j=self.track(r)
        path=Path(j['output'])
        path.symlink_to(Path(r['data']['changes'][0]['after']['original']))
        self.assertEqual(self.call('poll')['jobs'][0]['status'],'invalid')
        path.unlink()
        Image.new('RGB',(160,90)).save(path)
        self.p['sketches'][0]['layers'][0]['replacement']='towel'
        self.save()
        self.assertEqual(self.call('poll')['jobs'][0]['status'],'invalid')
        with self.assertRaises(ValueError):
            self.call('receive',id=j['id'])
        with self.assertRaises(ValueError):
            selection.request_path(self.q,self.q.latest(),'../outside')

    def test_nested_selection_has_no_conflicting_delivery(self):
        self.request()
        j=self.call('prepare',kind='key',layers=self.ids,scope=dict(a=12,b=24))['jobs'][0]
        req=selection.read(Path(j['path']))
        self.assertIn('foam',req['request']['text'])
        self.assertIn('environment',req)
        self.assertIn('selection',req['reading']['requiredIfPresent'])
        self.assertNotIn('file',selection.read(Path(req['selection']))['delivery'])
