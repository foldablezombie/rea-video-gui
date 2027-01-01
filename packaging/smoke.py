"""Run a local Mac WebView integration check with isolated data and a synthetic clip."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import time
from PIL import Image
from build import ROOT, OUT, VERSION, PRODUCT, run

def check_control(proc,assets,payload):
    deadline=time.monotonic()+50
    while not (files:=list((assets/'control').glob('*.json'))):
        if proc.poll() is not None or time.monotonic()>deadline:
            raise AssertionError('Session unavailable')
        time.sleep(.05)
    def cli(*args,data=None,ok=True):
        r=subprocess.run([payload/'runtime/bin/python3.12','-I','-B',payload/'app/agent.py',
            files[0].stem,*args],input=json.dumps(data).encode(),capture_output=True,
            timeout=20,env=dict(os.environ,REA_GUI_DATA=str(assets)))
        assert r.stdout,r.stderr
        value=json.loads(r.stdout)
        assert (r.returncode==0)==ok and value['ok']==ok,(args,str(value)[:700])
        return value
    start=cli('state')
    ids=cli('targets')['ids']
    assert 'agentToggle' in ids and 'track-video' in ids and len(ids)==len(set(ids)),ids
    for width,crop in [(160,[]),(80,['--crop','.25','.25','.5','.5'])]:
        f=assets/f'{width}.jpg'
        cli('frame',f,'--time','0.5','--base','source','--width',str(width),*crop)
        with Image.open(f) as im:
            assert im.size==(width,width*9//16) and im.format=='JPEG'
    commands=[dict(op='setRange',start=.5,end=2.5),dict(op='seek',time=1),dict(op='openSketch')]
    bad=cli('run','-',data=[dict(op='seek',time=-1),*commands],ok=False)
    assert bad['results'][1]['skipped']
    cli('run','-',data=commands)
    diff=cli('changes',str(start['revision']))['changes']
    assert diff['mode']=='sketch' and 'fps' not in diff,diff
    assert cli('run','-','--expect',str(start['revision']),data=commands,ok=False)['error']=='stale_revision'
    stroke=dict(op='addStroke',points=[[.2,.2],[.5,.5]])
    cli('run','-',data=[dict(op='selectTool',tool='replace'),dict(op='setBrushSize',width=24),
                        stroke,dict(op='setInstruction',text='foam QA')])
    take=cli('recording')
    assert len(take['commands'])==7
    take['commands']=take['commands'][3:]
    cli('replay','-',data=take)
    state=cli('state')['state']
    assert state['draft']['layers'][0]['strokes']==2,state
    batch=[dict(op='newLayer',tool='motion'),stroke,dict(op='include',index=0,value=False),
           dict(op='setInstruction',text='qa pause')]+[dict(op='setBrushSize',width=22)]*12
    interrupted=cli('run','-',data=batch,ok=False)
    assert interrupted['results'][3]['ok'] and interrupted['results'][-1].get('skipped') and cli('state')['state']['paused'],interrupted
    assert cli('run','-',data=[stroke],ok=False)['error']=='paused_or_busy'
    for _ in range(50):
        time.sleep(.1)
        if not cli('state')['state']['paused']:
            break
    else: raise AssertionError(cli('state'))
    resumed=cli('state')['state']
    assert resumed['selectedEdits']==1,(resumed['selectedEdits'],resumed['draft'])
    answer=cli('run','-',data=[dict(op='selectLayer',index=1),dict(op='setInstruction',text='qa done'),dict(op='copySelected')])
    assert answer['results'][-1]['copied'] and 'qa done' in answer['results'][-1]['prompt']
    assert all(x['op']!='copySelected' for x in cli('recording')['commands'])
    print('Local control OK')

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
        sources={
            one/'storyboard.json':json.dumps(dict(story=dict(title='Demo'),duration=3,
                consistency_contract=dict(fixed_style_traits=['Ink']),
                storyboard=[dict(action='Wave',dialogue=[dict(speaker='A',text='Welcome')])])).encode(),
            one/'reference_sheet.json':json.dumps(dict(duration=6,shots=[dict(start=0,camera='pan')])).encode()
        }
        for path,content in sources.items():
            path.write_bytes(content)
        proc=subprocess.Popen([exe,'--lang','ko'],env=dict(os.environ,REA_GUI_DATA=str(assets),REA_SMOKE_ROOT=str(root)))
        try:
            check_control(proc,assets,payload)
            assert proc.wait(timeout=15)==0
        finally:
            if proc.poll() is None:
                proc.terminate()
                proc.wait(timeout=5)
        assert not list((assets/'control').glob('*.json'))
        assert set(one.iterdir())=={clip,*sources} and clip.read_bytes()==original
        assert all(path.read_bytes()==content for path,content in sources.items())
        assert not (assets/'imports').exists()
        states=sorted(assets.glob('projects/*/exports/*/edit.json'))
        assert len(list(assets.glob('recipes/*.video-capsule.zip')))==1
        # Also save an anchor and a range audit before the partial approval.
        assert len(list(assets.glob('projects/*/exports/*/gemini/index.html')))==11
        assert len(list(assets.glob('projects/*/exports/*/sketches/*/preserve.png')))==12
        second=json.loads((states[1].parent/'changes.json').read_text())
        assert set(second['stages'])=={'setup'},second
        review=json.loads(states[-1].read_text())['review']
        assert [e['kind'] for e in review['log']]==['approve','restore']
        assert review['log'][0]['masked'] and review['tasks'][0]['candidates'][0]['audit']['missing']==[]
        assert len(review['tasks'])==2 and len(review['tasks'][0]['candidates'])==1
        assert len(states)==11 and states[0].parents[2]==states[1].parents[2]
        assert json.loads(states[-1].read_text())['memo']=='reopened original and played'
        assert len(list(assets.glob('projects/*/requests/*/*/request.json')))>=3
        edited=json.loads(states[-1].read_text())['sketches']
        assert len(edited)==2
        qa=next(sk for sk in edited if sk['a']==12 and sk['b']==60)
        assert [l['kind'] for l in qa['layers']]==['replace','motion']
        assert [l['instruction'] for l in qa['layers']]==['foam QA','qa done']
        last=json.loads(states[-2].read_text())['sketches'][0]
        assert last['rangeLocked'] and last['layers'][-1]['a']==6 and last['layers'][-1]['b']==42
        print("Native window test OK: multi-match, open, save, reopen, playback, quit, no imports.")

if __name__=='__main__':
    smoke()
