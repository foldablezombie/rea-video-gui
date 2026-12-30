import io
import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'app'))
import drop, runtime


class FolderImport(unittest.TestCase):
    def setUp(self):
        temp=tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.addCleanup(setattr,runtime,'DATA',runtime.DATA)
        runtime.DATA=Path(temp.name)

    def receive(self,files,body=b'123',name='장면 1',extra=0):
        header=json.dumps(dict(name=name,files=files)).encode()
        return Path(drop.receive(io.BytesIO(header+body),len(header)+len(body)+extra,len(header)))

    def test_identical_and_modified(self):
        files=[['out/video.mp4',3]]
        first=self.receive(files)
        self.assertEqual(self.receive(files),first)
        second=self.receive(files,b'321')
        self.assertNotEqual(first,second)
        self.assertEqual((first/'out/video.mp4').read_bytes(),b'123')
        self.assertEqual((second/'out/video.mp4').read_bytes(),b'321')

    def test_rea_layout(self):
        files=[['package/VIDEO.md',1],['package/movie.mp4',1],['package/video/shots/01.md',1]]
        folder=self.receive(files)
        self.assertEqual((folder/'package/video/shots/01.md').read_bytes(),b'3')

    def test_invalid(self):
        for path in ['../movie.mp4','a/../movie.mp4','/tmp/movie.mp4','C:/movie.mp4',
                     'a\\movie.mp4','run.exe','.private/movie.mp4','x.mp4:movie.mp4']:
            with self.subTest(path=path), self.assertRaises(ValueError):
                self.receive([[path,3]])
        with self.assertRaises(ValueError):self.receive([['x.mp4',3]],name='..')
        with self.assertRaises(ValueError):self.receive([['x.mp4',1]])

    def test_interrupted(self):
        with self.assertRaises(ValueError):self.receive([['movie.mp4',4]],extra=1)
        self.assertEqual(list((runtime.DATA/'imports').iterdir()),[])
