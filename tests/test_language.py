from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'app'))
import runtime

class Languages(unittest.TestCase):
    def setUp(self):
        temp=tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        data=patch.object(runtime,'DATA',Path(temp.name))
        data.start()
        self.addCleanup(data.stop)

    def test_preferences(self):
        for tag,code in [('xx-JJ, pt-BR;q=0.9, de;q=.5','pt'),('fr;q=0.2, TR-tr;q=0.8','tr'),
                         ('RU_ru, en;q=0.5','ru'),('bn-BD','bn'),('zh-Hant-TW','zh'),
                         ('fr;q=0, es;q=0.5, ja;q=.5','es'),('vi-VN;q=1.0','vi')]:
            with self.subTest(tag=tag):self.assertEqual(runtime.language(tag),code)

    def test_english_fallback(self):
        for tag in ('',None,'*','it,ar','english','de;q=bogus','fr;q=0','zh;q=2'):
            with self.subTest(tag=tag):self.assertEqual(runtime.language(tag),'en')

    def test_browser_first(self):
        (runtime.DATA/'language').write_text('ja')
        self.assertEqual(runtime.language('de'),'de')
        self.assertEqual(runtime.language('xx'),'en')
        self.assertEqual(runtime.language('de','pt'),'pt')
        self.assertEqual(runtime.language('de','auto'),'de')
        self.assertEqual(runtime.language('de','invalid'),'de')
        self.assertIn(b'LANGUAGE="fr"',runtime.locale_script('fr',None))
        self.assertIn(b'LANGUAGE="en"',runtime.locale_script('',None))

    def test_catalogs(self):
        self.assertEqual(set(runtime.LANGS),set('ko en ja zh de fr es pt ru vi bn tr'.split()))
        for k,row in runtime.MESSAGES.items():
            for code in runtime.LANGS:
                text=k if code=='ko' else row.get(code,'')
                self.assertTrue(text.strip() or k=='개',(code,k))
        self.assertEqual(runtime.translate('폴더 열기','ko'),'폴더 열기')
        self.assertEqual(runtime.translate('폴더 열기','unknown'),'Open folder')
