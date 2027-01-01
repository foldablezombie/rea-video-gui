from pathlib import Path
import json
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'app'))
import local, preferences, projects, runtime

class Preferences(unittest.TestCase):
    def setUp(self):
        folder=tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root=Path(folder.name).resolve()
        patcher=patch.object(runtime,'DATA',self.root/'settings')
        patcher.start()
        self.addCleanup(patcher.stop)

    def test_round_trip(self):
        preferences.settings(dict(zoom=2.5,language='ko',keys={'draw.KeyV':'KeyU'},
            brushes={'motion':{'width':33,'color':'#ffeeaa'}},routes={'setup':'rea-video','sketch':'both'}))
        preferences.settings(dict(position=True))
        data=preferences.settings()
        self.assertEqual(data['routes']['setup'],'rea-video')
        self.assertEqual(data['language'],'ko')
        path=Path(preferences.export_keys(data['keys'])['path'])
        self.assertEqual(json.loads(path.read_text()),dict(format='rea-video-gui/shortcuts/1',keys=data['keys']))

    def test_invalid_settings_do_not_overwrite(self):
        preferences.settings(dict(language='ja'))
        for patch in [dict(language='??'),dict(scope='all'),dict(routes={'sketch':'run'}),
                      dict(interval=-1),dict(zoom=7.2),dict(brushes={'path':{'width':0}}),
                      dict(keys={'draw.KeyB':'../../x'}),dict(resume=1),dict(command='no')]:
            with self.assertRaises(ValueError):preferences.settings(patch)
        self.assertEqual(preferences.settings(),{'language':'ja'})

    def test_corrupt_local_file(self):
        runtime.DATA.mkdir()
        (runtime.DATA/'preferences.json').write_text('{')
        self.assertEqual(preferences.settings(),{})
        self.assertTrue(preferences.settings(dict(reverse=True))['reverse'])

    def test_resume_exact_project(self):
        root=self.root/'원본';root.mkdir()
        out=self.root/'custom';out.mkdir()
        local.ff(['-f','lavfi','-i','testsrc2=size=160x90:rate=24:duration=1','-c:v','libx264',root/'b.mp4'])
        (root/'a.mp4').touch()
        p=local.Project(projects.list_options(str(root))[1][1],out)
        preferences.session(p,12)
        self.assertIsNone(preferences.recent(projects))
        self.assertIsNone(preferences.session(p))
        preferences.settings(dict(position=True,resume=True))
        preferences.session(p,13)
        with local.server(resume=True) as http:
            restored=http.projects['default']
            self.assertEqual(restored.save_root,out)
            self.assertEqual(restored.FILES['original'],root/'b.mp4')
            self.assertEqual(preferences.session(restored),13)
        (root/'b.mp4').unlink()
        with local.server(resume=True) as http:self.assertIsNone(http.projects['default'])
        self.assertFalse((runtime.DATA/'imports').exists())
