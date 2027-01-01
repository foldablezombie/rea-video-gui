"""Offline production regressions. All media and projects are temporary fixtures."""
from copy import deepcopy
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch
import yaml
from PIL import Image

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'app'))
import local,planning,projects,quality,recipes,runtime


class Production(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp=tempfile.TemporaryDirectory()
        cls.addClassCleanup(cls.temp.cleanup)
        cls.root=Path(cls.temp.name).resolve()
        cls.pkg=cls.root/'package'
        (cls.pkg/'video/shots').mkdir(parents=True)
        movie=cls.pkg/'ref.mp4'
        local.ff(['-f','lavfi','-i','color=size=96x54:rate=30000/1001:duration=31',
                  '-c:v','libx264','-pix_fmt','yuv420p',movie])
        sha=projects.digest(movie)
        cls.times=[0,19.653,20.654,24.658,26.927,29.429,31]
        def write(path,data):
            path.write_text('---\n'+yaml.safe_dump(data)+'---\n',encoding='utf8')
        write(cls.pkg/'VIDEO.md',dict(videomd=1,source=dict(sha256=sha,file='ref.mp4'),shots=6))
        rows=[]
        for i,(a,b) in enumerate(zip(cls.times,cls.times[1:]),1):
            write(cls.pkg/f'video/shots/{i:02}.md',dict(time=[a,b],camera='static',flags=['uncertain'],inferred=dict(p=.7)))
            if 2<=i<=5:rows.append(dict(id='G'+str(i+5),start=a,end=b,shots=[i],calls=1))
        (cls.pkg/'breakdown.json').write_text(json.dumps(dict(production_plan=dict(units=rows))))
        (cls.pkg/'video/remake.md').write_text('| G7 | #2 | 19.7–20.7 |\n| G8 | #3 | 20.7–24.7 |\n',encoding='utf8')
        (cls.root/'keyframes').mkdir()
        for name in ['first','last']:
            Image.new('RGB',(12,12)).save(cls.root/f'keyframes/{name}.png')

    def setUp(self):
        mocked=patch.object(runtime,'DATA',self.root/self._testMethodName)
        mocked.start()
        self.addCleanup(mocked.stop)
        self.q=local.Project((self.root,self.pkg,None))
        self.p=deepcopy(self.q.INITIAL)
        self.items=[dict(id='v',l='video',a=0,b=self.q.N,offset=0),
                    dict(id='a',l='audio',a=0,b=self.q.N,offset=0,gain=100),
                    dict(id='x',l='action',a=self.q.frames(20),b=self.q.frames(29),action='test & </textarea>')]
        self.p['timeline']=dict(version=1,off=[],locks=[],items=self.items)

    def test_cross_unit_edit(self):
        q=self.q
        q.INTENT['adapt']=[dict(at=2,now='prior'),dict(at=22,now='replaced')]
        doc,y=q.documents(self.p,'test')
        actions=yaml.safe_load(y)['adapt']
        self.assertEqual([x['at'] for x in actions],[2,q.sec(q.frames(20)),20.654,24.658,26.927])
        self.assertIn('G7, G8, G9, G10',doc)
        self.assertIn('20.654s',actions[1]['now'])
        self.assertEqual(q.SHOTS[1]['detail']['inferred']['p'],.7)
        self.assertEqual(q.plan_source,'production_plan')
        self.assertEqual([x['id'] for x in planning.preview(q,self.p,'ko')['jobs'] if x['changed']],['G7','G8','G9','G10'])

    def test_end_exclusive_and_disabled(self):
        self.items[-1]['b']=self.q.frames(20.654)
        self.assertEqual(len(yaml.safe_load(self.q.documents(self.p,'x')[1])['adapt']),1)
        self.p['timeline']['off']=['action']
        self.assertFalse(yaml.safe_load(self.q.documents(self.p,'x')[1])['adapt'])

    def test_fallback(self):
        original=planning.read_text
        with patch.object(planning,'read_text',lambda root,p,*args:'' if p.name=='breakdown.json' else original(root,p,*args)):
            planning.load(self.q)
        self.assertEqual(self.q.plan_source,'video/remake.md')
        self.assertEqual(self.q.units[1]['start'],20.654)
        with patch.object(planning,'read_text',return_value=''):planning.load(self.q)
        self.assertEqual(len(self.q.units),6)
        self.assertEqual(self.q.plan_source,'shots')

    def test_settings_pair_and_export(self):
        self.p['production'].update(model='minimax-h3',mode='ai',strategy='frames',max_images=1)
        first,last=self.q.REFS.keys()
        self.items.append(dict(id='k',l='key',a=self.q.frames(20),b=self.q.frames(29),
                               ref=first,endRef=last,approved=True,status='키프레임 확인'))
        self.p['recipe']=dict(name='Series',sections=dict(visual='watercolor'))
        version=self.q.save(self.p,'')['version']
        out=self.q.DATA/'exports'/version
        intent=yaml.safe_load((out/'remake/intent.yaml').read_text(encoding='utf8'))
        self.assertEqual(intent['generate'],'all')
        self.assertEqual(intent['strategy'],'frames')
        self.assertNotIn('</textarea></textarea>',(out/'gemini/index.html').read_text(encoding='utf8'))
        jobs=json.loads((out/'plan.json').read_text(encoding='utf8'))['jobs']
        self.assertIn('image_limit',jobs[0]['warnings'])
        self.assertIn('watercolor',jobs[0]['video'])
        self.assertEqual(jobs[0]['keyframes'][0]['last'],last)
        self.assertEqual(self.q.project_data()['state']['timeline']['items'][-1]['endRef'],last)
        self.items[-1]['endRef']='../unsafe'
        with self.assertRaises(ValueError):self.q.validate(self.p)

    def test_local_preview(self):
        self.p['production'].update(strategy='edit',video_ref='none')
        self.q.validate(self.p)
        self.assertIn('edit_requires_video',planning.preview(self.q,self.p,'en')['errors'])
        self.assertFalse(self.q.DATA.exists())
        self.p['production']['strategy']='bad'
        with self.assertRaises(ValueError):self.q.validate(self.p)

    def test_recipe_round_trip(self):
        r=dict(name='Test',sections=dict(visual='Ink',quality='Edges'))
        f=recipes.save(r)
        self.assertEqual(recipes.load(f['path'])['sections']['visual'],'Ink')
        self.assertEqual(recipes.unpack(Path(f['archive']).read_bytes())['sections']['quality'],'Edges')
        self.assertNotEqual(recipes.save(r)['path'],f['path'])
        r['sections']['visual']='/Users/example/private'
        with self.assertRaises(ValueError):recipes.save(r)

    def test_existing_capsule_jobs_only(self):
        from types import SimpleNamespace
        jobs=self.root/'jobs.json'
        opts=self.root,self.root/'python',self.root/'remake_reference.py',jobs
        proc=SimpleNamespace(returncode=0,stdout=b'preview',stderr=b'')
        with patch.object(planning,'capsule_paths',return_value=opts),patch.object(runtime,'process',return_value=proc) as run:
            self.assertTrue(planning.capsule_check(self.q)['ok'])
            self.assertEqual(run.call_args.args[0][-3:],['run',str(jobs),'--dry-run'])

    def test_original_settings_and_uncovered_ranges(self):
        self.p.pop('production')
        self.q.INTENT=dict(model='custom',strategy='text')
        self.items[-1]['a']=self.q.frames(18)
        brief,intent=self.q.documents(self.p,'test')
        result=yaml.safe_load(intent)
        self.assertEqual(result['model'],'custom')
        self.assertEqual(len(result['adapt']),5)
        self.assertIn('outside_plan',planning.preview(self.q,self.p,'en')['warnings'])

    def test_quality(self):
        movie=self.root/'quality.mp4'
        local.ff(['-f','lavfi','-i','color=size=160x90:rate=24:duration=2','-f','lavfi','-i','anullsrc=duration=2',
                  '-c:v','libx264','-c:a','aac',movie])
        result=quality.inspect(movie,expected=[.5])
        self.assertEqual(result['status'],'review')
        self.assertTrue({'black','freeze','silence','transition'}<={e['kind'] for e in result['events']})
