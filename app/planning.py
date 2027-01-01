"""Read-only reference inspection and offline production planning."""
import json
import re
from pathlib import Path
from html import escape
from datetime import datetime
import runtime
import sketches

MODELS=json.loads((runtime.ROOT/'models.json').read_text(encoding='utf8'))
CHOICES={
    'mode':['match','ai','shoot'],
    'strategy':['auto','edit','remix','keyframes','frames','text'],
    'video_ref':['auto','none','source','depth','edge'],
    'image_ref':['auto','none','source','depth','edge'],
}
DEFAULTS={k:v[0] for k,v in CHOICES.items()}
DEFAULTS.update(model='', max_images=0,max_ref_video_s=0)
LIMITS={'max_images':999,'max_ref_video_s':86400}


def options(intent):
    settings={key:intent.get(key,default) for key,default in DEFAULTS.items()}
    if not intent.get('mode'):
        settings['mode']={'all':'ai','none':'shoot'}.get(intent.get('generate'),'match')
    return settings


def validate(settings):
    if not isinstance(settings,dict) or settings.keys()!=DEFAULTS.keys():
        raise ValueError('리메이크 설정')
    for k,values in CHOICES.items():
        if settings[k] not in values: raise ValueError(k)
    model=settings['model']
    if not isinstance(model,str) or len(model)>150 or any(ord(c)<32 for c in model):
        raise ValueError('모델')
    for k,limit in LIMITS.items():
        v=settings[k]
        if type(v) not in (float,int) or not 0<=v<=limit or k=='max_images' and int(v)!=v:
            raise ValueError(k)


def apply_options(out,p):
    if 'production' not in p:return
    settings=p['production']
    validate(settings)
    for key,value in settings.items():
        if value:out[key]=value
        else:out.pop(key,None)
    out['generate']={'match':'ai','ai':'all','shoot':'none'}[settings['mode']]


def read_text(root,path,limit=2000000):
    if path.is_file() and path.resolve().is_relative_to(root) and path.stat().st_size<=limit:
        return path.read_text(encoding='utf8',errors='replace')
    return ''


def load(q):
    q.topics={}
    q.units=[]
    q.plan_checks=[]
    q.plan_source='shots'
    q.settings=options(q.INTENT)
    package=q.PKG or getattr(q,'analysis',None)
    if package:
        package=Path(package)
        analysis_root=q.PROJECT if q.PKG else package
        for name in ('content','cast','rhythm','sound','packaging','remake','moments'):
            text=read_text(analysis_root,package/'video'/(name+'.md'))
            if text:q.topics[name]=text
        # Production-plan ranges have higher precision than the Markdown table.
        try:
            raw=json.loads(read_text(analysis_root,package/'breakdown.json',64000000) or '{}')
            plan=raw.get('production_plan') or {}
            if (raw.get('source') or {}).get('sha256') not in (None,'',q.HASH):raise ValueError()
            rows=plan.get('units',[])
            q.plan_checks=[dict(level=str(x.get('level','')),msg=str(x['msg'])[:1500],unit=str(x.get('unit','')))
                           for x in plan.get('checks') or [] if isinstance(x,dict) and x.get('msg')][:2000]
            seen=set()
            for row in rows:
                key=row['id']
                if not re.fullmatch(r'G\d+',key) or key in seen: raise ValueError()
                a,b=float(row['start']),float(row['end'])
                if not 0<=a<b<=q.SHEET['duration']+.05: raise ValueError()
                shots=[s['id'] for s in q.SHOTS if a<s['end'] and b>s['start']]
                refs=[str(x.get('what') or x.get('tag') or '')[:250] for x in row.get('refs',[]) if isinstance(x,dict)]
                q.units.append(dict(id=key,start=a,end=b,shots=shots,calls=max(1,int(row.get('calls') or 1)),
                    checks=[x['msg'] for x in q.plan_checks if x['unit']==key],model=row.get('model',''),refs=refs,draft=str(row.get('draft') or '')[:24000]))
                seen.add(key)
            if q.units:q.plan_source='production_plan'
        except (ValueError,KeyError,TypeError,AttributeError,OverflowError):
            q.units=[]
        if not q.units:
            seen=set()
            for key,numbers in re.findall(r'^\|\s*(G\d+)\s*\|([^|]+)\|',q.topics.get('remake',''),re.M):
                ids=[int(n) for n in re.findall(r'#(\d+)',numbers)]
                if not ids or key in seen or not 1<=min(ids)<=max(ids)<=len(q.SHOTS):continue
                start,end=min(ids),max(ids)
                q.units.append(dict(id=key,shots=list(range(start,end+1)),start=q.SHOTS[start-1]['start'],
                                    end=q.SHOTS[end-1]['end'],calls=1))
                seen.add(key)
            if q.units:q.plan_source='video/remake.md'
    if not q.units:
        q.units=[dict(id=f"S{s['id']}",shots=[s['id']],start=s['start'],end=s['end'],calls=1) for s in q.SHOTS]
    q.units.sort(key=lambda u:u['start'])


def intersections(q,c):
    """Compare on frame boundaries, then anchor rewrites on exact REA seconds."""
    a,b=q.frames(c['start']),q.frames(c['end'])
    for u in q.units:
        if q.frames(u['start'])<b and a<q.frames(u['end']):
            yield u,max(c['start'],u['start']),min(c['end'],u['end'])


def changes(q,c):
    # Preserve uncovered portions in the handoff even if some shots are local only.
    rows=[]
    cursor=c['start']
    for _,a,b in intersections(q,c):
        if q.frames(cursor)<q.frames(a):rows.append((cursor,a))
        if a<b:rows.append((a,b))
        cursor=max(cursor,b)
    if q.frames(cursor)<q.frames(c['end']):rows.append((cursor,c['end']))
    return rows or [(c['start'],c['end'])]


def active_swaps(p):
    """Draft rows stay in edit.json. Only explicit pairs are production instructions."""
    return [row for row in p['swaps'] if row['from'].strip() and row['to'].strip()]


def preview(q,p,lang):
    tr=lambda key:runtime.translate(key,lang)
    settings=p.get('production',q.settings)
    model=MODELS.get(settings['model'],{})
    limits=model.get('limits',{})
    strategy=settings['strategy']
    refs=limits.get('refs',{})
    max_images=settings['max_images'] or refs.get('image',0)
    max_ref=settings['max_ref_video_s'] or limits.get('ref_video_s',{}).get('max',0)
    duration_limit=limits.get('duration_s',{}).get('max',0)
    use_video=strategy in ('edit','remix') or (strategy=='auto' and settings['video_ref'] in ('source','depth','edge'))
    warnings=[]
    errors=[]
    if not model:warnings.append('model_unknown')
    if settings!=q.settings and q.plan_source!='shots':warnings.append('replan')
    if q.plan_source=='shots':warnings.append('provisional')
    if strategy=='edit' and settings['video_ref']=='none':errors.append('edit_requires_video')
    primitive={'frames':'video.i2v_first_last','edit':'video.edit_v2v','text':'video.t2v','keyframes':'video.multi_reference'}.get(strategy)
    if primitive and model and primitive not in model.get('primitives',[]):warnings.append('check_strategy')
    drawings={u['id']:[] for u in q.units}
    for s in p.get('sketches',[]):
        if not sketches.live(s):continue
        matches=list(intersections(q,sketches.span(q,s)))
        if not matches:warnings.append('outside_plan')
        for u,a,b in matches:drawings[u['id']].append((a,b,s))
    rows={u['id']:[] for u in q.units}
    for c in p['cuts']:
        matches=list(intersections(q,c))
        for u,a,b in matches:rows[u['id']].append((a,b,c))
        if sum(q.frames(b)-q.frames(a) for _,a,b in matches)<q.frames(c['end'])-q.frames(c['start']):
            warnings.append('outside_plan')
    pairs_to_apply=active_swaps(p)
    swaps=[x['from']+' → '+x['to'] for x in pairs_to_apply]
    rules=[tr(k)+' '+tr(v['mode'])+' '+v['text'] for k,v in p['rules'].items() if v['mode']!='유지']
    recipe=p.get('recipe',{})
    keep=', '.join(tr(k) for k,v in p['rules'].items() if v['mode']=='유지')
    sections=recipe.get('sections',{}) if recipe else {}
    base='\n'.join(filter(None,[tr('유지 항목')+' · '+keep if keep else '',*swaps,*rules,p['memo'],
                                *(v for k,v in sections.items() if k in ('visual','structure'))]))
    jobs=[]
    for u in q.units:
        edits=rows[u['id']]
        images=[x['ref'] for x in pairs_to_apply if x['ref']]
        pictures=[]
        motion=[v for k,v in sections.items() if k in ('audio','copy','motion') and v]
        pairs=[]
        flags=[]
        guides=[]
        for a,b,s in drawings[u['id']]:
            guides.append(dict(id=s['id'],start=a,end=b,frame=s['at'],file=sketches.folder(s)+'/directions.json'))
            pictures.append(f"{a:g}–{b:g}s · "+sketches.summary(q,s,a,b))
            images.append(s['composite'])
        for a,b,c in edits:
            period=f'{a:g}–{b:g}s'
            for key in ('castRef','ref','endRef'):
                if c.get(key):images.append(c[key])
            if c.get('ref') or c.get('endRef'):
                pairs.append(dict(start=a,end=b,first=c['ref'],last=c.get('endRef',''),approved=c['approved']))
                if not c['approved']:flags.append('review_keyframes')
            for k in ('picture','cast','prop','action','voice','sound','prompt'):
                if c.get(k):
                    line=f"{period} · {k} · {c[k]}"
                    if k in ('picture','cast','prop','action'):pictures.append(line)
                    else:motion.append(line)
        for x in q.INTENT.get('adapt') or []:
            t=x.get('at')
            if t is None or u['start']<=t<u['end'] and not any(a<=t<b and c['action'] for a,b,c in edits):
                motion.append(str(x.get('now','')))
        seconds=round(u['end']-u['start'],6)
        if max_images and len(set(images))>max_images:flags.append('image_limit')
        if use_video and max_ref and seconds>max_ref*u['calls']:flags.append('reference_duration')
        if duration_limit and seconds>duration_limit*u['calls']:flags.append('duration_limit')
        if strategy=='frames' and not any(x['first'] and x['last'] for x in pairs):flags.append('missing_pair')
        if strategy=='keyframes' and not pairs:flags.append('missing_keyframe')
        shots=[q.SHOTS[i-1] for i in u['shots']]
        if any(s.get('detail',{}).get('flags') for s in shots):flags.append('review_shot')
        guide='\n'.join(f"#{s['id']} {s['seen'] or s['title']} · {s['camera']}" for s in shots)
        scene=f"{u['id']} · {u['start']:g}–{u['end']:g}s · {q.size[0]}×{q.size[1]}"
        still='\n'.join(filter(None,[scene,base,guide,*pictures]))
        # The submitted reference is the baseline, overrides describe the requested scene.
        image='Create one keyframe. Apply the changes below over the reference.\n'+still
        video='\n'.join([still,f"Duration {seconds:g}s. Preserve continuity. Apply timed changes over the reference.",*motion])
        jobs.append(dict(id=u['id'],shots=u['shots'],start=u['start'],end=u['end'],changed=bool(edits or guides),sketches=guides,
            calls=0 if settings['mode']=='shoot' else u['calls'],references=list(dict.fromkeys(images)),
            keyframes=pairs,image=image,video=video,warnings=list(dict.fromkeys(flags))))
    return dict(source=q.plan_source,settings=settings,checks=q.plan_checks,errors=errors,warnings=list(dict.fromkeys(warnings)),
                _drawings=p.get("sketches",[]),jobs=jobs,calls=sum(x['calls'] for x in jobs),dry_run=True)


def export(q,report,root=None):
    """Self-contained local prompts. Never embed executable user content."""
    root=root or q.DATA/'prompts'/datetime.now().strftime('%Y%m%d-%H%M%S-%f')
    folder=root/'gemini'
    folder.mkdir(parents=True,exist_ok=False)
    def dump(path,value):
        path.write_text(json.dumps(value,ensure_ascii=False,indent=2),encoding='utf8')
    report=report.copy()
    for drawing in report.pop('_drawings',[]):
        units=[j['id'] for j in report['jobs'] if any(g['id']==drawing['id'] for g in j['sketches'])]
        if units or root.parent.name=='exports':sketches.export(q,drawing,root,units)
    dump(root/'plan.json',report)
    dump(root/'prompts.draft.json',
         {x['id']:x['video'] for x in report['jobs'] if x['changed'] and x['id'].startswith('G')})
    cards=[]
    for x in report['jobs']:
        content=[f'<a href="../{escape(g["file"])}"><img alt="Sketch" width="220" src="../{escape(g["file"].replace("directions.json","composite.png"))}"></a>' for g in x['sketches']]
        for tool,key in [('Nano Banana','image'),('Gemini / Flow','video')]:
            content.append(f'<h3>{tool}</h3><textarea readonly>{escape(x[key])}</textarea><button>Copy</button>')
        labels=' · '.join(escape(str(q.asset(k,'ref'))) for k in x['references'])
        bounds=''.join('<p>'+str(pair['start'])+'–'+str(pair['end'])+'s · '+escape(' → '.join(str(q.asset(pair[k],'ref')) if pair[k] else '—' for k in ('first','last')))+'</p>' for pair in x['keyframes'])
        cards.append(f'<section><h2>{escape(x["id"])} · {x["start"]:g}–{x["end"]:g}s</h2><small>{labels}{bounds}</small>{"".join(content)}</section>')
    html="""<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Gemini / Nano Banana</title><style>body{font:16px system-ui;background:#16191e;color:white;margin:3vw auto;max-width:900px;padding:16px}
section{background:#222830;padding:24px;margin-bottom:22px;border-radius:14px;overflow-wrap:anywhere}h2,small{color:#76ebcd}
textarea{width:100%;height:10em;background:#131619;color:#fff;font:14px/1.5 system-ui}button{background:#76ebcd;border:none;border-radius:6px;padding:9px 20px;cursor:pointer}</style>
<h1>Gemini / Nano Banana</h1>""" + ''.join(cards) + """<script>for(const b of document.querySelectorAll('button'))b.onclick=async()=>{
const t=b.previousElementSibling;t.select();try{await navigator.clipboard.writeText(t.value)}catch{document.execCommand('copy')}}</script>"""
    (folder/'index.html').write_text(html,encoding='utf8')
    dump(folder/'prompts.json',report['jobs'])
    return str(folder/'index.html')


def capsule_paths(q):
    """Only the installed runtime can run. Project content is never executable."""
    import os
    if not q.PKG:return None
    home=Path.home()/'.codex/skills/capsule-cinema'
    interpreter=home/('.venv/Scripts/python.exe' if os.name=='nt' else '.venv/bin/python')
    script=home/'scripts/remake_reference.py'
    jobs=q.PKG/'remake/jobs.json'
    if not all(f.is_file() for f in (interpreter,script,jobs)):return None
    if not jobs.resolve().is_relative_to(q.PROJECT):return None
    return home,interpreter,script,jobs


def capsule_check(q):
    """Preview an existing jobs file only. No path or command comes from the request."""
    import subprocess
    paths=capsule_paths(q)
    if not paths:raise ValueError('Capsule Cinema · jobs.json')
    home,interpreter,script,jobs=paths
    proc=runtime.process([str(interpreter),'-B','-E','-s',str(script),'run',str(jobs),'--dry-run'],
                          cwd=home,timeout=60,stdin=subprocess.DEVNULL,capture_output=True)
    return dict(ok=proc.returncode==0,text=proc.stdout.decode('utf8','replace')[:80000] if not proc.returncode else
                proc.stderr.decode('utf8','replace')[-1200:])
