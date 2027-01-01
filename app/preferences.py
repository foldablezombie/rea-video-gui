"""Machine-local preferences, independent of project exports and WebView ports."""
from datetime import datetime
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import re
import threading
import runtime

_lock = threading.RLock()
flags = set('resume position confirm focus continuous pins advanced remember snap folded thumbs wave reverse'.split())
bounds = dict(interval=(0,3600), width=(1,150), flow=(1,100), pinSize=(12,48),
              onion=(0,100), zoom=(0,7), tolerance=(0,40), height=(0,80))
choices = dict(googlePlan=['unspecified','plus','pro','ultra'], preferredTool=['auto','flow','desktop','local'],
               language=['auto', *runtime.LANGS], wheel=['zoom','brush'],
               clock=['timecode','seconds','frames'], scope=['frame','shot','range'])
stages = set('setup sketch keyframes direction media review all'.split())

def check(ok):
    if not ok:
        raise ValueError('파일이나 입력값을 확인하세요.')

def keymap(mapping):
    check(isinstance(mapping,dict) and len(mapping)<=100)
    for key,code in mapping.items():
        check(re.fullmatch(r'(?:edit|draw)\.[a-zA-Z0-9]+',key))
        check(isinstance(code,str) and re.fullmatch(r'(?:Mod\+)?(?:Shift\+)?[A-Za-z0-9]{1,24}',code))
    return mapping

def validate(data):
    check(isinstance(data,dict))
    for k,v in data.items():
        if k in flags: check(type(v) is bool)
        elif k in bounds:
            lo,hi=bounds[k]
            check((type(v) is int or k=='zoom' and type(v) is float and v*2==int(v*2)) and lo<=v<=hi)
            if k=='height':check(not v or v>=22)
        elif k in choices: check(v in choices[k])
        elif k=='color': check(isinstance(v,str) and re.fullmatch('#[0-9a-fA-F]{6}',v))
        elif k=='common': check(isinstance(v,str) and len(v)<=4000)
        elif k=='routes':
            check(isinstance(v,dict) and all(s in stages and r in ('auto','rea-video','capsule-cinema','both') for s,r in v.items()))
        elif k=='keys': keymap(v)
        elif k=='presets':
            check(isinstance(v,list) and len(v)<=30)
            for item in v:
                check(isinstance(item,dict) and isinstance(item.get('name'),str) and 0<len(item['name'].strip())<=60)
                keymap(item.get('keys'))
        elif k=='brushes':
            check(isinstance(v,dict) and len(v)<=64)
            for name,brush in v.items():
                check(re.fullmatch('[a-zA-Z]{1,24}',name) and isinstance(brush,dict) and brush.keys()<=set(('color','width','flow')))
                validate(brush)
        else:check(False)
    return data

def read(path):
    try:
        obj=json.loads(path.read_text(encoding='utf8'))
        return obj if isinstance(obj,dict) else {}
    except (ValueError,OSError):
        return {}

def write(path,data):
    path.parent.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=path.parent) as folder:
        temp=Path(folder)/'tmp'
        temp.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
        temp.replace(path)
    return data

def settings(patch=None):
    path=runtime.DATA/'preferences.json'
    with _lock:
        try: current=validate(read(path))
        except (ValueError,TypeError,OverflowError): current={}
        if patch is None:return current
        return write(path,{**current,**validate(patch)})

def export_keys(keys):
    path=runtime.DATA/'downloads'/datetime.now().strftime('shortcuts-%Y%m%d-%H%M%S-%f.json')
    write(path,dict(format='rea-video-gui/shortcuts/1',keys=keymap(keys)))
    return {'path':str(path)}

def session(ctx,frame=None):
    path=runtime.DATA/'positions'/(ctx.DATA.name+'.json')
    with _lock:
        if frame is None:return read(path).get('frame')
        check(type(frame) is int and 0<=frame<2**40)
        prefs=settings()
        if prefs.get('resume'):
            write(runtime.DATA/'recent.json',dict(root=str(ctx.PROJECT),target=str(ctx.PKG or ctx.FILES['original']),
                                              save=str(ctx.save_root or '')))
        if prefs.get('position'):write(path,dict(frame=frame))
    return {}

def recent(projects):
    if not settings().get('resume'):return None
    record=read(runtime.DATA/'recent.json')
    if not record:return None
    if Path(record['target']).is_file():
        return (projects.directory(record['root']),None,Path(record['target'])),projects.directory(record['save']) if record['save'] else None
    for _,option in projects.list_options(record['root']):
        if str(option[1] or option[2])==record['target']:
            return option,projects.directory(record['save']) if record['save'] else None
