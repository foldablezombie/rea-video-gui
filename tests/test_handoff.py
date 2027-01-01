"""Autonomous delegation never expands a selection or authorizes generation."""
import json
from pathlib import Path
import unittest
import test_sketch
import selection


class Handoff(unittest.TestCase):
    setUp=test_sketch.Sketch.setUp
    save=test_sketch.Sketch.save

    def test_snapshot_is_not_last_diff(self):
        q=self.q
        first,_=self.save()
        self.p['memo']='unrelated change'
        second,stages=self.save()
        self.assertNotIn('sketch',stages)
        def copy():
            return selection.focus(q,second.name,'sketch',[],['sketch/s1/layer/add'],dict(a=12,b=24))
        initial=copy()
        data=initial['data']
        self.assertEqual(data['comparison'],dict(mode='selection',previousVersion=first.name))
        self.assertNotIn('unrelated change',json.dumps(data))
        self.assertFalse(data['policy']['externalApi'])
        self.assertIn('upload',data['policy']['approvalRequired'])
        self.assertIn('credit use',data['policy']['approvalRequired'])
        self.assertEqual(data['current'][0]['offset'],12)
        self.assertEqual(data['references']['intent'],str(second/'remake/intent.yaml'))
        self.assertTrue((Path(initial['path']).parent/data['delivery']['directory']).is_dir())
        self.assertNotIn('videoMd',data['references'])
        pkg=q.DATA/'linked'
        pkg.mkdir()
        q.analysis=str(pkg)
        (pkg/'VIDEO.md').write_text('test')
        linked=copy()
        self.assertNotEqual(initial['path'],linked['path'])
        self.assertEqual(json.loads(Path(initial['path']).read_text()),data)
        self.assertEqual(linked['data']['references']['videoMd'],str(pkg/'VIDEO.md'))
        self.assertEqual(linked['path'],copy()['path'])

    def test_history_keeps_actual_baseline_and_only_complete_swaps(self):
        ref=self.p['sketches'][0]['layers'][1]['png']
        self.p['swaps']=[{'from':a,'to':b,'ref':ref} for a,b in [('A','B'),('omit','')]]
        old,_=self.save()
        self.p['sketches'][0]['layers'][0]['instruction']='new direction'
        new,_=self.save()
        d=selection.focus(self.q,new.name,'sketch',[0])['data']
        self.assertEqual(d['comparison'],dict(mode='delta',previousVersion=old.name))
        self.assertEqual(d['baseline'],old.name)
        self.assertIn(old.name,d['changes'][0]['before']['original'])
        self.assertEqual(d['cast'],[{'from':'A','to':'B','image':str(self.q.asset(ref,'ref'))}])
        self.assertTrue(Path(d['references']['plan']).is_file())
        self.assertNotIn('omit',json.dumps(d))

    def test_guides_are_not_edit_masks(self):
        from PIL import Image
        q=self.q
        add=self.p['sketches'][0]['layers'][0]
        for meaning in ('pointer','shape','mask'):
            add.update(meaning=meaning,name='',instruction='어쩌고저쩌고')
            out,_=self.save()
            d=selection.focus(q,out.name,'sketch',[],['sketch/s1/layer/add'],dict(a=12,b=24))['data']
            side=d['changes'][0]['after']
            self.assertEqual(side['layer']['meaning'],meaning)
            self.assertEqual('mask' in side,meaning=='mask')
            self.assertEqual([c['code'] for c in d['clarifications']],['unnamedTarget','unclearInstruction'])
            self.assertEqual(d['analysisContext']['status'],'unlinked')
            self.assertEqual(d['policy']['priority'][1],'explicit selected request')
            self.assertEqual(d['policy']['priority'][3],'general keep rules')
            with Image.open(out/'sketches/s1/mask.png') as im:
                self.assertEqual(im.getpixel((4,3)),255 if meaning=='mask' else 0)
                self.assertEqual(im.getpixel((100,3)),0)
            with Image.open(side['preserve']) as im:
                self.assertEqual(im.getpixel((100,3)),255)
        add['meaning']='other'
        with self.assertRaises(ValueError):q.validate(self.p)
        add['meaning']='mask'
        self.p['sketches'][0]['layers'][1]['meaning']='pointer'
        with self.assertRaises(ValueError):q.validate(self.p)

    def test_scoped_analysis_vtt_and_safe_images(self):
        q=self.q
        pkg=q.DATA/'linked'
        (pkg/'video/shots').mkdir(parents=True)
        (pkg/'shots').mkdir()
        (pkg/'VIDEO.md').write_text('---\nvideomd: 1\nsource: {sha256: '+q.HASH+'}\nshots: 2\n---\n')
        (pkg/'video/transcript.vtt').write_text(
            'WEBVTT\n\n00:00:00.500 --> 00:00:01.000\n<v cat>First</v>\n\n00:00:01.000 --> 00:00:02.000\n<v dog>Second</v>\n')
        (pkg/'video/shots/001.md').write_text('---\ntime: [0,1]\ncamera: pan\nbeats: [{what: wave}]\nframes: {first: shots/test.jpg, last: ../secret.jpg}\n---\n')
        (pkg/'video/shots/02.md').write_text('---\ntime: [1,2]\n---\n')
        (pkg/'shots/test.jpg').write_bytes(b'frame')
        (pkg/'shots/shot_001_last.jpg').symlink_to(q.FILES['original'])
        q.analysis=str(pkg)
        q.SHOTS=[dict(id=i,start=i-1,end=i,seen='',title=str(i),camera='pan') for i in (1,2)]
        out,_=self.save()
        def selection_for(b):
            return selection.focus(q,out.name,'sketch',[],['sketch/s1/layer/add'],dict(a=12,b=b))['data']['analysisContext']
        ctx=selection_for(24)
        self.assertEqual(ctx['status'],'partial')
        stage=json.loads((out/'changes/sketch.json').read_text())
        self.assertIn('pointer',stage['drawingGuide'])
        self.assertEqual(len(stage['analysisContext']['shots']),2)
        self.assertFalse(ctx['verified'])
        self.assertEqual(len(ctx['shots']),1)
        shot=ctx['shots'][0]
        self.assertEqual(shot['camera'],'pan')
        self.assertEqual(shot['beats'],['wave'])
        self.assertEqual(shot['frames'],dict(first=str(pkg/'shots/test.jpg')))
        self.assertEqual(shot['dialogue'][0]['speaker'],'cat')
        self.assertNotIn('Second',json.dumps(ctx))
        self.assertEqual([s['id'] for s in selection_for(25)['shots']],[1,2])
        (pkg/'VIDEO.md').write_text('---\nvideomd: 1\nsource: {sha256: wrong}\nshots: 2\n---\n')
        self.assertEqual(selection_for(24)['status'],'invalid')
