"""Desktop runtime; all media processing stays on the loopback host."""
import argparse
import json
import os
import re
from pathlib import Path
import shutil
import subprocess
import sys
import webbrowser

VERSION='0.4.10'
ROOT=Path(__file__).resolve().parent
def default_data():
    if sys.platform=='win32': return Path(os.getenv('LOCALAPPDATA',Path.home()/'AppData/Local'))
    if sys.platform=='darwin':return Path.home()/'Library/Application Support'
    return Path(os.getenv('XDG_DATA_HOME',Path.home()/'.local/share'))
DATA=Path(os.environ.get('REA_GUI_DATA',default_data()/'rea-video-gui')).expanduser().resolve()
LANGS={'en':'English','ko':'한국어','ja':'日本語','zh':'简体中文','ru':'Русский',
       'es':'Español','pt':'Português','fr':'Français','de':'Deutsch','vi':'Tiếng Việt',
       'bn':'বাংলা','tr':'Türkçe'}
MESSAGES=json.loads((ROOT/'locales.json').read_text(encoding='utf8'))

def detect_language(header):
    # Preserve browser order for ties. Never select a language with q=0.
    best,quality='en',0
    for entry in (header or '').split(','):
        tag,sep,weight=entry.strip().partition(';')
        tag=tag.strip().lower().replace('_','-')
        if not re.fullmatch(r'[a-z]{2}(?:-[a-z0-9]{1,8})*',tag):continue
        code=tag.split('-')[0]
        if code not in LANGS:continue
        q=1.0
        if sep:
            match=re.fullmatch(r'q *= *(0(?:[.][0-9]{0,3})?|[.][0-9]{1,3}|1(?:[.]0{0,3})?)',weight.strip().lower())
            if not match:continue
            q=float(match[1])
        if q>quality:best,quality=code,q
    return best

def language(header='',choice='auto'):
    # Automatic detection follows the WebView or browser preference order.
    return choice if choice in LANGS else detect_language(header)

def translate(key,lang):
    if lang=='ko':return key
    row=MESSAGES.get(key,{})
    return row.get(lang) or row.get('en',key)

def locale_script(header,choice='auto'):
    if choice not in LANGS:choice='auto'
    detected=detect_language(header)
    lang=detected if choice=='auto' else choice
    labels=dict(auto=translate('자동 감지',lang)+' · '+LANGS[detected],**LANGS)
    settings={'LANGUAGE':lang,'LANGUAGE_CHOICE':choice,'LANGUAGE_NAMES':labels,
              'MESSAGES':{k:translate(k,lang) for k in MESSAGES}}
    return ''.join('const '+key+'='+json.dumps(value,ensure_ascii=False)+';' for key,value in settings.items()).encode()

def tool(name):
    binary=ROOT.parent/'bin'/(name+('.exe' if os.name=='nt' else ''))
    if binary.is_file():return str(binary)
    found=shutil.which(name)
    if found:return found
    # Finder may start the app without the shell's Homebrew directories.
    if sys.platform=='darwin':
        found=shutil.which(name,path='/opt/homebrew/bin:/usr/local/bin')
        if found:return found
    return name

def process(args,**options):
    if os.name=='nt':options['creationflags']=subprocess.CREATE_NO_WINDOW
    return subprocess.run(args,**options)

def run(server,projects):
    parser=argparse.ArgumentParser(prog='rea-video-gui')
    parser.add_argument('--version',action='version',version='%(prog)s '+VERSION)
    parser.add_argument('--no-browser',action='store_true')
    parser.add_argument('--self-test',action='store_true')
    parser.add_argument('--lang',choices=['auto',*LANGS])
    parser.add_argument('--project',type=Path)
    args=parser.parse_args()
    for name in ('ffmpeg','ffprobe'):
        binary=tool(name)
        if not shutil.which(binary):raise SystemExit(name+' is missing')
        if args.self_test:
            process([binary,'-version'],capture_output=True,check=True,timeout=15)
    selection=None
    if args.project:
        choices=projects.list_options(str(args.project))
        if len(choices)==1:selection=choices[0][1]
    with server(selection,resume=not args.project and not args.self_test) as http:
        url='http://'+http.host+http.prefix
        if args.lang in LANGS:url+='?lang='+args.lang
        if args.self_test:
            url='http://'+http.host+http.prefix
            import tempfile,urllib.request,threading
            with tempfile.TemporaryDirectory() as folder:
                test=Path(folder)/'sample.mp4'
                process([tool('ffmpeg'),'-v','error','-f','lavfi','-i','color=size=160x90:rate=24:duration=1','-pix_fmt','yuv420p','-c:v','libx264',test],check=True,timeout=30)
                if projects.check_media(test)[0]['width']!=160:raise RuntimeError('ffprobe')
            threading.Thread(target=http.serve_forever,daemon=True).start()
            try:
                client=urllib.request.build_opener(urllib.request.ProxyHandler({}))
                for route in ('','data','locale.js','studio.js','studio.css','production.js','agent.js','agent.css','sketch.js','sketch.css','tools.js','drop.js'):
                    with client.open(url+route,timeout=10) as response:
                        if not response.read():raise RuntimeError(route)
            finally:http.shutdown()
            print(f'rea-video-gui {VERSION} OK',flush=True)
            return
        if os.getenv("REA_GUI_DESKTOP")=="1":
            # The native process owns the write end. A crash also closes it.
            import threading
            def watch_parent():
                try:
                    while os.read(0,1): pass
                finally:
                    http.shutdown()
            threading.Thread(target=watch_parent,daemon=True).start()
            # Only the browser fallback uses the upload endpoint.
            http.desktop=True
        print(f'rea-video-gui {VERSION}  '+url+'\nQuit with the power button or Ctrl+C.',flush=True)
        if not args.no_browser:
            if sys.platform=='darwin':
                if subprocess.call(['/usr/bin/open',url]):webbrowser.open(url)
            else:webbrowser.open(url)
        try:http.serve_forever()
        except KeyboardInterrupt:pass
        finally:http.control.close()
