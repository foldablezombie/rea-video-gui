"""Regressions for the request desk, using the existing 48-frame synthetic sketch."""
from copy import deepcopy
from pathlib import Path
import json
import unittest
import test_sketch
import local
import reviewflow as flow
import selection

class Review(unittest.TestCase):
    setUp=test_sketch.Sketch.setUp

    def task(self,ids=None):
        plan={'schema':'rea.plan/1','requests':[dict(title='Foam',text='Lower the foam',
              start=.75,end=1,layers=ids or [])]}
        t=flow.import_plan(self.q,self.p,plan)[0]
        self.p['review']=dict(schema='rea.review/1',tasks=[t],log=[])
        return t

    def export(self,t):
        v=self.q.save(self.p,self.q.latest())['version']
        return selection.focus(self.q,v,'sketch',[],[],t,t['id'])['data']

    def test_empty_bitmap_is_not_a_drawing_only_request(self):
        import io
        from PIL import Image
        layer=self.p['sketches'][0]['layers'][0]
        layer.update(name='', instruction='')
        v=self.q.save(self.p,'')['version']
        ids=['sketch/s1/layer/add']
        data=selection.focus(self.q,v,'sketch',[],ids,dict(a=12,b=36))['data']
        self.assertEqual(len(data['changes']),1)
        buf=io.BytesIO()
        Image.new('RGBA',(160,90)).save(buf,format='PNG')
        layer['png']=self.q.attach('ref','png',buf.getvalue())['key']
        v=self.q.save(self.p,v)['version']
        with self.assertRaisesRegex(ValueError,'마스크 누락'):
            selection.focus(self.q,v,'sketch',[],ids,dict(a=12,b=36))

    def test_text_only(self):
        t=self.task()
        data=self.export(t)
        self.assertEqual(data['units'],['G1'])
        self.assertEqual(data['changes'],[])
        self.assertEqual(data['request']['text'],'Lower the foam')
        self.assertEqual(data['scope']['b'],24)
        self.assertEqual(data['current'][0]['offset'],18)

    def test_group_scope_and_isolation(self):
        s=self.p['sketches'][0]
        s['layers'][0]['instruction']='old text'
        self.p['sketches'].append(dict(deepcopy(s),id='s2',at=26))
        t=self.task(['sketch/s2/layer/add','sketch/s1/layer/add'])
        data=self.export(t)
        self.assertNotIn('old text',json.dumps(data))
        self.assertEqual([x['id'] for x in data['changes']],['sketch/s2','sketch/s1'])
        self.assertEqual(data['changes'][0]['after']['units'],['G1'])
        self.assertEqual(data['changes'][0]['after']['b'],24)
        self.assertEqual([x['code'] for x in data['warnings']],['anchor','similar'])
        self.assertTrue(Path(data['changes'][0]['after']['preserve']).is_file())
        self.assertEqual(len(self.q.project_data()['state']['review']['tasks']),1)

    def test_basis_and_partial_recopy(self):
        self.p['timeline']['items'][0].update(a=1,offset=0)
        v=self.q.save(self.p,'')['version']
        data=selection.focus(self.q,v,'sketch',[],['sketch/s1/layer/add'],dict(a=24,b=45))['data']
        self.assertEqual(data['units'],['G2'])
        self.assertEqual({x['code'] for x in data['warnings']},{'basis','anchor'})
        x=data['changes'][0]['after']
        self.assertEqual((x['a'],x['b']),(24,36))
        self.assertEqual(data['current'][0]['offset'],23)
        with self.assertRaises(ValueError):
            selection.focus(self.q,v,'sketch',[],['sketch/s1/layer/add'],dict(a=36,b=48))

    def test_duplicates_do_not_merge(self):
        s=self.p['sketches'][0]
        s['layers'][0]['instruction']=' TEST '
        s['layers'].append(dict(s['layers'][0],id='second',instruction='test'))
        result=flow.audit(self.q,self.p,['sketch/s1/layer/add','sketch/s1/layer/second'])
        self.assertEqual(result,[dict(code='similar',i=0,j=1,same=True,iou=100)])
        self.assertEqual(len(s['layers']),3)

    def test_plan_boundaries(self):
        t=self.task()
        for row in (dict(a=-1),dict(a=True),dict(b=18),dict(b=75),dict(text=''),dict(layers=['x'])):
            with self.assertRaises(ValueError):
                flow.import_plan(self.q,self.p,dict(schema='rea.plan/1',requests=[dict(t,**row)]))
        item=flow.import_plan(self.q,self.p,dict(schema='rea.plan/1',requests=[dict(t,path='bad',candidates=[{}])]))[0]
        self.assertEqual(item['candidates'],[])
        self.assertNotIn('path',item)
        self.assertNotEqual(item['id'],t['id'])

    def candidate(self,t,key=False):
        q=self.q
        if key:
            d=dict(lane='key',key=self.p['sketches'][0]['original'],name='frame.png',frame=19)
        else:
            movie=q.PROJECT/'six.mp4'
            local.ff(['-f','lavfi','-i','color=red:size=160x90:rate=24','-frames:v','6','-c:v','libx264',movie])
            d=dict(lane='video',name='six.mp4',key=q.attach('clip','mp4',movie.read_bytes())['key'])
        return flow.candidate(q,self.p,t,d,local.probe)

    def decision(self,t,c,op='approve',**kw):
        d=dict(op=op,task=t['id'],candidate=c['id'],version=self.q.latest(),state=self.p,**kw)
        return flow.dispatch(self.q,d,local.probe)['result']

    def test_decisions_persist_and_restore(self):
        t=self.task()
        c=self.candidate(t)
        source=self.q.FILES['source'].read_bytes()
        track=self.p['timeline']['items']
        sound=deepcopy(track[1])
        self.decision(t,c,'reject',reason='too bright')
        self.assertIs(track,self.p['timeline']['items'])
        e=self.decision(t,c)
        self.assertIn(sound,self.p['timeline']['items'])
        self.assertEqual([x.get('clip') for x in flow.slice_lane(self.p,'video',0,48)],[None,c['key'],None])
        self.assertEqual(self.export(t)['current'][0]['key'],c['key'])
        render=self.q.render(self.p)
        self.assertEqual(render['frames'],48)
        self.p=self.q.project_data()['state']
        back=self.decision(t,c,'restore',event=e['id'])
        self.assertEqual(len(self.p['review']['log']),3)
        self.assertEqual([x for x in self.p['timeline']['items'] if x['l']=='video'],[track[0]])
        self.assertEqual(len(flow.sources(self.q,self.p,0,48)),1)
        self.assertEqual(flow.sources(self.q,self.p,0,48)[0]['key'],'source')
        self.decision(t,c,'restore',event=back['id'])
        self.assertEqual(flow.sources(self.q,self.p,18,24)[0]['key'],c['key'])
        self.assertEqual(self.q.FILES['source'].read_bytes(),source)

    def test_keyframe_and_conflicts(self):
        t=self.task()
        c=self.candidate(t,True)
        t['text']='different'
        with self.assertRaises(ValueError):self.decision(t,c)
        t['text']='Lower the foam'
        self.p['timeline']['locks']=['key']
        with self.assertRaises(ValueError):self.decision(t,c)
        self.p['timeline']['locks']=[]
        e=self.decision(t,c)
        self.assertEqual(flow.slice_lane(self.p,'key',0,48)[0]['b'],20)
        self.p['timeline']['items'][-1]['picture']='other work'
        with self.assertRaises(ValueError):self.decision(t,c,'restore',event=e['id'])

    def test_incompatible_video_or_duplicate(self):
        t=self.task()
        c=self.candidate(t)
        with self.assertRaises(ValueError):flow.candidate(self.q,self.p,t,c,local.probe)
        t['b']+=1
        with self.assertRaises(ValueError):flow.candidate(self.q,self.p,t,c,local.probe)
        with self.assertRaises(ValueError):self.decision(t,c)

    def test_restore_preserves_later_edits_outside_request(self):
        t=self.task()
        c=self.candidate(t)
        e=self.decision(t,c)
        other=next(x for x in self.p['timeline']['items'] if x['l']=='video' and x['a']==24)
        other['offset']=3
        self.decision(t,c,'restore',event=e['id'])
        self.assertIn(other,self.p['timeline']['items'])
        self.assertEqual(flow.sources(self.q,self.p,24,48)[0]['offset'],3)
        self.assertEqual(flow.sources(self.q,self.p,18,24)[0]['offset'],18)
