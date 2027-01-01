"""Versioned, project-independent Capsule Cinema preset library. No imported scripts run."""
from pathlib import Path
from datetime import datetime,timezone
import hashlib
import io
import json
import re
import zipfile
import yaml
import runtime
import planning

FIELDS=('structure','visual','motion','audio','copy','quality')
PROFILE='video.okf.capsule.v1'
MARK='\n## REA direction\n\n'
TEMPLATE=json.loads((runtime.ROOT/'preset.json').read_text(encoding='utf8'))


def validate(recipe):
    if not isinstance(recipe,dict) or not isinstance(recipe.get('name'),str) or len(recipe['name'])>86:
        raise ValueError('레시피 이름')
    sections=recipe.get('sections')
    if not isinstance(sections,dict) or any(k not in FIELDS or not isinstance(v,str) or len(v)>48000 for k,v in sections.items()):
        raise ValueError('레시피')
    if sum(map(len,sections.values()))>60000:raise ValueError('60 KB')
    return dict(name=recipe['name'].strip(),sections=sections)


def parse(read):
    meta=yaml.safe_load(read('capsule.yaml'))
    if not isinstance(meta,dict) or meta.get('profile')!=PROFILE:raise ValueError(PROFILE)
    sections={}
    for field in FIELDS:
        if field=='quality':
            rules=yaml.safe_load(read('quality/rules.yaml') or '{}').get('rules',[])
            own=[r['rule'] for r in rules if isinstance(r,dict) and r.get('id')=='rea_direction']
            sections[field]='\n'.join(own or [str(r.get('rule','')) for r in rules if isinstance(r,dict)])
        else:
            text=read(f'recipes/{field}.md')
            sections[field]=(text.split(MARK,1)[1] if MARK in text else text.split('---',2)[-1]).strip()
    return validate(dict(name=meta.get('display_name') or meta['name'],sections=sections))


def unpack(data):
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        if len(z.infolist())>3000:raise ValueError(PROFILE)
        def read(path):
            info=z.getinfo(path)
            if info.file_size>300000:raise ValueError(PROFILE)
            return z.read(info)
        m=json.loads(read('manifest.json'))
        if m.get('profile')!=PROFILE:raise ValueError(PROFILE)
        files={f['path']:f['sha256'] for f in m['files']}
        def text(path):
            key=m['capsule_dir']+'/'+path
            raw=read(key)
            if hashlib.sha256(raw).hexdigest()!=files[key]:raise ValueError('SHA256')
            return raw.decode('utf8')
        return parse(text)


def catalog(root=None):
    roots=[runtime.DATA/'recipes',Path.home()/'.codex/skills/capsule-cinema/capsules']
    if root:roots=[Path(root).expanduser().resolve()]
    items=[]
    for base in roots:
        if not base.is_dir():continue
        for folder in ([base] if (base/'capsule.yaml').is_file() else sorted(base.glob('*.capsule'),reverse=True)[:250]):
            if not folder.is_dir() or folder.is_symlink():continue
            try:
                info=planning.read_text(folder,folder/'capsule.yaml',200000)
                meta=yaml.safe_load(info)
            except (yaml.YAMLError, OSError, RuntimeError, ValueError):continue
            if isinstance(meta,dict) and meta.get('profile')==PROFILE:
                items.append(dict(path=str(folder),name=str(meta.get('display_name',folder.stem)),id=folder.stem))
    return items


def load(folder):
    root=Path(folder).expanduser().resolve()
    return parse(lambda name:planning.read_text(root,root/name,300000))


def save(recipe):
    r=validate(recipe)
    if not r['name'] or not any(x.strip() for x in r['sections'].values()):raise ValueError('레시피')
    if re.search(r'[\r\n\x00-\x1f]',r['name']):raise ValueError('레시피 이름')
    text=json.dumps(r,ensure_ascii=False)
    if re.search(r'(?i)(/users/|/home/|[A-Z]:\\\\|api[_-]?key\s*[=:]|bearer\s+\S+|sk-[\w-]{18,})',text):
        raise ValueError('개인 경로와 키를 제거하세요.')
    now=datetime.now(timezone.utc)
    name='rea_'+now.strftime('%Y%m%d_%H%M%S_%f')
    root=runtime.DATA/'recipes'/(name+'.capsule')
    root.mkdir(parents=True,exist_ok=False)
    meta=yaml.safe_load(TEMPLATE['capsule.yaml'])
    meta.update(name=name,display_name=r['name'])
    files={}
    for rel,body in TEMPLATE.items():
        if rel=='capsule.yaml':
            body=yaml.safe_dump(meta,allow_unicode=True,sort_keys=False)
        elif rel in ('index.md','CARD.md'):
            body=body.replace('title: REA Preset','title: '+json.dumps(r['name'],ensure_ascii=False)).replace('# REA Preset','# '+r['name'])
        elif rel.startswith('recipes/'):
            body+=MARK+r['sections'].get(Path(rel).stem,'')+'\n'
        elif rel=='quality/rules.yaml':
            rules=yaml.safe_load(body)
            rules['rules'].append(dict(id='rea_direction',type='manual_review',severity='warning',category='visual',rule=r['sections'].get('quality','') or 'Review shot continuity.'))
            body=yaml.safe_dump(rules,allow_unicode=True,sort_keys=False)
        files[root.name+'/'+rel]=body.encode()
        dest=root/rel
        dest.parent.mkdir(parents=True,exist_ok=True)
        dest.write_bytes(files[root.name+'/'+rel])
    manifest={k:meta[k] for k in ('name','profile','display_name','version','status','category','primary_workflow','summary','capabilities','tags')}
    manifest.update(package_format='video.okf.capsule.share.v1',capsule_dir=root.name,exported_at=now.isoformat(),
                    files=[dict(path=k,size=len(v),sha256=hashlib.sha256(v).hexdigest()) for k,v in files.items()])
    archive=root.with_suffix('.video-capsule.zip')
    with zipfile.ZipFile(archive,'x',zipfile.ZIP_DEFLATED) as z:
        z.writestr('manifest.json',json.dumps(manifest,ensure_ascii=False,indent=2))
        for key,data in files.items():z.writestr(key,data)
    return dict(path=str(root),archive=str(archive))
