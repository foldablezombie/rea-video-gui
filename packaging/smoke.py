"""Run a local Mac WebView integration check with isolated data and a synthetic clip."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
from build import ROOT, OUT, VERSION, PRODUCT, run

def smoke():
    stage = OUT / f'{PRODUCT}-{VERSION}-macos-arm64' / (PRODUCT+'.app')
    with tempfile.TemporaryDirectory(prefix="rea test ") as scratch:
        root=Path(scratch).resolve()
        assets=root/'data'
        one=root/"Maru's & 원본"
        many=root/'many'
        one.mkdir()
        many.mkdir()
        app=root/stage.name
        run('ditto',stage,app)
        payload=app/'Contents/Resources'
        exe=app/'Contents/MacOS'/PRODUCT
        run('cargo','build','--locked','--manifest-path',ROOT/'src-tauri/Cargo.toml',
            '--release','--features','smoke-test','--target-dir',ROOT/'.cache/target')
        shutil.copy2(ROOT/'.cache/target/release'/PRODUCT,exe)
        run('codesign','--force','--sign','-',app)
        clip=one/'raw.mp4'
        run(payload/'bin/ffmpeg','-v','error','-f','lavfi','-i',
            'testsrc2=size=320x180:rate=24:duration=3','-pix_fmt','yuv420p','-c:v','libx264',clip)
        for i in (1,2):
            shutil.copy2(clip,many/f'{i}.mp4')
        original=clip.read_bytes()
        subprocess.run([exe,'--lang','ko'],check=True,timeout=45,
                       env=dict(os.environ,REA_GUI_DATA=str(assets),REA_SMOKE_ROOT=str(root)))
        assert list(one.iterdir())==[clip] and clip.read_bytes()==original
        assert not (assets/'imports').exists()
        states=sorted(assets.glob('projects/*/exports/*/edit.json'))
        assert len(states)==2 and states[0].parents[2]==states[1].parents[2]
        assert json.loads(states[-1].read_text())['memo']=='reopened original and played'
        print("Native window test OK: multi-match, open, save, reopen, playback, quit, no imports.")

if __name__=='__main__':
    smoke()
