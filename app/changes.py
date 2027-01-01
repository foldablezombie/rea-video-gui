"""Compact semantic diffs against a saved version. No project state is written on read."""
import json
import sketches
import planning
import runtime
import handoff

STAGES={'setup':'전체 설정','sketch':'스케치','keyframes':'키프레임','direction':'연출','media':'미디어','review':'검수'}
FIELDS={'cast':['cast','castRef'],'action':['action','source','why','prompt'],'prop':['prop'],'voice':['voice'],
        'sound':['sound'],'key':['picture','ref','endRef'],'video':['clip','offset'],'audio':['music','offset','gain']}
ASSETS={'ref','endRef','castRef','clip','music'}


def affected_units(rows):
    # Moved ranges and deletions also affect the previous unit.
    ids={u for row in rows for side in ('before','after')
         for u in row.get(side,{}).get('units',[]) if isinstance(u,str)}
    return sorted(ids,key=lambda u:(u[:1],int(u[1:]) if u[1:].isdecimal() and len(u)<12 else 0,u))


def read_manifest(path):
    if not path.is_file():return {}
    data=json.loads(path.read_text(encoding='utf8'))
    for key,item in data.get('stages',{}).items():
        if key not in STAGES or 'units' in item:continue
        # Older 0.3.0 exports did not summarize units. Keep them read-only.
        stage=path.parent/'changes'/(key+'.json')
        if stage.is_file() and not stage.is_symlink():
            item['units']=affected_units(json.loads(stage.read_text(encoding='utf8'))['changes'])
    return data


def entries(q,p):
    for k in ('base','memo'):
        if p.get(k):yield 'setup',k,{k:p[k]}
    for k,v in p.get('production',q.settings).items():yield 'setup','production/'+k,{k:v}
    for k,v in p['rules'].items():yield 'setup','rules/'+k,v
    for i,x in enumerate(planning.active_swaps(p)):yield 'setup','swaps/'+str(i),x
    if p.get('recipe'):
        yield 'setup','recipe/name',{'name':p['recipe']['name']}
        for k,v in p['recipe']['sections'].items():yield 'setup','recipe/'+k,{k:v}
    for s in p.get('sketches',[]):
        key='sketch/'+s['id']
        info=dict(a=s['a'],b=s['b'],frame=s['at'],canvas=[s['width'],s['height']],note=s['note'],file=sketches.folder(s)+'/directions.json')
        info.update(reference=sketches.reference(q,s),keep=s.get('keep',[]))
        counts={}
        for i,l in enumerate(sketches.live(s)):
            kind=l['kind']
            counts[kind]=counts.get(kind,0)+1
            name=kind+('' if counts[kind]==1 else '-'+str(counts[kind]))+'.png'
            info['layer/'+l.get('id',str(i))]=dict(kind=kind,meaning=sketches.meaning(l),target=l['name'],order=i,opacity=l['opacity'],
                **(sketches.scope(q,s,l) if 'a' in l else {}),**({'ref':l['ref']} if l.get('ref') else {}),
                **({'replacement':l.get('replacement','').strip()} if kind=='replace' else {}),
                instruction=l.get('instruction',''),group=l.get('group',''),
                png=sketches.folder(s)+'/'+name,asset=l['png'],commands=[sketches.timed_command(c) for c in l['commands']])
        yield 'sketch',key,info
    # Request text and decisions have independent identities. Pixel buffers stay in the asset store.
    for t in p.get('review',{}).get('tasks',[]):
        yield 'direction','request/'+t['id'],{k:t[k] for k in ('a','b','title','text','layers')}
    for e in p.get('review',{}).get('log',[]):
        yield 'review','decision/'+e['id'],{k:e[k] for k in ('a','b','title','kind','task','candidate','reason','at')}
    timeline=p.get('timeline',{})
    for lane in timeline.get('off',[]):
        yield 'media' if lane in ('video','audio') else 'keyframes' if lane=='key' else 'direction','off/'+lane,dict(disabled=True)
    if not timeline:
        # Support pre-multitrack saves without inventing clip IDs.
        for c in p.get('cuts',[]):
            for lane,keys in FIELDS.items():
                values={k:c[k] for k in keys if c.get(k) and not (k=='gain' and c[k]==100)}
                if values:
                    yield ('keyframes' if lane=='key' else 'media' if lane in ('audio','video') else 'direction'),lane+'/'+str(c['start']),dict(a=q.frames(c['start']),b=q.frames(c['end']),**values)
        return
    covered={'video':[],'audio':[]}
    for x in timeline['items']:
        lane=x['l']
        if lane in covered:
            covered[lane].append((x['a'],x['b']))
            if x['a']==x['offset'] and not (x.get('clip') or x.get('music')) and x.get('gain',100)==100:continue
        stage='media' if lane in covered else 'keyframes' if lane=='key' else 'direction'
        key=lane+'/'+x['id']
        yield stage,key,dict(a=x['a'],b=x['b'],**{k:x[k] for k in FIELDS[lane] if k in x})
        if lane=='key':
            yield 'review',key,dict(a=x['a'],b=x['b'],approved=x['approved'],status=x['status'])
    for lane,spans in covered.items():
        end=0
        for a,b in sorted(spans)+[(q.N,q.N)]:
            if a>end:yield 'media',lane+'/gap/'+str(end),dict(a=end,b=a,gap=True)
            end=b


def compare(q,old,new):
    def index(p):return {(stage,key):v for stage,key,v in entries(q,p)}
    before,after=index(old),index(new)
    output={}
    for stage,key in sorted(before.keys()|after.keys()):
        x,y=before.get((stage,key),{}),after.get((stage,key),{})
        if x==y:continue
        record=dict(id=key,op='add' if not x else 'delete' if not y else 'update')
        for label,value,other in [('before',x,y),('after',y,x)]:
            if not value:continue
            diff={k:v for k,v in value.items() if k in ('a','b','file','frame','canvas') or other.get(k)!=v}
            if 'a' in value:
                c=dict(start=q.sec(value['a']),end=q.sec(value['b']))
                diff.update(c,units=[u['id'] for u,_,_ in planning.intersections(q,c)])
            if label=='after':
                for field in ASSETS & diff.keys():
                    if diff[field]:
                        diff[field+'_path']=str(q.asset(diff[field],field if field in ('clip','music') else 'ref'))
            record[label]=diff
        output.setdefault(stage,[]).append(record)
    return output


def write(q,p,version,previous,folder,lang):
    old=json.loads((folder.parent/previous/'edit.json').read_text(encoding='utf8')) if previous else q.INITIAL
    diffs=compare(q,old,p)
    dest=folder/'changes'
    dest.mkdir()
    common=dict(schema='rea.changes/1',source=q.HASH,version=version,baseline=previous or 'initial',
                fps=float(q.FPS),policy=handoff.policy(),environment=handoff.environment(q),references=handoff.references(q,version,saving=True),
                instructions='Apply only the listed changes. Paths in before and after are relative to their own exports. Frame ends are exclusive.')
    manifest={**common,'stages':{}}
    for stage,rows in diffs.items():
        payload=dict(common,stage=stage,changes=rows,reading=handoff.reading('stage'))
        if stage=='sketch':
            payload.update(drawingGuide=handoff.DRAWING_GUIDE,analysisContext=handoff.analysis_context(q,handoff.ranges(rows)))
        (dest/(stage+'.json')).write_text(json.dumps(payload,ensure_ascii=False,indent=2),encoding='utf8')
        manifest['stages'][stage]=dict(file='changes/'+stage+'.json',count=len(rows),units=affected_units(rows))
    (folder/'changes.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
    lines=['# '+runtime.translate('변경 내역',lang),'',common['baseline']+' → '+version,'']
    for stage,entry in manifest['stages'].items():
        lines.append(f"- [{runtime.translate(STAGES[stage],lang)}]({entry['file']}) · {entry['count']}")
    if not diffs:lines.append(runtime.translate('변경 없음',lang))
    (folder/'CHANGES.md').write_text('\n'.join(lines)+'\n',encoding='utf8')
    return manifest
