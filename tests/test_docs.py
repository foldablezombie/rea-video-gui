from pathlib import Path
import unittest
import re
import sys

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'app'))
import runtime

class Manuals(unittest.TestCase):
    def test_language_switches(self):
        paths={code: ROOT/('README.md' if code=='en' else f'i18n/README_{code}.md')
               for code in runtime.LANGS}
        for code,p in paths.items():
            with self.subTest(language=code):
                text=p.read_text(encoding='utf8')
                menu=text.splitlines()[2]
                links=re.findall(r'\[([^\]]+)\]\(([^)]+)\)',menu)
                self.assertEqual(len(links),11)
                self.assertEqual({name:(p.parent/path).resolve() for name,path in links},
                                 {runtime.LANGS[c]:f for c,f in paths.items() if c!=code})
                for word in ('--lang','--self-test','--project','--no-browser','HANDOFF.md',
                             'remake/intent.yaml','Ctrl+S','imports/','macos-arm64','windows-x64','linux-x64'):
                    self.assertIn(word,text)
                self.assertIn(runtime.translate('열기',code),text)
                self.assertNotRegex(text,r'@[0-9]+')
                for ref in re.findall(r'\]\(([^)]+)\)',text):
                    if '://' in ref:continue
                    file,sep,anchor=ref.partition('#')
                    target=p.parent/file
                    self.assertTrue(target.is_file(),ref)
                    if sep:self.assertIn(f'id="{anchor}"',target.read_text(encoding='utf8'),ref)
