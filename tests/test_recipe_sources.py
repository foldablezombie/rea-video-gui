"""Recipe discovery and the return path from the desktop agent, without any network or model."""
import json
from pathlib import Path
import shutil
import sys
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'app'))
import recipe_sources
import recipes
import runtime


class RecipeSources(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.home = Path(temp.name).resolve()
        self.root = self.home/'Episode'
        self.root.mkdir()
        data = self.home/'local'
        for mock in [patch.object(runtime, 'DATA', data),
                     patch.object(Path, 'home', return_value=self.home),
                     patch.dict('os.environ', {'CODEX_HOME':str(self.home/'.codex')})]:
            mock.start()
            self.addCleanup(mock.stop)
        self.project = SimpleNamespace(PROJECT=self.root, DATA=data/'projects/episode',
            FILES={'original':self.root/'output/flow/demo.mp4'}, SHEET={'duration':4},
            PKG=None, name='Demo', topics={}, SHOTS=[])

    def put(self, rel, doc):
        path = self.root/rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(doc if isinstance(doc, str) else json.dumps(doc), encoding='utf8')
        return path

    def discover(self):
        return recipe_sources.discover(self.project)

    def test_storyboard_versions_and_edits(self):
        self.put('output/v2/storyboard.json', dict(story=dict(title='Alternate'), storyboard=[dict(start=0, title='Other')]))
        self.put('output/storyboard.json', dict(story=dict(title='Demo', summary='A visit'), duration=4,
            consistency_contract=dict(fixed_style_traits=['Ink'], allowed_style_variations=['Lighting only'],
                                      characters=[dict(identity_anchor='Round eyes')]),
            voice_direction={'A':'Soft'}, music_direction='Strings',
            storyboard=[dict(start=0, title='Open', action='Wave', dialogue=[dict(speaker='A', text='Hi')]),
                        dict(start=2, title='Close', action='Rest', sfx=[dict(cue='Bell')])]))
        self.put('output/flow/timeline.json', [dict(cut='01',title='Open', start=0, duration=2, speed=1.15),
                                               dict(cut='02',title='Close', start=2, duration=2)])
        self.put('inputs/flow/edits.json', {'01':dict(gain_db=-1),'02':dict(speed=1.08)})
        result = self.discover()
        self.assertEqual(result['matched'], 'output/storyboard.json')
        board, other, edits = result['project']
        self.assertTrue(board['matched'])
        self.assertEqual(other['name'], 'Alternate')
        self.assertEqual(board['count'], 2)
        r = board['recipe']['sections']
        self.assertEqual(set(r), set(recipes.FIELDS))
        self.assertIn('Round eyes', r['visual'])
        self.assertIn('A · Hi', r['copy'])
        self.assertIn('Bell', r['audio'])
        self.assertIn('speed 1.15', edits['recipe']['sections']['motion'])
        self.assertIn('gain_db -1', edits['recipe']['sections']['audio'])
        self.assertNotIn('speed', r['motion'])
        self.assertFalse(self.project.DATA.exists())
        self.project.PROJECT = self.project.FILES['original'].parent
        self.assertEqual(self.discover()['project'], result['project'])

    def test_source_and_options_stay_separate(self):
        sheet = dict(duration=91, aspect='16:9', made_mix={'anim_2d':1},
                     shots=[dict(start=0, camera='pan', act='walk'), dict(start=10, camera='pan')],
                     captions=[dict(text='Wait')])
        self.put('inputs/reference_sheet.json',sheet)
        self.put('work/recipes.txt', 'A suggested recipe')
        result = self.discover()
        self.assertEqual(result['project'], [])
        self.assertIn('suggested', result['suggestions'])
        self.assertIn(str(self.root/'work/recipes.txt'), result['sourceFiles'])
        item, = result['analysis']
        self.assertEqual(item['duration'], '91')
        self.assertIn('pan × 2', item['recipe']['sections']['motion'])
        self.assertEqual(item['recipe']['sections']['copy'], 'Wait')
        self.assertNotIn('suggested', json.dumps(item))

    def test_native_and_linked_analysis(self):
        folder = self.root/'package'
        self.put('package/VIDEO.md','---\nvideomd: 1\n---')
        self.put('package/video/rhythm.md','---\ntokens: 4\n---\nThree beats')
        self.project.topics = dict(rhythm='---\ntokens: 4\n---\nThree beats', sound='Quiet')
        self.project.SHOTS = [dict(start=0, title='One', camera='hold')]
        for pkg in (folder, None):
            self.project.PKG = pkg
            self.project.analysis = str(folder)
            result = self.discover()
            item, = result['analysis']
            self.assertIn('Three beats', item['recipe']['sections']['structure'])
            self.assertNotIn('tokens', item['recipe']['sections']['structure'])
            self.assertEqual(item['recipe']['sections']['audio'], 'Quiet')
            self.assertIn(str(folder/'VIDEO.md'), result['files'])

    def test_libraries_and_agent_return(self):
        first = recipes.save(dict(name='Series', sections=dict(visual='Blue')))
        second = recipes.save(dict(name='Series', sections=dict(visual='Green')))
        builtin = self.home/'.codex/skills/capsule-cinema/capsules/demo.capsule'
        shutil.copytree(first['path'], builtin)
        before = self.discover()
        self.assertEqual([r['path'] for r in before['mine']], [second['path'],first['path']])
        self.assertEqual([r['id'] for r in before['builtin']], ['demo'])
        self.assertFalse(before['project'])
        output = Path(before['destination'])/'returned.capsule'
        shutil.copytree(first['path'], output)
        shutil.copytree(second['path'], self.root/'capsules/local.capsule')
        result = self.discover()
        self.assertEqual([item['id'] for item in result['project']], ['returned','local'])
        self.assertEqual(recipes.load(result['project'][0]['path'])['sections']['visual'], 'Blue')
        self.assertEqual(result['mine'], before['mine'])

    def test_invalid_file_does_not_hide_siblings(self):
        self.put('output/v3/storyboard.json','{')
        self.put('output/storyboard.json',dict(storyboard=[dict(action='Move')]))
        self.put('work/recipes.txt','x'*350001)
        self.put('inputs/reference_sheet.json',dict(package=dict(root='/outside'),shots=[dict(start=1,camera='pan')]))
        result = self.discover()
        self.assertIn('output/v3/storyboard.json',result['issues'])
        self.assertIn('work/recipes.txt',result['issues'])
        self.assertEqual(len(result['project']),1)
        self.assertNotIn('/outside', json.dumps(result))
        self.assertEqual(result['suggestions'],'')

    def test_no_link_traversal(self):
        other = self.home/'other'
        other.mkdir()
        (other/'storyboard.json').write_text('{"story":{"summary":"outside"}}')
        try:
            (self.root/'output').symlink_to(other,target_is_directory=True)
        except OSError:
            self.skipTest('No permission to create test links')
        result = self.discover()
        self.assertFalse(result['project'])
        self.assertFalse(result['files'])

    def test_same_count_different_timing_or_titles(self):
        match = recipe_sources.matches_timeline
        self.assertFalse(match([dict(start=1)], [dict(start=2)]))
        self.assertFalse(match([dict(start=0, title='A')], [dict(start=0, title='B')]))
        self.assertFalse(match([dict(start=None)], [dict(start=0)]))
        self.assertFalse(match([], []))

    def test_selected_remake_is_independent_of_source_and_sibling_versions(self):
        q = self.project
        q.PKG = self.root/'package'
        self.put('package/VIDEO.md','---\nvideomd: 1\n---')
        source = q.PKG/'ref.mp4'
        active = self.root/'v1/output/edit.mp4'
        q.FILES = dict(original=source, source=source, edit=active, old=self.root/'out/old.mp4')
        q.BASES = dict(source='ref.mp4', edit='edit.mp4', old='old.mp4')
        self.put('package/remake/intent.yaml', 'swaps:\n- from: A\n  to: B\nadapt:\n- at: 2\n  now: Wave')
        self.put('work/units.json',{'R01':dict(first=1,last=2,start=0,end=60)})
        edits = [[0,35,'clip.mp4',0,35],[35,60,'other.mp4',0,25]]
        self.put('work/edit.json', edits)
        self.put('out/qa/edit_plan.json',dict(edits=edits))
        self.put('work/fragments.json',dict(shots=[{},{}],transitions=[dict(type='jump')]))
        self.put('v1/qa/timeline.json',[dict(first=12,end_exclusive=18,source='flow/Ready.mp4')])
        self.put('v1/qa/verification.json',dict(changed_frames=[12,17],audio_outside_edit={'1':{'offset_ms':0.0}}))
        self.put('v1/prompts.md','## 1s · Lather\nVisual style: pencil\n[remote](https://example.invalid)')
        self.put('v2/prompts.md','## Wrong version')
        result = recipe_sources.discover(q, 'edit')
        self.assertEqual(result['current'], str(active))
        self.assertEqual(result['video'], str(source))
        self.assertEqual(result['base'], 'edit')
        self.assertIn(str(q.PKG/'VIDEO.md'), result['sourceFiles'])
        self.assertIn(str(q.PKG/'remake/intent.yaml'), result['productionFiles'])
        self.assertNotIn(str(active), result['sourceFiles'])
        item, = result['project']
        self.assertEqual(item['facts'],dict(swaps=1,adapt=1,units=1,edits=2,transitions=1,segments=1))
        self.assertEqual(item['cast'],['A → B'])
        self.assertEqual(item['count'],2)
        parts=item['recipe']['sections']
        self.assertEqual(parts['visual'],'pencil')
        self.assertIn('Wave',parts['motion'])
        self.assertIn('Lather',parts['motion'])
        self.assertIn('[12, 18) f',parts['motion'])
        self.assertIn('changed_frames',parts['quality'])
        self.assertIn('jump',parts['structure'])
        self.assertNotIn('Wrong version',json.dumps(result))
        self.assertNotIn('https://',json.dumps(result))
        for key in ['old','source']:
            other=recipe_sources.discover(q,key)
            self.assertNotIn('v1/',json.dumps(other))
            self.assertNotIn('Lather',json.dumps(other))
            self.assertEqual(other['project'][0]['facts']['segments'],0)
        with self.assertRaises(ValueError):
            recipe_sources.discover(q,'original')
        with self.assertRaises(ValueError):
            recipe_sources.discover(q,'../x.mp4')

    def test_only_style_and_checks_go_into_corresponding_fields(self):
        topics=dict(cast='## Cast, scenes and props\n- **Visual style**: Pastel\n- Character: Cat',
                    packaging='## Titles\nLogo',remake='## Remake plan\nEpisode plot\n## Quality checks\nCheck motion\n## Next\nmore')
        ref=recipe_sources.reference({},[],topics,'Source',[dict(level='warn',unit='G1',msg='Short')])
        data=ref['sections']
        self.assertEqual(data['visual'],'Pastel')
        self.assertEqual(data['quality'],'Check motion\nG1 · warn · Short')
        absent=recipe_sources.reference({},[],dict(cast='### Characters\nCat',remake='## Remake plan\nUse B'), 'Source')
        self.assertNotIn('visual',absent['sections'])
        self.assertNotIn('quality',absent['sections'])

    def test_no_unsafe_or_invalid_remake_evidence(self):
        self.put('package/remake/intent.yaml','!!python/object/apply:os.system [false]')
        self.put('work/edit.json', [[0,20,'/private/file.mp4'],[2,1,'invalid.mp4']])
        item=self.discover()
        self.assertIn('package/remake/intent.yaml',item['issues'])
        self.assertEqual(item['project'][0]['facts']['edits'],1)
        self.assertNotIn('/private/file.mp4',json.dumps(item))
        self.assertNotIn('invalid.mp4',json.dumps(item))

    def test_style_is_separate_from_scene_directions(self):
        explicit = ['파스텔 채색, 배경 유지, 카메라 고정, 의상 유지, 연필선']
        prompt = 'Match: rounded brown outlines and flat pastel fills, locked camera, pink floor, blue clothes.'
        value = recipe_sources.notes.style_notes(explicit, prompt)
        self.assertEqual(value, '파스텔 채색 · 연필선 · rounded brown outlines · flat pastel fills')

    def test_readable_structure(self):
        table = '| Time | Story |\n|:---|---:|\n| 0–1 | **Welcome** |\n| 1–2 | [Wave](file.md) |'
        sections = recipe_sources.reference({}, [], dict(content=table), 'Demo')['sections']
        self.assertEqual(sections['structure'], '0–1 · Welcome\n1–2 · Wave')
        rhythm = 'The @number marks a frame.\n20.2 cuts a minute, mean shot 2.879s; shot lengths: 1 2 3\n@12'
        shots = [dict(start=0, end=1.5, seen='Wave')]
        sections = recipe_sources.reference({}, shots, dict(content=table,rhythm=rhythm), 'Demo')['sections']
        self.assertEqual(sections['structure'], '20.2 cuts a minute, mean shot 2.879s\n0–1.5 s · #1 · Wave')

    def test_alignment_is_half_open_and_handles_partial_cuts(self):
        shots = [dict(start=i, end=i+1, seen=str(i)) for i in range(3)]
        rows = recipe_sources.notes.align(shots, [(0,90,'Base')], [(15,60,'Replacement')], 30,
                                         ['0.5s · Open', '1s · Wave', '2s · End'])
        self.assertEqual([row['revised'] for row in rows], [True,True,False])
        self.assertEqual([p['time'] for p in rows[0]['parts']], ['0–0.5 s','0.5–1 s'])
        self.assertEqual(rows[0]['parts'][1]['notes'], ['Open'])
        self.assertEqual(rows[1]['parts'][0]['notes'], ['Wave'])
        self.assertEqual(rows[2]['parts'][0]['clip'], 'Base')
        self.assertFalse(recipe_sources.notes.align(shots, [(0,90,'Base')], [], 0, []))

    def test_comparison_requires_same_shot_times(self):
        q = self.project
        q.PKG = self.root/'package'
        q.SHOTS = [dict(start=0,end=1,seen='Open')]
        self.put('package/VIDEO.md','Demo')
        self.put('work/ref.json',dict(shots=[dict(start=1,end=2,seen='Other')]))
        first, second = self.discover()['analysis']
        self.assertTrue(first['sameClock'])
        self.assertFalse(second['sameClock'])

    def test_audio_and_subtitles_belong_to_the_selected_edit(self):
        q = self.project
        q.FILES['rev'] = self.root/'fix/output/Review.mp4'
        q.BASES = {'rev':'Review.mp4'}
        q.audio = {'rev':True}
        self.put('fix/qa/verification.json',dict(full=[dict(codec_name='aac',channels=2,duration='4')]))
        self.put('fix/output/Old.srt','1\n00:00:00,100 --> 00:00:01,000\nOld')
        def read():
            data = recipe_sources.discover(q,'rev')
            item, = data['project']
            self.assertEqual(item['name'], 'Review')
            return item['recipe']['sections'], Path(data['transcriptPath'])
        parts, output = read()
        self.assertEqual(parts['audio'],'AAC · 2 ch · 4 s')
        self.assertNotIn('copy',parts)
        self.assertFalse(output.exists())
        self.put('fix/output/Review.ko.srt','1\n00:00:00,100 --> 00:00:01,000\nHello')
        self.assertEqual(read()[0]['copy'], '0.1–1 s · Hello')
        self.assertEqual(output,q.DATA/'transcripts/rev.vtt')
        output.parent.mkdir(parents=True)
        output.write_text('WEBVTT\n\n00:01.000 --> 00:02.000\n<v Cat>Hi\n\n00:05.000 --> 00:06.000\nInvalid')
        self.assertEqual(read()[0]['copy'], '1–2 s · Cat · Hi')
        q.audio['rev'] = False
        self.assertNotIn('audio',read()[0])
