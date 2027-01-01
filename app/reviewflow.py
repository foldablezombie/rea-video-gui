"""Request groups and reversible, frame-scoped video and keyframe reviews."""
from datetime import datetime, timezone
from fractions import Fraction
import hashlib
import json
import re
from uuid import uuid4

from PIL import Image, ImageChops
import sketches

INVALID='파일이나 입력값을 확인하세요.'
STALE='기준 영상이나 요청이 변경되었습니다.'
LIMIT=200

def require(ok, message=INVALID):
    if not ok:
        raise ValueError(message)

def bounds(q,x):
    require(isinstance(x,dict) and type(x.get('a')) is type(x.get('b')) is int
            and 0<=x['a']<x['b']<=q.N)
    return x['a'],x['b']

def span(q,a,b):
    bounds(q,dict(a=a,b=b))
    return dict(a=a,b=b,start=q.sec(a),end=q.sec(b),
                units=[u['id'] for u in q.units if q.frames(u['start'])<b and q.frames(u['end'])>a])

def overlap(x,a,b):
    return x['a']<b and x['b']>a

def layers(p):
    return {'sketch/'+s['id']+'/layer/'+l.get('id',str(i)):(s,l)
            for s in p.get('sketches',[]) for i,l in enumerate(sketches.live(s))}

def identifier(k):
    return isinstance(k,str) and re.fullmatch(r'[a-zA-Z0-9_-]{1,64}',k)

def string(value,n,optional=False):
    require(isinstance(value,str) and len(value)<=n and (optional or value.strip()))
    return value.strip()

def task_fields(q,t):
    a,b=bounds(q,t)
    ids=t.get('layers',[])
    require(isinstance(ids,list) and len(ids)<=128 and
            all(isinstance(x,str) and re.fullmatch(r'sketch/[\w-]{1,64}/layer/[\w-]{1,64}',x) for x in ids)
            and len(ids)==len(set(ids)))
    return dict(title=string(t.get('title'),150),text=string(t.get('text'),4000),a=a,b=b,layers=ids)

def validate(q,p):
    if 'review' not in p:return
    r=p['review']
    require(isinstance(r,dict) and r.get('schema')=='rea.review/1')
    tasks,log=r.get('tasks'),r.get('log')
    require(isinstance(tasks,list) and len(tasks)<=LIMIT and isinstance(log,list) and len(log)<=1000)
    used=set()
    for task in tasks:
        task_fields(q,task)
        require(identifier(task.get('id')) and task['id'] not in used)
        used.add(task['id'])
        if task.get('retry'):
            link=task['retry']
            require(identifier(link['task']) and identifier(link['candidate']))
            string(link['reason'],1000)
            for row in link.get('protection',[]):
                bounds(q,row)
                require(q.asset(row['key'],'ref'))
        candidates=task.get('candidates')
        require(isinstance(candidates,list) and len(candidates)<=100)
        for c in candidates:
            a,b=bounds(q,c)
            require(identifier(c.get('id')) and c['id'] not in used and c.get('lane') in ('video','key','audio'))
            used.add(c['id'])
            string(c.get('name'),300)
            require(isinstance(c.get('binding'),str) and re.fullmatch('[a-f0-9]{64}',c['binding']))
            require(q.asset(c.get('key'),{'video':'clip','audio':'music','key':'ref'}[c['lane']]))
            for f,pair in c.get('anchors',{}).items():
                require(str(int(f))==f and a<=int(f)<b and set(pair)=={'edit','protect'})
                for k in pair.values():require(q.asset(k,'ref'))
    for e in log:
        a,b=bounds(q,e)
        string(e.get('title'),150)
        string(e.get('at'),80)
        require(e.get('candidate') in used and e.get('base') in q.BASES)
        require(identifier(e.get('id')) and e['id'] not in used and e.get('task') in used
                and e.get('kind') in ('approve','reject','restore') and e.get('lane') in ('key','video','audio'))
        used.add(e['id'])
        string(e.get('reason'),1000,True)
        require(isinstance(e.get('edges',[]),list))
        for x in e.get('edges',[]):
            bounds(q,x)
            require(isinstance(x.get('id'),str) and x.get('l')==e['lane'] and overlap(x,a,b))
        for k in ['before','after']:
            require(isinstance(e.get(k),list))
            for item in e[k]:
                lo,hi=bounds(q,item)
                require(item.get('l')==e['lane'] and a<=lo<hi<=b)

def import_plan(q,p,plan):
    """Accept only inert editing instructions, never files, approvals or commands."""
    require(isinstance(plan,dict) and plan.get('schema')=='rea.plan/1' and
            isinstance(plan.get('requests'),list) and 0<len(plan['requests'])<=LIMIT)
    require(plan.get('source',q.HASH)==q.HASH,STALE)
    if 'fps' in plan:require(abs(float(q.FPS)-float(plan['fps']))<.001,STALE)
    known=layers(p)
    tasks=[]
    for x in plan['requests']:
        require(isinstance(x,dict))
        require(not (('a' in x or 'b' in x) and ('start' in x or 'end' in x)))
        if 'a' not in x and 'b' not in x:
            require(all(type(x.get(k)) in (int,float) for k in ('start','end')) and
                    0<=x['start']<x['end']<=max(q.sec(q.N),q.SHEET['duration'])+.0001)
            x=dict(x,a=q.frames(x['start']),b=q.frames(x['end']))
        t=task_fields(q,x)
        check_links(known,t)
        tasks.append(dict(t,id=uuid4().hex,candidates=[]))
    return tasks

def check_links(known,t):
    for i in t['layers']:
        require(i in known,STALE)
        s,l=known[i]
        require(overlap(l if 'a' in l else s,t['a'],t['b']),STALE)

def slice_lane(p,lane,a,b):
    out=[]
    for item in p['timeline']['items']:
        if item['l']!=lane or not overlap(item,a,b):continue
        x=dict(item,a=max(item['a'],a),b=min(item['b'],b))
        if 'offset' in x:x['offset']+=x['a']-item['a']
        x.pop('id',None)
        out.append(x)
    return sorted(out,key=lambda x:x['a'])

def sources(q,p,a,b):
    """Resolve the actual V1 inputs, including prior approvals and trimmed clips."""
    bounds(q,dict(a=a,b=b))
    if 'timeline' not in p:
        track=[dict(a=a,b=b,offset=a)]
    else:
        track=[] if 'video' in p['timeline']['off'] else slice_lane(p,'video',a,b)
    out=[]
    cursor=a
    for x in track:
        if cursor<x['a']:out.append(dict(a=cursor,b=x['a'],key='',name='Black',offset=0))
        k=x.get('clip') or p['base']
        path=q.FILES[k] if k in q.BASES else q.asset(k,'clip')
        require(path and path.is_file(),STALE)
        if out and out[-1]['key']==k and out[-1]['offset']+x['a']-out[-1]['a']==x['offset']:
            out[-1]['b']=x['b']
        else:
            out.append(dict(a=x['a'],b=x['b'],key=k,name=q.BASES.get(k) or x.get('name') or path.name,
                            offset=x['offset'],path=str(path)))
        cursor=x['b']
    if cursor<b:out.append(dict(a=cursor,b=b,key='',name='Black',offset=0))
    return out

def fingerprint(data):
    return hashlib.sha256(json.dumps(data,sort_keys=True,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()

def binding(q,p,t,lane='video'):
    fields=task_fields(q,t)
    known=layers(p)
    check_links(known,fields)
    a,b=bounds(q,t)
    refs=sources(q,p,a,b)
    anchors=[]
    for k in fields['layers']:
        s,l=known[k]
        anchors.append([s['at'],s['a'],s['b'],s.get('reference'),s.get('keep'),l,
                        [v for v in sketches.live(s) if v['kind']=='protect']])
    if t.get('retry'):
        anchors.append(t['retry'])
    if lane=='audio':
        return fingerprint([q.HASH,fields,p['base'],slice_lane(p,'audio',a,b)])
    return fingerprint([q.HASH,fields,refs,anchors,slice_lane(p,'key',a,b) if lane=='key' else None])

def prepare(q,p,chosen,scope,task=None):
    """Layer anchors can lie outside a narrowed request. Never extend the edit interval to include them."""
    a,b=bounds(q,scope)
    if task:
        a,b=max(a,task['a']),min(b,task['b'])
    window=span(q,a,b)
    if not task and chosen:
        a=max(a,min(r['after']['a'] for r in chosen))
        b=min(b,max(r['after']['b'] for r in chosen))
        window=span(q,a,b)
    refs=sources(q,p,a,b)
    for r in chosen:
        x=r['after']
        x.update(span(q,max(a,x['a']),min(b,x['b'])))
        x['anchorOnly']=not x['a']<=x['frame']<x['b']
        if task:
            # The named direction supersedes old layer prose, even in the JSON.
            if task.get('retry') and r['id']+'/'+r['part'] not in task['retry']['items']:
                continue
            x['layer']['instruction']=task['text']
            x['layer'].pop('replacement',None)
    meta=dict(scope=window,current=refs)
    if task:
        if task.get('retry'):
            r=task['retry']
            meta['protection']=[dict(x,path=str(q.asset(x['key'],'ref'))) for x in r.get('protection',[])]
            meta['retry']=dict(task=r['task'],candidate=r['candidate'],reason=r['reason'],items=r['items'])
        meta['request']=dict(id=task['id'],title=task['title'],text=task['text'],
                             binding=binding(q,p,task),**window)
    return meta

def warnings(data):
    issues=[]
    rows=data['changes']
    for i,row in enumerate(rows):
        x=row['after']
        ref=x['reference']
        if any((ref['key']!=part['key'] or ref.get('offset',0)!=part['offset']-part['a'])
               and overlap(part,x['a'],x['b']) for part in data['current']):
            issues.append(dict(code='basis',index=i))
        if x.get('anchorOnly'):issues.append(dict(code='anchor',index=i))
    return issues

def audit(q,p,ids):
    """Exact duplicate text and binary alpha-mask IoU, only on comparable frames."""
    known=layers(p)
    require(isinstance(ids,list) and len(ids)<=128 and all(k in known for k in ids))
    out=[]
    def normalized(t):return ' '.join(t.casefold().split())
    def mask(l):
        with Image.open(q.asset(l['png'],'ref')) as im:
            return im.convert('RGBA').getchannel('A').point(lambda x:255 if x>5 else 0)
    # Group by independently comparable sketch coordinates. Bound full-size image work.
    pairs=0
    for i,k in enumerate(ids):
        s,l=known[k]
        t=normalized(l.get('instruction',''))
        left=None
        for j in range(i):
            r,v=known[ids[j]]
            if not overlap(l if 'a' in l else s,v.get('a',r['a']),v.get('b',r['b'])):continue
            same=bool(t and t==normalized(v.get('instruction','')))
            ratio=0
            if (sketches.meaning(l) not in ('pointer','shape') and sketches.meaning(v) not in ('pointer','shape')
                    and s['at']==r['at'] and s.get('reference')==r.get('reference')):
                if pairs<120:
                    pairs+=1
                    if left is None:left=mask(l)
                    right=mask(v)
                    if left.size==right.size:
                        shared=ImageChops.darker(left,right).histogram()[255]
                        if shared:ratio=shared/ImageChops.lighter(left,right).histogram()[255]
                elif pairs==120:
                    out.append(dict(code='limit'));pairs+=1
            if same or ratio>=.8:
                out.append(dict(code='similar',i=j,j=i,same=same,iou=round(ratio*100,1)))
            if len(out)>64:return out+[dict(code='limit')]
    return out

def candidate(q,p,t,d,probe,*,verified_path=None):
    k=d.get('key')
    lane=d.get('lane')
    require(lane in ('video','key','audio') and len(t['candidates'])<100)
    a,b=bounds(q,t)
    path=verified_path or q.asset(k,{'video':'clip','audio':'music','key':'ref'}[lane])
    require(path)
    if lane=='audio':
        streams=probe(path)
        require('audio' in streams and 'video' not in streams and
                abs(float(streams['audio'].get('duration',0))-q.sec(b-a))<=.5/float(q.FPS),'음원 길이를 확인하세요.')
    elif lane=='video':
        v=probe(path)['video']
        require((v['width'],v['height'])==tuple(q.size) and int(v.get('nb_frames',-1))==b-a and
                abs(float(Fraction(v['avg_frame_rate']))-float(q.FPS))<.001,
                '해상도, 프레임 수, FPS를 확인하세요.')
    else:
        a=d.get('frame')
        require(type(a)==int and t['a']<=a<t['b'])
        b=a+1
        with Image.open(path) as im:require(im.size==tuple(q.size),'해상도, 프레임 수, FPS를 확인하세요.')
    signature=binding(q,p,t,lane)
    require(not any(c['key']==k and c['a']==a and c['binding']==signature for c in t['candidates']),'이미 등록한 결과입니다.')
    c=dict(id=uuid4().hex,a=a,b=b,lane=lane,key=k,name=string(d.get('name'),300),
           binding=signature,version=q.latest())
    if t.get('retry'):c['previousCandidate']=t['retry']['candidate']
    t['candidates'].append(c)
    return c

def splice(p,lane,a,b,replace):
    track=p['timeline']
    require(lane not in track['locks'] and lane not in track['off'],'트랙 잠금과 표시 상태를 확인하세요.')
    out=[]
    for x in track['items']:
        if x['l']!=lane or not overlap(x,a,b):
            out.append(x)
            continue
        if x['a']<a:out.append(dict(x,b=a))
        if b<x['b']:
            tail=dict(x,id=uuid4().hex,a=b)
            if 'offset' in x:tail['offset']+=b-x['a']
            out.append(tail)
    track['items']=out+[dict(x,id=uuid4().hex) for x in replace]

def restore_edges(p,lane,a,b,previous):
    """Rejoin only untouched edge fragments of clips split by this approval."""
    track=p['timeline']
    for old in previous:
        lo,hi=old['a'],old['b']
        if old['l']!=lane or not overlap(old,a,b):continue
        pieces=[x for x in track['items'] if x['l']==lane and overlap(x,lo,hi)]
        pieces.sort(key=lambda x:x['a'])
        pos=lo
        for x in pieces:
            if x['a']!=pos or x['b']>hi:break
            want=dict(old,a=pos,b=x['b'],id=x['id'])
            if 'offset' in want:want['offset']+=pos-lo
            if x!=want:break
            pos=x['b']
        if pos!=hi:continue
        rest=[x for x in track['items'] if x not in pieces]
        if any(x['id']==old['id'] for x in rest):continue
        track['items']=rest+[dict(old)]

def find(rows,key):
    value=next((r for r in rows if r['id']==key),None)
    require(value is not None,STALE)
    return value

def decide(q,p,d,*,composite=None):
    log=p['review']['log']
    t=find(p['review']['tasks'],d['task'])
    kind=d['op']
    require(kind in ('approve','reject','restore'))
    reason=string(d.get('reason',''),1000,True)
    if kind=='restore':
        e=find(log,d['event'])
        require(e['task']==t['id'] and e['kind']!='reject' and e['base']==p['base'],STALE)
        a,b=bounds(q,e)
        lane=e['lane']
        prior=slice_lane(p,lane,a,b)
        require(prior==e['after'],STALE)
        after=e['before']
        cid=e['candidate']
    else:
        c=find(t['candidates'],d['candidate'])
        a,b=bounds(q,c)
        lane=c['lane']
        prior=slice_lane(p,lane,a,b)
        cid=c['id']
        if kind=='reject':
            after=prior
        else:
            require(t['a']<=a<b<=t['b'] and c['binding']==binding(q,p,t,lane),STALE)
            if composite:
                require(lane in ('video','key') and a<=composite['a']<composite['b']<=b)
                a,b=composite['a'],composite['b']
                prior=slice_lane(p,lane,a,b)
                after=[dict(l='video',a=a,b=b,clip=composite['key'],offset=0,name=c['name'])] if lane=='video' else [
                    dict(l='key',a=a,b=b,ref=composite['key'],approved=True,status='키프레임 확인')]
            elif lane=='audio':
                require((a,b)==(t['a'],t['b']))
                after=[dict(l='audio',a=a,b=b,music=c['key'],offset=0,name=c['name'],gain=100)]
            elif lane=='video':
                require((a,b)==(t['a'],t['b']))
                import finishing
                require(not finishing.guarded(p,t,c),'마스크를 확인하세요.')
                after=[dict(l='video',a=a,b=b,clip=c['key'],offset=0,name=c['name'])]
            else:
                import finishing
                require(not finishing.guarded(p,t,c),'마스크를 확인하세요.')
                require(b==a+1)
                after=[dict(prior[0] if prior else {},l='key',a=a,b=b,ref=c['key'],approved=True,status='키프레임 확인')]
    edges=[]
    if kind!='reject':
        edges=[x for x in p['timeline']['items'] if x['l']==lane and overlap(x,a,b)]
        splice(p,lane,a,b,after)
        if kind=='restore':restore_edges(p,lane,a,b,e.get('edges',[]))
    event=dict(id=uuid4().hex,task=t['id'],title=t['title'],candidate=cid,kind=kind,base=p['base'],
               lane=lane,a=a,b=b,at=datetime.now(timezone.utc).isoformat(timespec='seconds'),
               reason=reason,version=q.latest(),before=prior,after=after,edges=edges)
    if composite:event['masked']=True
    if kind=='restore':event['undo']=e['id']
    log.append(event)
    return event

def dispatch(q,d,probe):
    """Check one proposed operation. Only the normal versioned project save commits it."""
    p=d['state']
    q.validate(p)
    op=d['op']
    if op=='plan':return dict(tasks=import_plan(q,p,d['plan']))
    if op=='audit':return dict(warnings=audit(q,p,d['layers']))
    require(q.latest()==d['version'],STALE)
    t=find(p['review']['tasks'],d['task'])
    if op=='candidate':
        result=candidate(q,p,t,d,probe)
    else:
        result=decide(q,p,d)
    q.validate(p)
    return dict(review=p['review'],timeline=p['timeline'],result=result)
