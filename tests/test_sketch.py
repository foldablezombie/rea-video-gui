"""Sketch and stage-only handoff checks with temporary media."""
from copy import deepcopy
import io
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch
import yaml
from PIL import Image

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'app'))
import local,runtime,sketches


class Sketch(unittest.TestCase):
    def setUp(self):
        temp=tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root=Path(temp.name).resolve()
        env=patch.object(runtime,'DATA',root/'data')
        env.start()
        self.addCleanup(env.stop)
        movie=root/'src.mp4'
        local.ff(['-f','lavfi','-i','color=size=160x90:rate=24:duration=2','-c:v','libx264',movie])
        self.q=q=local.Project((root,None,movie))
        q.plan_source='production_plan'
        q.units=[dict(id=f'G{i+1}',start=i,end=i+1,calls=1,shots=[1]) for i in range(2)]
        self.p=deepcopy(q.INITIAL)
        self.p['timeline']=dict(items=[dict(id='v',l='video',a=0,b=48,offset=0),
             dict(id='a',l='audio',a=0,b=48,offset=0,gain=100)],off=[],locks=[],version=1)
        def png(x):
            im=Image.new('RGBA',(160,90),(0,0,0,0))
            im.paste((255,0,0,255),(x,0,160,90))
            stream=io.BytesIO()
            im.save(stream,format='PNG')
            return q.attach('ref','png',stream.getvalue())['key']
        full=png(0)
        def layer(k,x):
            return dict(id=k,kind=k,name='target '+k,opacity=1,visible=True,locked=False,png=png(x),
                        commands=[dict(tool='pen',points=[[1,1],[3,4]],color='#00aabb',width=5,text='')])
        self.p['sketches']=[dict(id='s1',a=12,at=20,b=36,note='direction',width=160,height=90,
              original=full,sketch=full,composite=full,layers=[layer('add',0),layer('protect',80)])]

    def save(self):
        q=self.q
        result=q.save(self.p,q.latest())
        out=q.DATA/'exports'/result['version']
        self.assertEqual(result['delta'],json.loads((out/'changes.json').read_text(encoding='utf8')))
        return out,result['delta']['stages']

    def test_motion_and_mask_save_in_either_order(self):
        import selection
        sketch=self.p['sketches'][0]
        motion,mask=sketch['layers']
        motion.update(id='motion',kind='motion',instruction='Massage')
        mask.update(id='foam',kind='replace',instruction='Foam')
        for tool in ('arrow','path','line','brush','start','end'):
            motion['commands'][0]['tool']=tool
            for layers in ([motion,mask],[mask,motion]):
                sketch['layers']=layers
                with self.subTest(tool=tool,first=layers[0]['kind']):
                    self.assertIn('Foam',sketches.summary(self.q,sketch,0,1))
                    out,_=self.save()
                    result=selection.focus(self.q,out.name,'sketch',[],['sketch/s1/layer/foam'])
                    self.assertEqual(len(result['data']['changes']),1)
                    self.assertEqual(result['data']['changes'][0]['after']['layer']['instruction'],'Foam')

    def test_layer_error_locates_card(self):
        self.p['sketches'][0]['layers'][1]['commands'][0]['width']=0
        with self.assertRaisesRegex(ValueError,'#1 / #2'):
            sketches.validate(self.q,self.p)

    def test_layer_titles_persist_without_changing_agent_inputs(self):
        import changes, selection
        old=deepcopy(self.p)
        sketch=self.p['sketches'][0]
        sketch['titles']={'add':'My local title'}
        self.assertFalse(changes.compare(self.q,old,self.p))
        out,_=self.save()
        self.assertEqual(json.loads((out/'edit.json').read_text())['sketches'][0]['titles'],sketch['titles'])
        self.assertNotIn('My local title',(out/'sketches/s1/directions.json').read_text())
        result=selection.focus(self.q,out.name,'sketch',[],['sketch/s1/layer/add'])
        self.assertNotIn('My local title',json.dumps(result['data']))

    def test_layer_title_validation(self):
        for titles in (None,[],{'add':False},{'add':'a'*81},{'../test':'x'},{str(n):'x' for n in range(49)}):
            self.p['sketches'][0]['titles']=titles
            with self.assertRaises(ValueError):
                sketches.validate(self.q,self.p)

    def test_pin_positions_are_editor_only(self):
        import changes, selection
        old=deepcopy(self.p)
        self.p['sketches'][0]['pins']={'add':[27,30]}
        self.assertFalse(changes.compare(self.q,old,self.p))
        out,_=self.save()
        edit=json.loads((out/'edit.json').read_text())
        self.assertEqual(edit['sketches'][0]['pins'],{'add':[27,30]})
        self.assertNotIn('pins',json.loads((out/'sketches/s1/directions.json').read_text()))
        result=selection.focus(self.q,out.name,'sketch',[],['sketch/s1/layer/add'])
        self.assertNotIn('"pins"',json.dumps(result['data']))
        for point in ([-1,30],[2,91],[1,2,3],None):
            self.p['sketches'][0]['pins']={'add':point}
            with self.assertRaises(ValueError):
                sketches.validate(self.q,self.p)

    def test_pin_positions_are_editor_only(self):
        import changes, selection
        old=deepcopy(self.p)
        self.p['sketches'][0]['pins']={'add':[27,30]}
        self.assertFalse(changes.compare(self.q,old,self.p))
        out,_=self.save()
        edit=json.loads((out/'edit.json').read_text())
        self.assertEqual(edit['sketches'][0]['pins'],{'add':[27,30]})
        self.assertNotIn('pins',json.loads((out/'sketches/s1/directions.json').read_text()))
        result=selection.focus(self.q,out.name,'sketch',[],['sketch/s1/layer/add'])
        self.assertNotIn('"pins"',json.dumps(result['data']))
        for point in ([-1,30],[2,91],[1,2,3],None):
            self.p['sketches'][0]['pins']={'add':point}
            with self.assertRaises(ValueError):
                sketches.validate(self.q,self.p)

    def test_card_order_matches_request(self):
        import selection
        out,_=self.save()
        keys=['sketch/s1/layer/protect','sketch/s1/layer/add']
        request=selection.focus(self.q,out.name,'sketch',[],keys)['data']
        self.assertEqual([r['after']['layer']['kind'] for r in request['changes']],['protect','add'])
        for invalid in ([keys[0],keys[0]],['sketch/s1/layer/absent']):
            with self.assertRaises(ValueError):
                selection.focus(self.q,out.name,'sketch',[],invalid)

    def test_pin_positions_are_editor_only(self):
        import changes, selection
        old=deepcopy(self.p)
        self.p['sketches'][0]['pins']={'add':[27,30]}
        self.assertFalse(changes.compare(self.q,old,self.p))
        out,_=self.save()
        edit=json.loads((out/'edit.json').read_text())
        self.assertEqual(edit['sketches'][0]['pins'],{'add':[27,30]})
        self.assertNotIn('pins',json.loads((out/'sketches/s1/directions.json').read_text()))
        result=selection.focus(self.q,out.name,'sketch',[],['sketch/s1/layer/add'])
        self.assertNotIn('"pins"',json.dumps(result['data']))
        for point in ([-1,30],[2,91],[1,2,3],None):
            self.p['sketches'][0]['pins']={'add':point}
            with self.assertRaises(ValueError):
                sketches.validate(self.q,self.p)

    def test_pin_positions_are_editor_only(self):
        import changes, selection
        old=deepcopy(self.p)
        self.p['sketches'][0]['pins']={'add':[27,30]}
        self.assertFalse(changes.compare(self.q,old,self.p))
        out,_=self.save()
        edit=json.loads((out/'edit.json').read_text())
        self.assertEqual(edit['sketches'][0]['pins'],{'add':[27,30]})
        self.assertNotIn('pins',json.loads((out/'sketches/s1/directions.json').read_text()))
        result=selection.focus(self.q,out.name,'sketch',[],['sketch/s1/layer/add'])
        self.assertNotIn('"pins"',json.dumps(result['data']))
        for point in ([-1,30],[2,91],[1,2,3],None):
            self.p['sketches'][0]['pins']={'add':point}
            with self.assertRaises(ValueError):
                sketches.validate(self.q,self.p)

    def test_pin_positions_are_editor_only(self):
        import changes, selection
        old=deepcopy(self.p)
        self.p['sketches'][0]['pins']={'add':[27,30]}
        self.assertFalse(changes.compare(self.q,old,self.p))
        out,_=self.save()
        edit=json.loads((out/'edit.json').read_text())
        self.assertEqual(edit['sketches'][0]['pins'],{'add':[27,30]})
        self.assertNotIn('pins',json.loads((out/'sketches/s1/directions.json').read_text()))
        result=selection.focus(self.q,out.name,'sketch',[],['sketch/s1/layer/add'])
        self.assertNotIn('"pins"',json.dumps(result['data']))
        for point in ([-1,30],[2,91],[1,2,3],None):
            self.p['sketches'][0]['pins']={'add':point}
            with self.assertRaises(ValueError):
                sketches.validate(self.q,self.p)

    def test_pin_positions_are_editor_only(self):
        import changes, selection
        old=deepcopy(self.p)
        self.p['sketches'][0]['pins']={'add':[27,30]}
        self.assertFalse(changes.compare(self.q,old,self.p))
        out,_=self.save()
        edit=json.loads((out/'edit.json').read_text())
        self.assertEqual(edit['sketches'][0]['pins'],{'add':[27,30]})
        self.assertNotIn('pins',json.loads((out/'sketches/s1/directions.json').read_text()))
        result=selection.focus(self.q,out.name,'sketch',[],['sketch/s1/layer/add'])
        self.assertNotIn('"pins"',json.dumps(result['data']))
        for point in ([-1,30],[2,91],[1,2,3],None):
            self.p['sketches'][0]['pins']={'add':point}
            with self.assertRaises(ValueError):
                sketches.validate(self.q,self.p)

    def test_partial_workspace(self):
        import selection
        q=self.q
        s=self.p['sketches'][0]
        l=s['layers'][0]
        l.update(a=24,b=31,kind='replace',instruction='change foam only',ref=s['original'])
        s['rangeLocked']=True
        out,_=self.save()
        req=selection.focus(q,out.name,'sketch',[],['sketch/s1/layer/add'])['data']
        a=req['changes'][0]['after']
        self.assertEqual(req['units'],['G2'])
        self.assertEqual((a['a'],a['b']),(24,31))
        self.assertEqual(a['add_mask'],a['remove_mask'])
        self.assertTrue(Path(a['layer']['ref_path']).is_file())
        self.assertNotIn('target protect',str(req))
        for path in (a['mask'],out/'sketches/s1/add-mask.png',out/'sketches/s1/remove-mask.png'):
            with Image.open(path) as image:
                self.assertEqual((image.getpixel((10,3)),image.getpixel((85,3))),(255,0))
        intent=yaml.safe_load((out/'remake/intent.yaml').read_text())
        self.assertTrue(all('change foam only' not in r['now'] for r in intent['adapt'] if r['at']<1))
        self.p['memo']='unrelated'
        second,_=self.save()
        again=selection.focus(q,second.name,'sketch',[],['sketch/s1/layer/add'])['data']
        self.assertEqual(again['units'],['G2'])
        self.assertNotIn('unrelated',str(again))
        with self.assertRaises(ValueError):selection.focus(q,second.name,'sketch',[],['sketch/s1/layer/missing'])
        l['a']=0
        with self.assertRaises(ValueError):q.validate(self.p)

    def test_workspace_preferences(self):
        q=self.q
        opts=dict(advanced=True,presets={'character':['cast','audio']})
        q.workspace(opts)
        self.assertEqual(q.project_data()['workspace'],opts)
        self.assertEqual(q.latest(),'')
        with self.assertRaises(ValueError):q.workspace(dict(advanced=True,presets={'x':['bad']}))

    def test_separate_mask_and_multiunit(self):
        out,stages=self.save()
        self.assertEqual(set(stages),{'sketch'})
        d=out/'sketches/s1'
        with Image.open(d/'mask.png') as m:
            self.assertEqual(m.getpixel((3,1)),255)
            self.assertEqual(m.getpixel((90,1)),0)
        with Image.open(d/'preserve.png') as m:self.assertEqual(m.getpixel((90,1)),255)
        self.assertEqual(json.loads((d/'directions.json').read_text())['units'],['G1','G2'])
        intent=yaml.safe_load((out/'remake/intent.yaml').read_text(encoding='utf8'))
        self.assertEqual([x['at'] for x in intent['adapt']],[.5,1])
        self.assertIn('composite.png',(out/'gemini/index.html').read_text(encoding='utf8'))
        self.assertFalse(self.save()[1])

    def test_one_layer_and_one_stage(self):
        self.save()
        self.p['sketches'][0]['layers'][0]['name']='foam'
        out,stages=self.save()
        data=(out/'changes/sketch.json').read_text(encoding='utf8')
        self.assertIn('foam',data)
        self.assertIn('add.png',data)
        self.assertNotIn('target protect',data)
        self.assertEqual(set(stages),{'sketch'})
        self.p['memo']='only memo'
        out,stages=self.save()
        self.assertEqual(set(stages),{'setup'})
        self.assertFalse((out/'changes/sketch.json').exists())
        self.p['sketches']=[]
        out,stages=self.save()
        deleted=json.loads((out/'changes/sketch.json').read_text(encoding='utf8'))['changes'][0]
        self.assertEqual(deleted['op'],'delete')
        self.assertEqual(deleted['before']['units'],['G1','G2'])

    def test_moved_edit_and_review(self):
        a=dict(id='M1',l='action',a=0,b=10,action='only motion')
        key=dict(id='K1',l='key',a=2,b=12,status='수정 요청',approved=False,ref=self.p['sketches'][0]['original'])
        self.p['timeline']['items'].extend([a,key])
        self.save()
        a.update(a=30,b=40)
        key.update(status='키프레임 확인',approved=True)
        out,stages=self.save()
        self.assertEqual(set(stages),{'direction','review'})
        delta=json.loads((out/'changes/direction.json').read_text(encoding='utf8'))['changes'][0]
        self.assertEqual(delta['before']['units'],['G1'])
        self.assertEqual(delta['after']['units'],['G2'])
        self.assertNotIn('status',delta['after'])

    def test_request_templates_keep_project_and_stage_separate(self):
        q=self.q
        q.save_request('sketch','Review {units} first')
        q.save_request('direction','Only the actions')
        self.assertEqual(q.versions(),[])
        for stage,value in [('../path','x'),('setup',1),('sketch','x'*4001)]:
            with self.assertRaises(ValueError):q.save_request(stage,value)
        self.assertEqual(q.project_data()['requests']['sketch'],'Review {units} first')
        with patch.object(q,'DATA',q.DATA.with_name('another')):
            self.assertEqual(q.request_templates(),{})
        q.save_request('sketch','')
        self.assertEqual(q.request_templates(),{'sketch':'','direction':'Only the actions'})
        out,_=self.save()
        self.assertNotIn('Only the actions',(out/'edit.json').read_text())
        self.assertEqual(self.save()[1],{})

    def test_unit_summary_for_new_and_legacy_exports(self):
        out,stages=self.save()
        self.assertEqual(stages['sketch']['units'],['G1','G2'])
        p=out/'changes.json'
        data=json.loads(p.read_text())
        del data['stages']['sketch']['units']
        p.write_text(json.dumps(data))
        self.assertEqual(local.changes.read_manifest(p)['stages'],stages)
        self.assertEqual(json.loads(p.read_text()),data)
        self.p['sketches']=[]
        self.assertEqual(self.save()[1]['sketch']['units'],['G1','G2'])
        self.assertEqual(local.changes.affected_units([{'before':{'units':['G12','G8']},
             'after':{'units':['G7','G8']}}]),['G7','G8','G12'])

    def test_independent_selection_and_masks(self):
        q=self.q
        s=self.p['sketches'][0]
        s['keep']=['style','cast','audio']
        s['reference']=dict(key='source',offset=0)
        add=s['layers'][0]
        add.update(name='foam',instruction='only lather',group='props')
        s['layers'].extend([dict(add,id='remove',kind='remove',name='cracker',instruction='no food'),
                            dict(add,id='gesture',kind='motion',name='massage',instruction='head only')])
        self.p['timeline']['items'].append(dict(id='a2',l='sound',a=12,b=34,sound='bells'))
        out,_=self.save()
        outline=local.selection.outline(q,out.name,'all')
        def pick(title):
            return next(i for i,r in enumerate(outline) if r.get('after',{}).get('target')==title)
        def focus(*titles):
            return local.selection.focus(q,out.name,'all',[pick(k) for k in titles])
        one=focus('foam')
        self.assertEqual(focus('foam')['path'],one['path'])
        raw=Path(one['path']).read_text()
        for word in ('cracker','massage','bells','no food','head only','composite.png','directions.json','target protect'):
            self.assertNotIn(word,raw)
        self.assertIn('only lather',raw)
        self.assertEqual(one['data']['units'],['G1','G2'])
        side=one['data']['changes'][0]['after']
        self.assertEqual(side['keep'],s['keep'])
        self.assertEqual(side['reference']['frame'],20)
        with Image.open(side['mask']) as mask:
            self.assertEqual(mask.getpixel((4,8)),255)
            self.assertEqual(mask.getpixel((85,8)),0)
        two=focus('foam','cracker')
        self.assertEqual(len(two['data']['changes']),2)
        self.assertIn('cracker',str(two))
        self.assertNotIn('massage',str(two))
        for bad in ([500],[-1],[],[True]):
            with self.assertRaises(ValueError):local.selection.focus(q,out.name,'all',bad)
        self.assertEqual(len(q.versions()),1)

    def test_single_change_update_and_delete(self):
        q=self.q
        self.save()
        layer=self.p['sketches'][0]['layers'][0]
        layer['instruction']='lather'
        out,_=self.save()
        item=local.selection.focus(q,out.name,'sketch',[0])['data']['changes'][0]
        self.assertEqual(item['before']['layer']['instruction'],'')
        self.assertEqual(item['after']['layer']['instruction'],'lather')
        self.p['sketches']=[]
        out,_=self.save()
        rows=local.selection.outline(q,out.name,'sketch')
        self.assertTrue(all(r['op']=='delete' for r in rows))
        self.assertIn('before',local.selection.focus(q,out.name,'sketch',[0])['data']['changes'][0])

    def test_automatic_recovery_is_not_an_export(self):
        q=self.q
        draft=deepcopy(self.p['sketches'][0])
        for k in ('original','sketch','composite'):del draft[k]
        payload=dict(version='',state=self.p,draft=draft)
        q.recovery(payload)
        self.assertEqual(q.recovery()['draft'],draft)
        self.assertEqual(q.versions(),[])
        self.save()
        self.assertEqual(q.recovery(),{})
        with self.assertRaises(ValueError):q.recovery(payload)

    def test_background_references_and_region(self):
        q=self.q
        path=q.PROJECT/'blue.mp4'
        local.ff(['-f','lavfi','-i','color=blue:size=160x90:rate=24:duration=1','-c:v','libx264',path])
        key=q.attach('clip','mp4',path.read_bytes())['key']
        self.assertNotEqual(q.sketch_frame('source',2),q.sketch_frame(key,2))
        s=self.p['sketches'][0]
        s['reference']=dict(key=key,offset=-18,name='blue.mp4')
        points=[[0,1],[1,3],[4,5]]
        s['layers'][0]['commands'].append(dict(tool='region',points=points,polygon=points,
            center=[2,3],scale=2,angle=1,dx=3,dy=-4,text='',width=1,color='#abcdef'))
        out,_=self.save()
        data=json.loads((out/'sketches/s1/directions.json').read_text())
        self.assertEqual(data['reference']['frame'],2)
        self.assertEqual(data['reference']['name'],'blue.mp4')
        s['layers'][0]['commands'][-1]['scale']=0
        with self.assertRaises(ValueError):q.validate(self.p)
        with self.assertRaises(ValueError):q.sketch_frame('../bad.mp4',0)

    def test_motion_path_timing(self):
        path=dict(tool='path',seconds=2,points=[[0,0],[1,0],[4,0]],ease='linear')
        self.assertEqual(sketches.timed_command(path)['offset_seconds'],[0,.5,2])
        path['ease']='in'
        self.assertEqual(sketches.timed_command(path)['offset_seconds'],[0,1,2])

    def test_invalid_ids_and_missing_refs(self):
        for k,val in [('id','../escape'),('a',25),('at',40),('width',-1),('original','../file.png')]:
            p=deepcopy(self.p)
            p['sketches'][0][k]=val
            with self.assertRaises(ValueError):self.q.validate(p)

    def test_disabled_lane_and_empty_save(self):
        self.p['sketches']=[]
        self.assertFalse(self.save()[1])
        self.p['timeline']['off']=['sound']
        out,stages=self.save()
        self.assertEqual(set(stages),{'direction'})
        self.assertIn('off/sound',(out/'changes/direction.json').read_text(encoding='utf8'))
