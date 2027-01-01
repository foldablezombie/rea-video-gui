"""Offline integration checks for returned media, reviewer corrections and undo."""
import json
import io
from pathlib import Path
from copy import deepcopy
import unittest
from PIL import Image
import test_sketch
import deliveries
import finishing
import local
import reviewflow as rv
import selection
import workflow


class Finish(unittest.TestCase):
    def setUp(self):
        test_sketch.Sketch.setUp(self)
        self.layer='sketch/s1/layer/add'
        self.t=dict(id='test',title='Foam',text='Original instructions',a=18,b=24,layers=[self.layer],candidates=[])
        self.p['review']=dict(schema='rea.review/1',tasks=[self.t],log=[])
        self.root=self.q.PROJECT
        self.dest=self.root/'clip.mp4'
        local.ff(['-f','lavfi','-i','color=white:size=160x90:rate=24','-frames:v',6,'-c:v','libx264',self.dest])
        self.save()

    def save(self):
        self.v=self.q.save(self.p,self.q.latest())['version']

    def candidate(self,key=False):
        if key:
            data=dict(lane='key',name='k.png',key=self.p['sketches'][0]['original'],frame=20)
        else:
            data=dict(lane='video',name='A.mp4',key=self.q.attach('clip','mp4',self.dest.read_bytes())['key'])
        self.c=rv.candidate(self.q,self.p,self.t,data,local.probe)
        self.save()

    def op(self,action,**kw):
        d=dict(op=action,version=self.v,state=self.p,task=self.t['id'],candidate=self.c['id'],**kw)
        return finishing.dispatch(self.q,d,local.probe,local.ff)

    def delivery(self,op='scan',**kw):
        return deliveries.dispatch(self.q,dict(op=op,state=deepcopy(self.p),version=self.v,folder=str(self.root),**kw),local.probe,local.ff)

    def bundle(self):
        return self.delivery('template',task='test')

    def write(self,b):
        (self.root/'results.json').write_text(json.dumps(b))

    def mask(self,x,y):
        m=Image.new('L',self.q.size)
        m.paste(255,(x,0,y,90))
        return self.q.attach('ref','png',finishing.png(m))['key']

    def anchor(self,f,x=0):
        self.op('anchor',frame=f,edit=self.mask(x,140),protect=self.mask(0,10),interpolate=True)

    def test_bundle_scan_and_audio(self):
        b=self.bundle()
        Image.new('RGB',self.q.size,'orange').save(self.root/'keyframe.png')
        local.ff(['-f','lavfi','-i','sine=frequency=400:duration=0.25',self.root/'audio.wav'])
        b['results']+= [dict(b['results'][0]),dict(b['results'][1],a=0),dict(b['results'][0],file='absent.png')]
        self.write(b)
        rows=self.delivery()['rows']
        self.assertEqual([r.get('error') for r in rows],[None,None,None,'이미 등록한 결과입니다.',rv.STALE,'파일 누락'])
        self.assertFalse(self.t['candidates'])
        chosen=[x['signature'] for x in rows[1:3]]
        returned=self.delivery('import',selected=chosen)
        self.p['review']=returned['review']
        self.t=self.p['review']['tasks'][0]
        self.assertEqual([x['lane'] for x in self.t['candidates']],['video','audio'])
        video=rv.slice_lane(self.p,'video',0,48)
        original=rv.slice_lane(self.p,'audio',0,48)
        e=rv.decide(self.q,self.p,dict(op='approve',candidate=self.t['candidates'][-1]['id'],task='test'))
        self.save()
        self.assertEqual(video,rv.slice_lane(self.p,'video',0,48))
        self.assertTrue(rv.slice_lane(self.p,'audio',18,24)[0]['music'])
        rv.decide(self.q,self.p,dict(op='restore',event=e['id'],task='test'))
        self.assertEqual(original,rv.slice_lane(self.p,'audio',0,48))

    def test_plain_and_untrusted(self):
        self.q.units=[]
        self.save()
        b=self.bundle()
        self.assertEqual(b['results'][1]['units'],[])
        (self.root/'link.mp4').symlink_to(self.dest)
        b['results']=[dict(b['results'][1],file=f) for f in ['../clip.mp4','link.mp4','clip.mp4']]
        self.write(b)
        rows=self.delivery()['rows']
        self.assertEqual(['error' in x for x in rows],[True,True,False])
        self.t['text']='revised'
        self.save()
        self.assertEqual(self.delivery()['rows'][-1]['error'],rv.STALE)

    def test_copied_selection(self):
        out=selection.focus(self.q,self.v,'sketch',[],[self.layer],dict(a=18,b=24))
        j=workflow.dispatch(self.q,dict(op='track-selection',version=self.v,token=Path(out['path']).parent.name),local.probe)['jobs'][0]
        b=out['data']['bundleHeader']
        b['results']=[dict(out['data']['optionalBundle'],lane='video',file='clip.mp4')]
        self.write(b)
        r=self.delivery()['rows'][0]
        self.assertEqual(r.get('task'),j['task']['id'],r)
        self.assertEqual(self.delivery('import',selected=[r['signature']])['task'],j['task']['id'])

    def test_multiple_stills_update_the_tracked_request(self):
        request=selection.focus(self.q,self.v,'sketch',[],[self.layer],dict(a=18,b=24))
        def workflow_call(op,**args):
            return workflow.dispatch(self.q,dict(op=op,version=self.v,**args),local.probe)['jobs'][0]
        j=workflow_call('track-selection',token=Path(request['path']).parent.name)
        data=request['data']
        rows=[]
        for color in ['green','white']:
            file=color+'.png'
            Image.new('RGB',self.q.size,color).save(self.root/file)
            rows.append(dict(data['optionalBundle'],lane='key',frame=20,file=file))
        self.write(dict(data['bundleHeader'],results=rows))
        imported=self.delivery('import',selected=[r['signature'] for r in self.delivery()['rows']])
        self.p['review']=imported['review']
        self.t=rv.find(self.p['review']['tasks'],imported['task'])
        self.save()
        self.assertEqual(workflow_call('poll')['status'],'compare')
        self.c=self.t['candidates'][1]
        self.op('inspect')
        self.op('patch',confirm=True)
        self.save()
        polled=workflow_call('poll')
        self.assertEqual((polled['id'],polled['status'],polled['candidate']),(j['id'],'approve',self.c['id']))

    def test_range_patch_protection_and_restore(self):
        self.candidate()
        original=deepcopy(self.p['timeline'])
        with self.assertRaises(ValueError):rv.decide(self.q,self.p,dict(op='approve',task='test',candidate=self.c['id']))
        r=self.op('inspect')['audit']
        self.assertEqual(r['missing'],[18,19,21,22,23])
        self.assertEqual(r['hit'],list(range(18,24)))
        with self.assertRaises(ValueError):self.op('patch',confirm=True)
        self.anchor(19)
        self.anchor(22,30)
        scope=dict(a=19,b=23)
        self.assertEqual(self.op('frame',frame=20)['hit'],8100)
        audit=self.op('inspect',scope=scope)['audit']
        self.assertFalse(audit['missing'])
        self.assertEqual(audit['outsideTime'],[18,23])
        e=self.op('patch',scope=scope,confirm=True)['result']
        self.assertTrue(e['masked'])
        self.assertEqual(rv.slice_lane(self.p,'audio',0,48),[dict(l='audio',offset=0,a=0,b=48,gain=100)])
        self.assertEqual([(x['a'],x['b']) for x in self.p['timeline']['items'] if x.get('clip')],[(19,23)])
        path=self.q.asset(e['after'][0]['clip'],'clip')
        raw=local.ff(['-i',path,'-pix_fmt','gray','-f','rawvideo','-'])
        self.assertEqual(len(raw),160*90*4)
        self.assertEqual([raw[i] for i in (1,40,100,160*90*3+15)],[0,255,0,0])
        self.save()
        rv.decide(self.q,self.p,dict(op='restore',task='test',event=e['id']))
        self.save()
        self.assertEqual(sorted(original['items'],key=lambda x:x['l']),sorted(self.p['timeline']['items'],key=lambda x:x['l']))

    def test_still_patch_and_invalidated_approval(self):
        self.candidate(True)
        self.op('inspect')
        e=self.op('patch',confirm=True)['result']
        with Image.open(self.q.asset(e['after'][0]['ref'],'ref')) as im:
            self.assertEqual(im.getpixel((110,20)),(0,0,0))
            self.assertEqual(im.getpixel((10,20)),(255,0,0))
        with self.assertRaises(ValueError):self.op('patch',confirm=True)

    def test_loop_padding_and_export(self):
        self.candidate()
        for mode,frames,width in [('loop',10,480),('export',6,320)]:
            result=self.op(mode,pad=2)
            v=local.probe(result['path'])['video']
            self.assertEqual((int(v['nb_frames']),v['width']),(frames,width))

    def test_interpolation_cut_and_correction(self):
        self.candidate()
        self.anchor(18)
        self.anchor(23,50)
        self.q.SHOTS=[dict(start=0),dict(start=21/24)]
        self.assertFalse(finishing.Masks(self.q,self.p,self.t,self.c).pair(20)['valid'])
        self.anchor(20)
        self.anchor(21,50)
        self.assertIn(21,self.op('inspect')['audit']['jump'])
        self.op('anchor',remove=True,frame=20,interpolate=True)
        self.assertNotIn('audit',self.c)

    def test_retry_isolation(self):
        self.t['layers'].append('sketch/s1/layer/protect')
        self.candidate()
        result=self.op('retry',scope=dict(a=19,b=22),title='B',layers=[self.layer],reason='Lower only')
        self.save()
        req=selection.focus(self.q,self.v,'sketch',[],[],dict(a=19,b=22),result['task'])['data']
        self.assertEqual(req['retry']['candidate'],self.c['id'])
        self.assertNotIn('Original instructions',json.dumps(req))
        self.assertEqual(len(req['changes']),1)
        self.assertTrue(req['protection'])
        self.assertEqual(req['changes'][0]['after']['layer']['instruction'],'Lower only')
