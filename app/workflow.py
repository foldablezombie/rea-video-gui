"""Local PC handoffs. Only explicit review actions can change editor state."""
import json
from PIL import Image
import struct
import re
import shutil
from pathlib import Path
from uuid import uuid4
import planning
import preferences
import projects
import reviewflow as rv
import runtime
import selection
import deliveries
import editions
import handoff
import analysis_store as store

OUTPUT = {'analysis':'package/VIDEO.md', 'plan':'plan.json', 'key':'keyframe.png', 'video':'video.mp4'}
MODES = ('flow','desktop','manual')
STALE = rv.STALE
require = rv.require


def home(q):
    path = q.DATA / 'workflow'
    require(not path.is_symlink())
    return path


def local(path, root):
    require(path.resolve().is_relative_to(root.resolve()) and not path.is_symlink())
    return path


def index():
    return runtime.DATA / 'workspace-list.json'


def remember(q, stage):
    file = index()
    row = dict(name=q.name, root=str(q.PROJECT), target=str(q.PKG or q.FILES['original']),
               save=str(q.save_root or ''), stage=stage, id=q.DATA.name, source=q.HASH)
    old = preferences.read(file).get('recent', [])
    rows = [row] + [x for x in old if (x['id'],x['save']) != (row['id'],row['save'])]
    if old != rows[:10]:
        preferences.write(file,dict(recent=rows[:10]))


def environment():
    skills = ['rea-video','capsule-cinema','google-flow']
    import os
    folder = Path(os.getenv('CODEX_HOME', Path.home()/'.codex'))/'skills'
    checks = {k:(folder/k/'SKILL.md').is_file() for k in skills}
    checks['FFmpeg'] = all(shutil.which(runtime.tool(k)) for k in ['ffmpeg','ffprobe'])
    return dict(skills=checks, recent=preferences.read(index()).get('recent',[]),
                client=preferences.read(runtime.DATA/'workflow-client.json').get('client','Codex Desktop'))


def load_analysis(q):
    if q.PKG:
        return
    ref = preferences.read(home(q)/'analysis.json')
    if ref.get('source') == q.HASH:
        q.SHOTS = ref['shots']
        q.kind = 'REA Video'
        q.analysis = ref['folder']
        q.analysis_id = ref.get('id')
        q.info.append('- VIDEO.md  `'+q.analysis+'/VIDEO.md`')


def analysis(q, folder):
    # Keep the original movie and history even if the agent exported only Markdown.
    if not (folder/'VIDEO.md').is_file():
        folder = local(folder/'package',folder)
    meta = projects.read_yaml(local(folder/'VIDEO.md',folder))
    require(meta['videomd']==1 and 0<int(meta['shots'])<=10000)
    sha = meta['source'].get('sha256')
    if not sha:
        video = local(folder/Path(meta['source'].get('file','ref.mp4')).name,folder)
        sha = projects.digest(video)
    require(sha==q.HASH,STALE)
    shots = []
    for i in range(1,int(meta['shots'])+1):
        path = folder/'video'/'shots'/f'{i:02}.md'
        if not path.is_file():
            path = path.with_name(f'{i:03}.md')
        detail = projects.read_yaml(local(path,folder))
        a,b = map(float,detail['time'])
        require(0<=a<b<=q.SHEET['duration']+.001 and (not shots or a>=shots[-1]['start']))
        desc = path.read_text(encoding='utf8').split('---',2)[-1].strip()[:16000]
        shots.append(dict(id=i,start=a,end=b,title=str(detail.get('title') or f'#{i}'),
                          camera=str(detail.get('camera','')),seen=str(detail.get('seen','')),
                          detail=json.loads(json.dumps(detail,default=str)),description=desc))
    return dict(source=q.HASH,folder=str(folder),shots=shots)


def saved(q,d):
    version = q.latest()
    require(version and version==d.get('version'),STALE)
    p = selection.read(q.DATA/'exports'/version/'edit.json')
    q.validate(p)
    return p


def basis(q,p,t,lane):
    return rv.fingerprint([rv.binding(q,p,t,lane),p['rules'],planning.active_swaps(p),p['memo'],p.get('production')])


def decision(p,j):
    events = p.get('review',{}).get('log',[])
    return next((e for e in reversed(events) if e.get('candidate')==j.get('candidate')),{})


def reviewed_candidate(p,job,task):
    # Bundles can supply multiple takes. Resolve against persisted decisions, even after a restart.
    linked=[x['id'] for x in task['candidates'] if x.get('origin')==job['id']] if task else []
    if len(linked)<2:return linked[0] if linked else None
    log=p.get('review',{}).get('log',[])
    decisions={x['candidate']:x for x in log if x['candidate'] in linked}
    for e in reversed(log):
        if e['kind']=='approve' and decisions.get(e['candidate'])==e and rv.slice_lane(p,e['lane'],e['a'],e['b'])==e['after']:
            return e['candidate']
    return next((cid for cid in linked if cid not in decisions),linked[-1])


def prepare(q,d,state):
    p = saved(q,d)
    kind = d['kind']
    require(kind in OUTPUT)
    uid = uuid4().hex
    folder = local(home(q)/'jobs'/uid,home(q))
    parent = d.get('parent')
    previous = next((x for x in state['jobs'] if x['id']==parent),None)
    require(not parent or previous)
    if previous and previous['kind']==kind:
        d = {**d, **previous['inputs']}
    if kind=='analysis':
        require(not q.PKG)
    mode = state.get('mode','flow')
    span = d.get('scope',dict(a=0,b=q.N))
    a,b = rv.bounds(q,span)
    ids = d.get('layers',[])
    text = rv.string(d.get('text',''),4000,True)
    title = rv.string(d.get('title') or q.name[:150],150)
    anchor = d.get('frame',a)
    require(type(anchor) is int and a<=anchor<b)
    task_id = d.get('task')
    tasks = p.get('review',{}).get('tasks',[])
    if kind=='video':
        # Approval must still be present in the current saved timeline.
        require(previous and previous['kind'] in ('video','key'))
        key_id = previous['keyId'] if previous['kind']=='video' else previous['id']
        key_job = rv.find(state['jobs'],key_id)
        key_job['candidate']=reviewed_candidate(p,key_job,rv.find(tasks,key_job['task']['id']))
        event = decision(p,key_job)
        require(event.get('kind')=='approve' and event['lane']=='key'
                and rv.slice_lane(p,'key',event['a'],event['b'])==event['after'],STALE)
        task_id = key_job['task']['id']
        require(key_job['videoBasis']==basis(q,p,key_job['task'],'video'),STALE)
    if ids and not task_id:
        known=rv.layers(p)
        require(isinstance(ids,list) and len(ids)<=128 and all(k in known for k in ids))
        areas=[layer if 'a' in layer else sketch for sketch,layer in (known[k] for k in ids)]
        a=max(a,min(x['a'] for x in areas))
        b=min(b,max(x['b'] for x in areas))
        rv.bounds(q,dict(a=a,b=b))
        anchor=max(a,min(anchor,b-1))
        if not text:
            text='\n'.join(dict.fromkeys(direction(known[k][1]) or title for k in ids))[:4000]
    t = rv.find(tasks,task_id) if task_id else dict(id=uid,title=title,text=text or title,a=a,b=b,layers=ids,candidates=[])
    t = dict(rv.task_fields(q,t),id=t['id'],candidates=[],**({'retry':t['retry']} if t.get('retry') else {}))
    rv.check_links(rv.layers(p),t)
    if task_id:
        a,b,ids = t['a'],t['b'],t['layers']
        if not a<=anchor<b: anchor=(a+b-1)//2
    job = dict(id=uid,kind=kind,contract=3,mode=mode,units=rv.span(q,a,b)["units"],parent=parent,version=q.latest(),task=t,frame=anchor,
               inputs=dict(scope=dict(a=a,b=b),frame=anchor,text=text,title=title,layers=ids,task=task_id))
    context = dict(schema='rea.desktop/1',id=uid,kind=kind,mode=mode,version=q.latest(),source=q.HASH,
                   original=str(q.FILES['original']),size=q.size,fps=str(q.FPS),scope=rv.span(q,a,b),
                   frame=anchor,output=str(folder/OUTPUT[kind]),request=t,previous=parent)
    context.update(environment=handoff.environment(q,mode),reading=handoff.reading(kind))
    context.update(policy=handoff.policy(),error=str(folder/'error.txt'),
                   instructions='Preserve inputs. Write the final result to output. On failure write the reason to error.')
    if kind=='analysis':
        job['delivery']=context['delivery']=store.contract(q,uid,folder)
        context['output']=context['delivery']['directory']
        context['policy'].update(offlineOnly=True,forbidden=['upload','media generation','credit use'])
    else:
        rules=editions.approved(q,[(a,b)])
        if rules:context['approvedRules']=rules
        context['references']=handoff.references(q,q.latest())
        context['workspace']=str(folder/'output')
        context['instructions']+=(' Reuse existing analysis and timing where relevant. Keep supporting artifacts in workspace. '
            'Selection is input only. This job controls the stage, scope, approval and output. Frames are zero-based [a,b).')
        if kind=='key':
            context['returnFormat']=dict(format='PNG',frame=anchor,size=q.size,stopBefore='video')
        elif kind=='video':
            context['returnFormat']=dict(format='MP4',frames=b-a,fps=str(q.FPS),size=q.size,retain='assembly and QA')
            context['instructions']+=' Use approvedKey. Keyframe approval does not authorize uploads, generation or spending.'
            if mode=='flow':
                context['instructions']+=' Use Google Flow in the browser only for generation.'
        if kind=='plan':
            context['returnFormat']=dict(schema='rea.plan/1',source=q.HASH,requests=[dict(title='…',text='…',a=a,b=b)])
            context['rangeConvention']='Use zero-based [a,b) frame ranges for each proposal.'
    if previous:
        context['feedback'] = decision(p,previous).get('reason','')
        if previous.get('candidate') and previous['kind']==kind:
            job['previousCandidate']=previous['candidate']
    if kind!='analysis':
        context['analysis'] = str(q.PKG or getattr(q,'analysis',''))
        context['current'] = rv.sources(q,p,a,b)
        context['settings'] = dict(rules=p['rules'],memo=p['memo'],production=p.get('production'),
            cast=[dict(s,image=str(q.asset(s['ref'],'ref') or '')) for s in planning.active_swaps(p)])
        if ids or task_id:
            focused=selection.focus(q,q.latest(),'sketch',[],ids,dict(a=a,b=b),task_id,embedded=True)
            context['selection']=focused['path']
            context['warnings']=focused['data'].get('warnings',[])
            require(focused['data']['scope']['a']==a and focused['data']['scope']['b']==b,STALE)
        elif kind=='plan':
            context['handoff']=str(q.DATA/'exports'/q.latest()/'HANDOFF.md')
        if 'selection' in context:
            context['analysisContext']=focused['data']['analysisContext']
            context['clarifications']=focused['data']['clarifications']
        else:
            context['analysisContext']=handoff.analysis_context(q,[(a,b)])
        job['analysisStatus']={k:v for k,v in context['analysisContext'].items() if k in ('status','verified','reviewed','shotCount')}
        job['clarifications']=context.get('clarifications',[])
        job['binding']=basis(q,p,t,'key' if kind=='key' else 'video')
        job['videoBasis']=basis(q,p,t,'video')
    if kind=='video':
        job['keyId']=key_id
        job['approval']=event['id']
        context['approvedKey']=str(q.asset(event['after'][0]['ref'],'ref'))
        context['frame']=event['a']
        job['frame']=event['a']
    if kind in ('key','video'):
        context['bundleSchema']='rea.results/1'
        context['bundleHeader']=dict(schema='rea.results/1',source=q.HASH,size=list(q.size),fps=str(q.FPS))
        context['optionalBundle']=deliveries.spec(q,p,t,q.latest(),uid)
    folder.mkdir(parents=True)
    preferences.write(folder/'request.json',context)
    job['path']=str(folder/'request.json')
    job['output']=str(folder/OUTPUT[kind])
    job['warnings']=context.get('warnings',[])
    state['jobs'].append(job)
    return job


def direction(layer):
    target=layer.get('name') or layer.get('target','')
    after=layer.get('replacement') if layer.get('kind')=='replace' else ''
    return ' '.join(filter(None,(target,'→ '+after if after else '',layer.get('instruction')))).strip()


def track(q,d,state):
    """Register only a copied, current selection. Recopying reuses the same result."""
    p=saved(q,d)
    token=d['token']
    path=selection.request_path(q,d['version'],token)
    req=selection.read(path)
    delivery=req.get('delivery',{})
    require(req.get('schema')=='rea.request/1' and req.get('version')==q.latest() and req.get('source')==q.HASH
            and delivery.get('trackable') and delivery.get('file')=='output/keyframe.png',STALE)
    for old in state['jobs']:
        if old.get('selectionKey')==token and old['version']==q.latest():
            require(old['requestHash']==rv.fingerprint(req),STALE)
            editions.remember(q,p,req,token)
            return old
    uid=uuid4().hex
    a,b=rv.bounds(q,delivery['scope'])
    anchor=delivery['frame']
    require(type(anchor) is int and a<=anchor<b)
    ids=[r['id']+'/'+r['part'] for r in req['changes']]
    task_id=req.get('request',{}).get('id')
    if task_id:
        t=rv.find(p['review']['tasks'],task_id)
        require((t['a'],t['b'],t['layers'])==(a,b,ids),STALE)
    else:
        text='\n'.join(dict.fromkeys(direction(r['after']['layer']) for r in req['changes'])).strip()
        t=dict(id=uid,title=q.name[:150],text=text[:4000] or q.name[:150],a=a,b=b,layers=ids)
    t=dict(rv.task_fields(q,t),id=t['id'],candidates=[],**({'retry':t['retry']} if t.get('retry') else {}))
    rv.check_links(rv.layers(p),t)
    job=dict(id=uid,kind='key',contract=3,mode=state['mode'],units=req['units'],parent=None,
             version=q.latest(),task=t,frame=anchor,selectionKey=token,requestHash=rv.fingerprint(req),
             inputs=dict(scope=dict(a=a,b=b),frame=anchor,text=t['text'],title=t['title'],layers=ids,task=task_id),
             binding=basis(q,p,t,'key'),videoBasis=basis(q,p,t,'video'),copied=True,
             path=str(path),output=str(path.parent/'output/keyframe.png'),warnings=req.get('warnings',[]),
             clarifications=req.get('clarifications',[]),
             analysisStatus={k:v for k,v in req['analysisContext'].items() if k in ('status','verified','reviewed','shotCount')})
    editions.remember(q,p,req,token)
    state['jobs'].append(job)
    return job


def result_path(q,j,*,polling=False):
    if not j.get('selectionKey'):
        return local(Path(j['output']),home(q))
    request=selection.request_path(q,j['version'],j['selectionKey'])
    require(str(request)==j['path'],STALE)
    folder=local(request.parent/'output',request.parent)
    path=local(folder/'keyframe.png',folder)
    require(str(path)==j['output'] and not (request.parent/'error.txt').exists(),STALE)
    # Waiting jobs only need an existence check. Revalidate on receipt, even after a successful poll.
    if path.exists():
        require(rv.fingerprint(selection.read(request))==j['requestHash'],STALE)
        require(path.is_file() and 0<path.stat().st_size<=150*1024**2)
        with Image.open(path) as im:
            require(im.format=='PNG' and im.size==tuple(q.size) and not im.is_animated)
            im.verify()
        if not polling:
            with Image.open(path) as im:im.load()
    return path


def inspect_job(q,p,j):
    if j.get('done'):
        return 'done'
    if j.get('candidate'):
        return decision(p,j).get('kind','compare')
    if (Path(j['path']).parent/'error.txt').is_file():
        return 'failed'
    try:
        path=result_path(q,j,polling=True)
        if j.get('selectionKey') and path.exists():
            require(j['binding']==basis(q,p,j['task'],'key'),STALE)
    except (ValueError,OSError,KeyError,TypeError,SyntaxError,struct.error,Image.DecompressionBombError):
        return 'invalid'
    if j['kind']=='analysis' and j.get('delivery'):
        return store.status(q,j,analysis)
    if path.is_file() and path.stat().st_size:
        return 'ready'
    return 'waiting' if j.get('copied') else 'prepared'


def receive(q,d,j,probe):
    p = saved(q,d)
    kind = j['kind']
    require(not j.get('done') and not j.get('candidate'),STALE)
    path = result_path(q,j)
    if kind=='analysis':
        require(not q.PKG)
        folder=projects.directory(d['folder']) if d.get('folder') else path.parent
        marker=None
        if not d.get('folder') and j.get('delivery'):
            require(not (folder.parent/'error.txt').exists(),store.INVALID)
            marker=store.receipt(q,j,store.job_folder(q,j))
            require(marker,store.INVALID)
        info=analysis(q,folder)
        package=Path(info['folder'])
        report=store.inspect(package,q.HASH,marker)
        if marker and not report['full']:
            require(d.get('allowPartial') is True,store.INVALID)
        record=dict(info,id=j['id'],receipt=marker)
        records=local(home(q)/'analyses',home(q))
        require(not records.is_symlink() and re.fullmatch('[a-f0-9]{32}',j['id']))
        preferences.write(records/(j['id']+'.json'),dict(folder=info['folder'],source=q.HASH,receipt=marker,
                                                         files=report['files'],full=report['full']))
        preferences.write(home(q)/'analysis.json',record)
        q.analysis_id=j['id']
        j['done']=True
        return dict(reload=True,shots=len(info['shots']))
    require(path.is_file() and 0<path.stat().st_size<= (4*1024**2 if kind=='plan' else 150*1024**2))
    t=j['task']
    require(j['binding']==basis(q,p,t,'key' if kind=='key' else 'video'),STALE)
    if kind=='video':
        event=rv.find(p['review']['log'],j['approval'])
        latest=decision(p,dict(candidate=event['candidate']))
        require(latest.get('id')==event['id'] and rv.slice_lane(p,'key',event['a'],event['b'])==event['after'],STALE)
    review=p.setdefault('review',dict(schema='rea.review/1',tasks=[],log=[]))
    if kind=='plan':
        proposals=rv.import_plan(q,p,selection.read(path))
        for proposal in proposals:
            proposal['origin']=j['id']
        review['tasks'].extend(proposals)
        j['done']=True
        j['plans']=[x['id'] for x in proposals]
    else:
        existing=next((x for x in review['tasks'] if x['id']==t['id']),None)
        if existing:
            require(rv.task_fields(q,t)==rv.task_fields(q,existing),STALE)
            t=existing
        else:
            review['tasks'].append(t)
        asset=q.attach('ref' if kind=='key' else 'clip',path.suffix[1:],path.read_bytes())
        c=rv.candidate(q,p,t,dict(key=asset['key'],name=path.name,lane=kind,frame=j['frame']),probe)
        c['origin']=j['id']
        if j.get('previousCandidate'):c['previousCandidate']=j['previousCandidate']
    q.validate(p)
    return dict(review=review,task=t['id'] if kind!='plan' else proposals[0]['id'],candidate=c['id'] if kind!='plan' else None)


def dispatch(q,d,probe):
    op=d['op']
    if op=='client':
        require(d['client'] in ('Codex Desktop','Claude Code','Other'))
        preferences.write(runtime.DATA/'workflow-client.json',dict(client=d['client']))
    if op in ('home','client'):
        return environment()
    require(q is not None)
    if op=='analysis-status':
        return handoff.analysis_context(q,[])
    base=home(q)
    path=local(base/'project.json',base)
    state=selection.read(path) if path.exists() else dict(schema='rea.workspace/1',source=q.HASH,jobs=[],mode='flow')
    require(state['source']==q.HASH,STALE)
    jobs=state['jobs']
    if op=='track-selection':
        state['active']=track(q,d,state)['id']
    elif op=='prepare':
        job=prepare(q,d,state)
        state['active']=job['id']
    elif op in ('receive','copied','select'):
        job=rv.find(jobs,d['id'])
        if op=='receive':
            return receive(q,d,job,probe)
        if op=='copied':job['copied']=True
        state['active']=job['id']
    elif op=='mode':
        require(d['mode'] in MODES)
        state['mode']=d['mode']
    elif op=='finish':
        require(d['version']==q.latest() and d['version'])
        require(re.fullmatch(r'render-\d{8}-\d{6}-\d{6}\.mp4',d['file']) and (q.DATA/'renders'/d['file']).is_file())
        state['final']=dict(file=d['file'],version=q.latest())
        state['active']=''
    elif op=='dismiss':
        state['active']=''
    else:
        require(op in ('init','poll'))
    version=q.latest()
    if getattr(q,'_workflow_version',None)!=version:
        q._workflow_state=selection.read(q.DATA/'exports'/version/'edit.json') if version else q.INITIAL
        q._workflow_version=version
    p=q._workflow_state
    # Infer completed imports from versioned editor data. The receive preview
    # alone must never count as a saved candidate.
    tasks=p.get('review',{}).get('tasks',[])
    lookup={x['id']:x for x in tasks}
    linked=getattr(q,'analysis_id',None)
    for j in jobs:
        if j['kind']=='analysis' and linked==j['id']:
            j['done']=True
        if j['kind']=='plan':
            j['plans']=[t['id'] for t in tasks if t.get('origin')==j['id']]
            j['done']=bool(j['plans'])
        task=lookup.get(j['task']['id'])
        j['candidate']=reviewed_candidate(p,j,task)
    current=next((j for j in jobs if j['id']==state.get('active')),None)
    if op!='poll' or not path.exists():
        preferences.write(path,state)
    rows=[dict(j,status=inspect_job(q,p,j)) for j in jobs]
    final=state.get('final')
    if final and (final['version']!=q.latest() or not (q.DATA/'renders'/final['file']).exists()):final=None
    if op!='poll' or current:
        stage=next((r['status'] for r in rows if r['id']==state.get('active')),
                   'final' if final else 'edit' if q.kind!='영상' else 'analysis')
        if op!='poll' or stage!=getattr(q,'_wf_stage',None):
            remember(q,stage)
            q._wf_stage=stage
    return dict(active=state.get('active'),linked=bool(getattr(q,'analysis',None)),jobs=rows,mode=state['mode'],final=final,source=str(q.FILES['original']))


def analysis_location(q,uid=''):
    """Resolve an editor-known job, never a caller-supplied file-system path."""
    if not uid:
        root=store.selected(q)
        ref=preferences.read(home(q)/'analysis.json') if not q.PKG else {}
        return root,ref.get('receipt')
    require(isinstance(uid,str) and re.fullmatch('[a-f0-9]{32}',uid),store.INVALID)
    state=selection.read(local(home(q)/'project.json',home(q)))
    require(state['source']==q.HASH,STALE)
    job=rv.find(state['jobs'],uid)
    require(job['kind']=='analysis',store.INVALID)
    record=preferences.read(local(home(q)/'analyses'/(uid+'.json'),home(q)))
    if record.get('source')==q.HASH:
        return Path(record['folder']),record.get('receipt')
    if getattr(q,'analysis_id',None)==uid:
        return analysis_location(q)
    folder=store.job_folder(q,job)
    return folder/'package',store.receipt(q,job,folder) if job.get('delivery') else None


def analysis_action(q,d):
    root,marker=analysis_location(q,d.get('id',''))
    if d['op']=='preview':
        return store.preview(root,d['name'],d.get('offset',0))
    require(d['op'] in ('list','export'),store.INVALID)
    report=store.inspect(root,q.HASH,marker)
    if d['op']=='export':
        return store.export(q,root,report,marker)
    return report
