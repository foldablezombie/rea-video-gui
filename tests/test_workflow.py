"""Offline client handoff with synthetic media and isolated application data."""
import json
from pathlib import Path
import unittest
from PIL import Image
import test_sketch
import local
import projects
import runtime
import workflow
import reviewflow


class Workflow(unittest.TestCase):
    def setUp(self):
        test_sketch.Sketch.setUp(self)
        self.q.save(self.p,'')
        self.call('init')

    def call(self,op,**fields):
        return workflow.dispatch(self.q,dict(op=op,version=self.q.latest(),**fields),local.probe)

    def job(self,kind,**opts):
        return self.call('prepare',kind=kind,**opts)['jobs'][-1]

    def response(self,j):
        result=self.call('receive',id=j['id'])
        self.p['review']=result['review']
        self.q.save(self.p,self.q.latest())
        self.call('init')
        return result

    def decide(self,result,op='approve',**opts):
        event=reviewflow.decide(self.q,self.p,dict(op=op,task=result['task'],candidate=result['candidate'],**opts))
        self.q.save(self.p,self.q.latest())
        self.call('init')
        return event

    def test_analysis_resume_and_original(self):
        q=self.q
        original=q.FILES['original']
        self.assertEqual(projects.list_options(str(original))[0][1],(original.parent,None,original))
        self.assertIn(original.name,projects.browse(str(original.parent))['videos'])
        req=self.job('analysis')
        self.assertEqual(req['status'],'prepared')
        self.assertEqual(self.call('copied',id=req['id'])['jobs'][0]['status'],'waiting')
        path=Path(req['output'])
        (path.parent/'video/shots').mkdir(parents=True)
        path.write_text('---\nvideomd: 1\nsource: {sha256: wrong}\nshots: 2\n---')
        with self.assertRaises(ValueError):
            self.call('receive',id=req['id'])
        path.write_text(path.read_text().replace('wrong',q.HASH))
        for n in [0,1]:
            (path.parent/f'video/shots/0{n+1}.md').write_text(f'---\ntime: [{n},{n+1}]\n---\nSail')
        self.assertEqual(self.call('poll')['jobs'][0]['status'],'collecting')
        with self.assertRaises(ValueError):
            self.call('receive',id=req['id'])
        marker=req['delivery']
        Path(marker['marker']).write_text(json.dumps(dict(marker['receipt'],status='partial',review='limited')))
        self.assertEqual(self.call('poll')['jobs'][0]['status'],'partial')
        with self.assertRaises(ValueError):
            self.call('receive',id=req['id'])
        self.assertTrue(self.call('receive',id=req['id'],allowPartial=True)['reload'])
        other=local.Project((original.parent,None,original))
        self.assertEqual((len(other.SHOTS),other.DATA,other.latest()),(2,q.DATA,q.latest()))
        self.assertEqual(other.kind,'REA Video')
        self.assertEqual(other.FILES['original'],original)
        self.assertFalse((runtime.DATA/'imports').exists())
        self.assertEqual(workflow.environment()['recent'][0]['id'],q.DATA.name)

    def test_incomplete_cast_rows_are_drafts(self):
        import yaml
        q,p=self.q,self.p
        ref=p['sketches'][0]['layers'][1]['png']
        drafts=[{'from':a,'to':b,'ref':c} for a,b,c in [
            ('','',''), ('  ','  ',''), ('originalOnly','',''), ('  ','targetOnly',''), ('','',ref)]]
        p['swaps']=drafts
        result=q.save(p,q.latest())
        out=q.DATA/'exports'/q.latest()
        self.assertNotIn('setup',result['delta']['stages'])
        self.assertEqual(q.project_data()['state']['swaps'],drafts)
        self.assertFalse(yaml.safe_load((out/'remake/intent.yaml').read_text())['swaps'])
        for name in ['plan.json','HANDOFF.md','gemini/index.html']:
            data=(out/name).read_text()
            self.assertNotIn('targetOnly',data)
            self.assertNotIn('originalOnly',data)
        self.assertNotIn(ref,json.loads((out/'plan.json').read_text())['jobs'][0]['references'])
        plan=self.job('plan')
        self.assertEqual(json.loads(Path(plan['path']).read_text())['settings']['cast'],[])
        key=self.job('key',text='foam')
        p['swaps'][3]['to']='stillUnfinished'
        q.save(p,q.latest())
        Image.new('RGB',q.size,'blue').save(key['output'])
        result=self.response(key)
        self.decide(result)
        video=self.job('video',parent=key['id'])
        self.assertEqual(json.loads(Path(video['path']).read_text())['settings']['cast'],[])
        self.assertTrue(q.asset(ref,'ref').is_file())

    def test_mixed_cast_instructions_and_binding(self):
        import yaml
        q,p=self.q,self.p
        pair={'from':'dog','to':'poodle','ref':p['sketches'][0]['original']}
        p['swaps']=[{'from':'','to':'incomplete','ref':''},pair]
        q.save(p,q.latest())
        out=q.DATA/'exports'/q.latest()
        swaps=yaml.safe_load((out/'remake/intent.yaml').read_text())['swaps']
        self.assertEqual([(s['from'],s['to']) for s in swaps],[('dog','poodle')])
        self.assertTrue(Path(swaps[0]['image']).is_file())
        self.assertNotIn('incomplete',(out/'changes/setup.json').read_text())
        self.assertIn('dog → poodle',(out/'HANDOFF.md').read_text())
        key=self.job('key',text='foam')
        self.assertEqual(json.loads(Path(key['path']).read_text())['settings']['cast'],
                         [dict(pair,image=swaps[0]['image'])])
        p['swaps'][0]['from']='new source'
        q.save(p,q.latest())
        Image.new('RGB',q.size,'blue').save(key['output'])
        with self.assertRaises(ValueError):self.response(key)
        p['swaps']=[{'from':'','to':'','ref':'../invalid.png'}]
        with self.assertRaises(ValueError):q.validate(p)

    def test_plan_then_key_then_video_and_render(self):
        plan=self.job('plan')
        Path(plan['output']).write_text(json.dumps(dict(schema='rea.plan/1',source=self.q.HASH,
            requests=[dict(title='Bubbles',text='Foam',a=0,b=48)])))
        saved=self.response(plan)
        self.assertEqual(self.call('poll')['jobs'][0]['status'],'done')
        key=self.job('key',task=saved['task'],frame=12)
        spec=json.loads(Path(key['path']).read_text())
        self.assertEqual(spec['returnFormat']['stopBefore'],'video')
        self.assertEqual(spec['returnFormat']['frame'],12)
        self.assertFalse(spec['policy']['externalApi'])
        self.assertEqual(spec['error'],str(Path(key['path']).with_name('error.txt')))
        Image.new('RGB',(160,90),'blue').save(key['output'])
        result=self.response(key)
        with self.assertRaises(ValueError):
            self.job('video',parent=key['id'])
        self.decide(result)
        video=self.job('video',parent=key['id'])
        req=json.loads(Path(video['path']).read_text())
        self.assertTrue(Path(req['approvedKey']).is_file())
        self.assertEqual(req['returnFormat']['frames'],48)
        self.assertIn('browser only',req['instructions'])
        self.assertIn('media generation',req['policy']['approvalRequired'])
        Path(video['output']).write_bytes(self.q.FILES['original'].read_bytes())
        result=self.response(video)
        self.assertEqual(self.call('poll')['jobs'][-1]['status'],'compare')
        self.decide(result)
        self.assertEqual(self.call('init')['jobs'][-1]['status'],'approve')
        final=self.q.render(self.p)
        self.assertEqual(self.call('finish',file=final['file'])['final']['file'],final['file'])
        self.p['memo']='updated'
        self.q.save(self.p,self.q.latest())
        self.assertFalse(self.call('poll')['final'])

    def test_edit_retry_and_stale(self):
        j=self.job('key',scope=dict(a=12,b=36),layers=['sketch/s1/layer/add'],text='Foam',frame=15)
        selection=json.loads(Path(json.loads(Path(j['path']).read_text())['selection']).read_text())
        self.assertEqual(len(selection['changes']),1)
        self.assertEqual(selection['changes'][0]['part'],'layer/add')
        Image.new('RGB',(160,90),'blue').save(j['output'])
        result=self.response(j)
        self.decide(result,'reject',reason='Less foam')
        retry=self.job('key',parent=j['id'])
        self.assertNotEqual(retry['id'],j['id'])
        self.assertEqual(json.loads(Path(retry['path']).read_text())['feedback'],'Less foam')
        Image.new('RGB',(160,90),'red').save(retry['output'])
        newer=self.response(retry)
        self.assertEqual(self.p['review']['tasks'][-1]['candidates'][-1]['previousCandidate'],result['candidate'])
        self.decide(newer,'reject')
        retry=self.job('key',parent=retry['id'])
        self.p['memo']='new'
        self.q.save(self.p,self.q.latest())
        Image.new('RGB',(160,90),'red').save(retry['output'])
        with self.assertRaises(ValueError):
            self.call('receive',id=retry['id'])

    def test_restored_key_blocks_pending_video(self):
        key=self.job('key',frame=4,text='Representative')
        Image.new('RGB',(160,90),'blue').save(key['output'])
        result=self.response(key)
        event=self.decide(result)
        job=self.job('video',parent=key['id'])
        self.decide(result,'restore',event=event['id'])
        Path(job['output']).write_bytes(self.q.FILES['original'].read_bytes())
        with self.assertRaises(ValueError):
            self.call('receive',id=job['id'])

    def test_mkv_preview_and_original_path(self):
        q=self.q
        movie=q.PROJECT/'demo.MKV'
        local.ff(['-i',q.FILES['original'],'-c','copy',movie])
        original=projects.digest(movie)
        project=local.Project(projects.list_options(str(movie))[0][1])
        self.assertEqual(movie,project.FILES['original'])
        preview=project.playable('original')
        self.assertEqual(preview.suffix,'.mp4')
        self.assertTrue(preview.is_relative_to(project.DATA))
        self.assertEqual(projects.digest(movie),original)

    def test_missing_or_unsafe_return(self):
        j=self.job('key',text='Foam')
        path=Path(j['output'])
        path.with_name('error.txt').write_text('No result')
        self.assertEqual(self.call('poll')['jobs'][0]['status'],'failed')
        self.assertEqual(self.call('mode',mode='desktop')['mode'],'desktop')
        self.assertEqual(self.call('init')['mode'],'desktop')
        with self.assertRaises(ValueError):
            self.job('video')
        with self.assertRaises(ValueError):
            self.call('receive',id='../')
        Image.new('RGB',(16,9)).save(path)
        with self.assertRaises(ValueError):
            self.call('receive',id=j['id'])
        self.assertFalse(self.q.project_data()['state'].get('review'))
