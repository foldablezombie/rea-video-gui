"""Integration tests use synthetic media only."""
from copy import deepcopy
from pathlib import Path
import sys
import tempfile
import unittest
import json

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'app'))
import local, projects, runtime
import yaml


class Editor(unittest.TestCase):
    def setUp(self):
        temp=tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.home=Path(temp.name)
        old=runtime.DATA
        self.addCleanup(setattr,runtime,'DATA',old)
        runtime.DATA=self.home/'data'
        self.source=self.home/'테스트 日本語 场景 1'
        self.source.mkdir()
        self.file=self.source/'movie.mp4'
        local.ff(['-f','lavfi','-i','testsrc2=size=320x180:rate=24:duration=2',
                  '-f','lavfi','-i','sine=frequency=450:duration=2',
                  '-c:v','libx264','-c:a','aac',self.file])
        self.project=self.open()
        self.state=deepcopy(self.project.INITIAL)
        self.state['timeline']=dict(version=1,locks=[],off=[],items=[
            dict(id='v',l='video',a=0,b=48,offset=0),
            dict(id='a',l='audio',a=0,b=48,offset=0,gain=100),
            dict(id='m',l='action',a=12,b=24,action='손을 흔든다 👋'),
            dict(id='p',l='prop',a=12,b=24,prop='soap')])

    def open(self):
        return local.Project(projects.list_options(str(self.source))[0][1])

    def test_versioning(self):
        first=self.project.save(self.state,'','en')
        self.assertIn('Editing brief',first['brief'])
        self.assertEqual(self.open().latest(),first['version'])
        with self.assertRaises(ValueError):self.project.save(self.state,'')
        self.assertEqual(list(self.source.iterdir()),[self.file])
        self.assertEqual(self.state['cuts'][0]['end'],1)
        self.assertEqual(self.state['schema'],'rea-video-gui/0.1')

    def test_localization(self):
        for language in runtime.LANGS:
            self.assertEqual(runtime.language(language),language)
            md,intent=self.project.documents(self.state,'1',language)
            self.assertIn(runtime.translate('전체 설정',language),md)
            action=yaml.safe_load(intent)['adapt'][0]
            self.assertEqual(action['at'],.5)
            self.assertIn('손을 흔든다 👋',action['now'])
        for key,translations in runtime.MESSAGES.items():
            self.assertTrue(all(translations.get(k) for k in ('en','ja','zh')),key)

    def test_unsupported_overlap(self):
        t=self.state['timeline']
        t['items'].append(dict(id='other',l='prop',a=15,b=30,prop='a'))
        with self.assertRaises(ValueError):self.project.validate(self.state)
        t['off']=['prop']
        self.project.validate(self.state)
        self.assertEqual(self.state['cuts'][0]['prop'],'')

    def test_render(self):
        self.state['timeline']['items'][1]['gain']=50
        result=self.project.render(self.state,[.5,1.5])
        self.assertEqual(result['frames'],24)
        self.assertTrue((self.project.DATA/'renders'/result['file']).is_file())
        self.assertEqual(self.project.HASH,projects.digest(self.file))

    def test_rea_package(self):
        (self.source/'VIDEO.md').write_text('---\nvideomd: 1\nsource: {file: movie.mp4}\nshots: 1\n---\n')
        shots=self.source/'video/shots'
        shots.mkdir(parents=True)
        (shots/'01.md').write_text('---\ntime: [0, 2]\ntitle: wave\n---\n')
        (self.source/'remake').mkdir()
        (self.source/'remake/intent.yaml').write_text('adapt: [{at: 0.6, now: old}, {at: 1.5, now: keep}]')
        p=self.open()
        self.assertEqual(p.SHOTS[0]['title'],'wave')
        _,intent=p.documents(self.state,'1','en')
        self.assertEqual([x['at'] for x in yaml.safe_load(intent)['adapt']],[.5,1.5])

    def test_timeline_file(self):
        rows=[dict(start=0,duration=1),dict(start=1,duration=1)]
        (self.source/'timeline.json').write_text(json.dumps(rows))
        self.assertEqual(len(self.open().SHOTS),2)
