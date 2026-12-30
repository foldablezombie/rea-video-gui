"""Prepare a GitHub download from the staged app without redistributing media tools."""
import argparse
import shutil
import tempfile
from pathlib import Path

from build import OUT, PRODUCT, VERSION, archive, lock, run


def package(target, source=OUT, output=OUT / 'github'):
    name = f'{PRODUCT}-{VERSION}-{target}'
    mac = target == 'macos-arm64'
    with tempfile.TemporaryDirectory() as temp:
        base = Path(temp) / name
        shutil.copytree(source / name, base, symlinks=True)
        payload = base / (PRODUCT + '.app/Contents/Resources') if mac else base
        ext = '.exe' if target == 'windows-x64' else ''
        for tool in ('ffmpeg', 'ffprobe'):
            (payload / 'bin' / (tool + ext)).unlink()
        if mac:
            app = base / (PRODUCT + '.app')
            run('codesign', '--force', '--sign', '-', app)
            run('codesign', '--verify', '--deep', '--strict', app)
        archive(base, target, output)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('target', choices=lock)
    package(parser.parse_args().target)
