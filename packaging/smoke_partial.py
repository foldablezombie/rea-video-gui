"""Run after a macOS build with python packaging/smoke_partial.py.

The QA endpoint and test code exist only in a temporary copy of the app.
"""
import base64
import json
import os
from pathlib import Path
import subprocess
import tempfile

from build import OUT, PRODUCT, ROOT, VERSION


def main():
    stage = OUT / f'{PRODUCT}-{VERSION}-macos-arm64' / (PRODUCT+'.app')
    with tempfile.TemporaryDirectory(prefix='partial-qa-') as tmp:
        root = Path(tmp).resolve()
        project = root / 'fixture'
        project.mkdir()
        bundle = root / stage.name
        subprocess.run(['ditto', stage, bundle], check=True)
        resources = bundle / 'Contents/Resources'
        web = resources / 'app'
        # A local stub in the disposable copy prevents any real account access.
        fake = root / 'mock-cli'
        fake.write_text('''#!/bin/sh
cat >/dev/null
echo '{"type":"item.completed","item":{"type":"agent_message","text":"QA reply"}}'
echo '{"type":"turn.completed","usage":{"input_tokens":3,"output_tokens":2}}'
''')
        fake.chmod(0o755)
        with (web / 'desk.py').open('a') as out:
            out.write('\ndef binary(name):return '+repr(str(fake))+' if name in agents else None\n')
        endpoint = web / 'local.py'
        marker = "            if route=='editions':"
        source = endpoint.read_text()
        assert marker in source
        endpoint.write_text(source.replace(marker, """            if route=='qa-test':
                preferences.write(runtime.DATA/'report.json',d)
                return self.send({})
""" + marker))
        candidate = root / 'candidate.mp4'
        subprocess.run([resources / 'bin/ffmpeg', '-v', 'error', '-f', 'lavfi', '-i',
                        'color=c=yellow:size=1280x720:rate=24', '-frames:v', '36', '-c:v', 'libx264', candidate], check=True)
        with (web / 'workflow.js').open('a') as out:
            out.write('\nwindow.qaCandidate=' + json.dumps(base64.b64encode(candidate.read_bytes()).decode()) + ';\n')
            out.write('\nwindow.mockDesk=true;\n' + (ROOT / 'tests/partial_editor.js').read_text())
            out.write("""
window.addEventListener('load',async()=>{
 try {
  for(let i=0;i<150&&!P;i++)await new Promise(r=>setTimeout(r,60));
  const line=y=>({tool:'pen',points:[[200,y],[600,y]],color:'#e5b05e',width:13,text:''});
  const layer=id=>({id,kind:'replace',name:'',visible:true,locked:false,opacity:1,instruction:'기존 교체 지시',commands:[line(300),line(420)]});
  const s={id:uid(),at:24,a:12,b:48,note:'test',width:1280,height:720,reference:{key:'source',name:'test.mp4',offset:0,frame:24},
   layers:[layer('a'),layer('b'),{...layer('c'),instruction:'',commands:[],kind:'add'}]};
  P.sketches.push(s);setRange(s.a,s.b,'sketch');seek(s.at);
  await api('qa-test',await testPartialEditor(s))
 }catch(e){await api('qa-test',{error:String(e),stack:e.stack})}
 await api('quit',{})
});
""")
        subprocess.run(['codesign', '--force', '--sign', '-', bundle], check=True)
        subprocess.run([resources / 'bin/ffmpeg', '-v', 'error', '-f', 'lavfi', '-i',
                        'color=size=1280x720:duration=3:rate=24', '-c:v', 'libx264',
                        project / 'test.mp4'], check=True)
        data = root / 'state'
        subprocess.run([bundle / 'Contents/MacOS' / PRODUCT, '--lang', 'ko', '--project', project],
                       env=dict(os.environ, REA_GUI_DATA=str(data)), check=True, timeout=60)
        report = json.loads((data / 'report.json').read_text())
        assert report.get('done') and report['scroll'] <= 1 and min(report['trash']) >= 20, report
        print('Partial editor OK', report)


if __name__ == '__main__':
    main()
