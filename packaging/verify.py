"""Extract the package into a clean directory and test it on its target OS."""
import argparse
import hashlib
import os
from pathlib import Path
import subprocess
import tarfile
import tempfile
import zipfile
from build import PRODUCT, VERSION, OUT, ROOT, lock, run

def verify(target):
    folder=f'{PRODUCT}-{VERSION}-{target}'
    mac=target=='macos-arm64'
    windows=target.startswith('windows')
    archive=OUT/(folder+('.tar.gz' if target.startswith('linux') else '.zip'))
    with archive.open('rb') as f:
        if hashlib.file_digest(f,'sha256').hexdigest()!=Path(str(archive)+'.sha256').read_text().split()[0]:
            raise ValueError('Checksum mismatch')
    with tempfile.TemporaryDirectory(prefix='rea test 한글 ') as temp:
        os.environ['REA_GUI_DATA']=str(Path(temp)/'data')
        base=Path(temp)/folder
        if mac:
            run('ditto','-x','-k',archive,temp)
            app=base/(PRODUCT+'.app')
            run('codesign','--verify',app)
            exe=app/'Contents/MacOS'/PRODUCT
            payload=app/'Contents/Resources'
        elif windows:
            with zipfile.ZipFile(archive) as z:z.extractall(temp)
            exe=base/(PRODUCT+'.exe')
            payload=base
        else:
            with tarfile.open(archive) as t:t.extractall(temp,filter='data')
            exe=base/PRODUCT
            payload=base
        run(exe,'--version')
        run(exe,'--self-test')
        python=payload/('runtime/python.exe' if windows else 'runtime/bin/python3.12')
        script="""import sys, unittest
sys.path.insert(0,sys.argv[1])
import local, runtime
assert runtime.ROOT.samefile(sys.argv[1])
tests=unittest.defaultTestLoader.discover(sys.argv[2])
raise SystemExit(not unittest.TextTestRunner(verbosity=2).run(tests).wasSuccessful())
"""
        subprocess.run([python,'-I','-B','-X','utf8','-c',script,payload/'app',ROOT/'tests'],check=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('target',choices=lock)
    verify(parser.parse_args().target)
