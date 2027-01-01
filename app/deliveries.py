"""Read inert, project-bound result manifests. A scan never changes a timeline."""
from copy import deepcopy
from pathlib import Path
from tempfile import TemporaryDirectory
import io
import hashlib
import json
import re

from PIL import Image
import reviewflow as rv
import selection

require=rv.require
TYPES={'video':('clip',{'mp4','mov'}),'key':('ref',{'png','jpg'}),'audio':('music',{'wav','m4a','mp3'})}


def spec(q,p,t,version,identity=None):
    a,b=rv.bounds(q,t)
    return dict(version=version,selectionId=identity or t['id'],items=t['layers'],base=p['base'],
                basis=rv.binding(q,p,t),a=a,b=b,units=rv.span(q,a,b)['units'])


def example(q,p,t,version,identity=None):
    common=spec(q,p,t,version,identity)
    return dict(schema='rea.results/1',source=q.HASH,fps=str(q.FPS),size=list(q.size),
                results=[dict(common,lane='key',frame=t['a'],file='keyframe.png'),
                         dict(common,lane='video',file='clip.mp4'),dict(common,lane='audio',file='audio.wav')])


def file_in(root,name,limit):
    require(isinstance(name,str) and 0<len(name)<=500 and not re.search(r'[:\\\x00]',name))
    f=root
    for part in name.split('/'):
        require(part not in ('','.','..'))
        f=f/part
        require(not f.is_symlink())
    require(f.resolve().is_relative_to(root) and f.is_file(),'파일 누락')
    require(0<f.stat().st_size<=limit)
    return f


def resolve(q,p,item,jobs):
    version=item['version']
    require(version in q.versions(),rv.STALE)
    identity=item['selectionId']
    require(rv.identifier(identity))
    tasks=p.get('review',{}).get('tasks',[])
    original=selection.read(q.DATA/'exports'/version/'edit.json')
    old=next((x for x in original.get('review',{}).get('tasks',[]) if x['id']==identity),None)
    if not old:
        j=next((x for x in jobs if x['version']==version and identity in (x['id'],x.get('selectionKey'))),None)
        require(j and j['kind'] in ('key','video'),rv.STALE)
        old=j['task']
        if j.get('selectionKey'):
            req=selection.read(selection.request_path(q,version,j['selectionKey']))
            require(rv.fingerprint(req)==j['requestHash'],rv.STALE)
    t=next((x for x in tasks if x['id']==old['id']),None)
    if not t:
        require(old['id']!=identity or any(x['id']==identity for x in jobs),rv.STALE)
        t=deepcopy(old)
    expected=spec(q,original,old,version,identity)
    require(all(item.get(k)==v for k,v in expected.items()),rv.STALE)
    require(spec(q,p,t,version,identity)==expected,rv.STALE)
    lane=item['lane']
    require(lane in TYPES and rv.binding(q,p,t,lane)==rv.binding(q,original,old,lane),rv.STALE)
    return t


def dispatch(q,d,probe,ff):
    p=d['state']
    q.validate(p)
    version=q.latest()
    require(version and version==d['version'],rv.STALE)
    review=p.setdefault('review',dict(schema='rea.review/1',tasks=[],log=[]))
    if d['op']=='template':
        task=rv.find(review['tasks'],d['task'])
        return example(q,p,task,version)
    require(d['op'] in ('scan','import'))
    root=Path(d['folder']).expanduser()
    require(root.is_absolute() and root.is_dir() and not root.is_symlink())
    root=root.resolve()
    manifest=file_in(root,'results.json',2*1024**2)
    bundle=json.loads(manifest.read_bytes())
    require(bundle.get('schema')=='rea.results/1' and bundle.get('source')==q.HASH and
            bundle.get('fps')==str(q.FPS) and bundle.get('size')==list(q.size),rv.STALE)
    rows=bundle['results']
    require(isinstance(rows,list) and 1<=len(rows)<=100)
    path=q.DATA/'workflow/project.json'
    jobs=selection.read(path)['jobs'] if path.exists() else []
    initial_tasks={t['id'] for t in review['tasks']}
    initial_ids={c['id'] for t in review['tasks'] for c in t['candidates']}
    report=[]
    chosen=d.get('selected',[])
    if d['op']=='import':require(isinstance(chosen,list) and 0<len(chosen)<=len(rows))
    imported=[]
    # Validate against a temporary asset store. Persist only the selected, verified bytes.
    with TemporaryDirectory() as tmp:
        for index,item in enumerate(rows):
            row=dict(index=index,file=str(item.get('file',''))[:500] if isinstance(item,dict) else '')
            report.append(row)
            try:
                require(isinstance(item,dict))
                t=resolve(q,p,item,jobs)
                lane=item['lane']
                row.update(task=t['id'],title=t['title'],a=t['a'],b=t['b'],lane=lane)
                kind,exts=TYPES[lane]
                src=file_in(root,item['file'],150*1024**2)
                ext=src.suffix[1:].lower()
                require(ext in exts)
                data=src.read_bytes()
                key=hashlib.sha256(data).hexdigest()+'.'+ext
                signature=rv.fingerprint([bundle['source'],index,item,key])
                if item.get('sha256'):require(key.split('.')[0]==item['sha256'],rv.STALE)
                if lane=='key':
                    with Image.open(io.BytesIO(data)) as im:
                        require(im.format==('PNG' if ext=='png' else 'JPEG') and im.size==tuple(q.size) and not getattr(im,'is_animated',False))
                        im.load()
                require(not any(x['key']==key and x['lane']==lane and
                    (lane!='key' or x['a']==item.get('frame')) for x in t['candidates']),'이미 등록한 결과입니다.')
                target=Path(tmp)/key
                target.write_bytes(data)
                if lane!='key':
                    ff(['-xerror','-protocol_whitelist','file,pipe','-i',target,'-f','null','-'])
                candidate=rv.candidate(q,p,t,dict(lane=lane,key=key,name=src.name,frame=item.get('frame')),probe,verified_path=target)
                candidate.update(version=item['version'],selectionId=item['selectionId'],bundle=signature)
                origin=next((j for j in jobs if j['kind']==lane and j['version']==item['version']
                    and j['task']['id']==t['id'] and item['selectionId'] in (j['id'],j.get('selectionKey'))),None)
                if origin:candidate['origin']=origin['id']
                if t not in review['tasks']:review['tasks'].append(t)
                row.update(signature=signature,frame=candidate['a'])
                if d['op']=='import' and signature in chosen:
                    require(q.attach(kind,ext,data)['key']==key,rv.STALE)
                    imported.append((t['id'],candidate['id']))
            except (ValueError,TypeError,KeyError,AttributeError,OSError,OverflowError,IndexError,SyntaxError,Image.DecompressionBombError) as exc:
                row['error']=str(exc) if isinstance(exc,ValueError) and str(exc) in (
                    rv.STALE,'파일 누락','이미 등록한 결과입니다.','음원 길이를 확인하세요.',
                    '해상도, 프레임 수, FPS를 확인하세요.') else rv.INVALID
        if d['op']=='scan':return dict(rows=report)
    require(len(imported)==len(chosen),rv.STALE)
    added={cid for _,cid in imported}
    # Discard all preview-only candidates, including valid but unchecked rows.
    for t in review['tasks']:
        t['candidates']=[c for c in t['candidates'] if c['id'] in added or c['id'] in initial_ids]
    review['tasks']=[t for t in review['tasks'] if t['id'] in initial_tasks or t['candidates']]
    q.validate(p)
    return dict(review=review,task=imported[0][0],candidate=imported[0][1],count=len(imported))
