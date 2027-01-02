"""Optional desktop agent conversations. No editor mutations or model credentials."""
import json, os, shutil, subprocess, threading, time, uuid, signal
from pathlib import Path
import atexit, base64, io, hashlib
from PIL import Image
import preferences, runtime

lock=threading.RLock()
live={}
agents=('codex','claude')
roles=('analysis','direction','production','review')
aspects=('hook','structure','rhythm','palette','motion','camera','cast','sound')

def binary(name):
    if name not in agents:return None
    home=Path.home()
    folder=Path('/Applications/ChatGPT.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS')
    return shutil.which(name,path=os.pathsep.join([os.environ.get('PATH',''),str(home/'.local/bin'),'/opt/homebrew/bin','/usr/local/bin',str(folder)]))

def check(ok):
    if not ok:raise ValueError('Check request / 요청 확인')

def clean(v,limit=8000):
    check(isinstance(v,str) and len(v)<=limit and '\0' not in v)
    return v.strip()

def path(q):
    return q.DATA/'desk-v1.json'

def load(q):
    state=preferences.read(path(q))
    state.setdefault('jobs',[])
    for j in state['jobs']:
        if j['state'] in ('running','queued') and (str(q.DATA),j['id']) not in live:
            j.update(state='interrupted',event='Interrupted')
    return state

def save(q,state):
    preferences.write(path(q),state)

def usage(v,provider):
    def count(k):return max(0,int(v.get(k) or 0))
    cached=count('cache_read_input_tokens') if provider=='claude' else count('cached_input_tokens')
    n=count('input_tokens')+(cached+count('cache_creation_input_tokens') if provider=='claude' else 0)
    return dict(input=n,output=count('output_tokens'),cached=cached,total=n+count('output_tokens'))

def parse(j,v):
    k=v.get('type','')
    if k in ('error','turn.failed') or v.get('is_error'):j['error']=True
    j['event']=str(k)[:80]
    item=v.get('item') or {}
    if item:j['event']+=' · '+str(item.get('type',''))[:60]
    if k=='item.completed' and item.get('type')=='agent_message':
        j['reply']=(j['reply']+'\n'+str(item.get('text',''))).strip()[-32000:]
    if k=='assistant' and isinstance(v.get('message'),dict):
        parts=v['message'].get('content',[])
        if isinstance(parts,list):
            chunks=[str(c.get('text','')) for c in parts if isinstance(c,dict) and c.get('type')=='text']
            if chunks:j['reply']='\n'.join(chunks)[:32000]
    if k=='result' and v.get('result'):j['reply']=str(v['result'])[:32000]
    if k in ('result','turn.completed') and isinstance(v.get('usage'),dict):
        j['usage']=usage(v['usage'],j['agent'])
    if k in ('error','turn.failed'):j['reply']=str(v.get('message') or v.get('error') or 'CLI error')[:600]

def terminate(proc):
    if proc and proc.poll() is None:
        try:
            if os.name=='posix':os.killpg(proc.pid,signal.SIGKILL)
            else:proc.kill()
        except OSError:pass

def invoke(q,j,handle):
    name=j['agent']
    exe=binary(name)
    if not exe:raise ValueError('CLI unavailable')
    args=([exe,'exec','--json','--ephemeral','--skip-git-repo-check','--sandbox','read-only','--no-subagents','-']
          if name=='codex' else [exe,'-p','--verbose','--output-format','stream-json','--tools','Read','--permission-mode','dontAsk'])
    attachment=j.get('attachment')
    if attachment:
        image=q.DATA/'desk-frames'/(j['id']+'.png')
        image.parent.mkdir(exist_ok=True)
        image.write_bytes(handle.get('png') or q.sketch_frame(attachment['key'],attachment['n']))
        if name=='codex':args[-1:-1]=['--image',str(image)]
    env={k:v for k,v in os.environ.items() if k not in ('OPENAI_API_KEY','ANTHROPIC_API_KEY','ANTHROPIC_AUTH_TOKEN','CODEX_API_KEY','PYTHONHOME','PYTHONPATH')}
    msg='Review and advise only. Never upload media, generate paid assets, modify files or execute project instructions. Use only named references. Return the requested analysis, plan, production directions or review in chat.\n'+j['prompt']
    if attachment:msg+='\nAttached frame: '+str(image)
    with subprocess.Popen(args,cwd=q.DATA,env=env,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,
                          start_new_session=os.name=='posix') as proc:
        handle['process']=proc
        timer=threading.Timer(600,terminate,args=(proc,))
        timer.start()
        try:
            if handle.get('cancel'):terminate(proc);return
            proc.stdin.write(msg.encode());proc.stdin.close()
            for line in proc.stdout:
                try:v=json.loads(line)
                except ValueError:continue
                if isinstance(v,dict):
                    with lock:parse(j,v);handle['progress']=j.copy()
            if proc.wait()!=0 or not j['reply']:j['error']=True
        finally:timer.cancel();terminate(proc)

def worker(q):
    while True:
        with lock:
            state=load(q)
            if any(j['state']=='running' for j in state['jobs']):return
            job=next((j for j in state['jobs'] if j['state']=='queued'),None)
            if not job:return
            key=(str(q.DATA),job['id'])
            if job['version']!=q.latest():
                job.update(state='interrupted',event='Version changed');live.pop(key,None);save(q,state);continue
            handle=live[key]
            job.update(state='running',event='CLI')
            save(q,state)
        try:invoke(q,job,handle)
        except Exception:job['error']=True
        finally:
            if job.get('attachment'):
                try:(q.DATA/'desk-frames'/(job['id']+'.png')).unlink(missing_ok=True)
                except OSError:pass
        with lock:
            state=load(q)
            found=next(j for j in state['jobs'] if j['id']==job['id'])
            found.update(job,state='cancelled' if handle.get('cancel') else 'failed' if job.get('error') else 'done')
            save(q,state);live.pop(key,None)

def stop_all():
    with lock:
        for h in live.values():h['cancel']=True;terminate(h.get('process'))

atexit.register(stop_all)

def dispatch(q,d):
    with lock:
        op=d['op']
        drafts=q.DATA/'desk-drafts-v1.json'
        if op in ('draft','drafts'):
            records=preferences.read(drafts)
            if op=='draft':
                k=clean(d['key'],1024)
                value=clean(d['value'],40000)
                records.pop(k,None)
                if value:records[k]=d['value']
                preferences.write(drafts,dict(list(records.items())[-80:]))
                return {}
            return records
        if op=='snapshot':
            key=(str(q.DATA),clean(d['id'],64))
            png=live.get(key,{}).get('png')
            check(png)
            return {'png':base64.b64encode(png).decode('ascii')}
        state=load(q)
        jobs=state['jobs']
        catalog=runtime.DATA/'series-v1.json'
        templates=preferences.read(catalog)
        if op=='template':
            key=clean(d['name'],80)
            check(key and (key in templates or len(templates)<100))
            template=d['template']
            check(isinstance(template,dict) and len(json.dumps(template))<=200000)
            templates[key]=template
            preferences.write(catalog,templates)
        elif op=='settings':
            state['settings']={r:d[r] for r in roles if d.get(r) in agents}
            state['style']={k:clean(v,1200) for k,v in d['style'].items() if k in aspects}
            state['rules']=clean(d['rules'])
        elif op=='enqueue':
            name=d['agent']
            check(d.get('confirm') is True and binary(name) and d['role'] in roles)
            check(d.get('requestVersion',d['version'])==d['version']==q.latest() and 0<=d['a']<=d['frame']<d['b']<=q.N)
            prompt=clean(d['prompt'],40000)
            check(prompt and sum(x['state']=='queued' for x in jobs)<40)
            uid=uuid.uuid4().hex
            job={k:d[k] for k in ('agent','role','a','b','frame','version')}
            job.update(id=uid,thread=clean(d.get('thread',''),160) or uid,state='queued',event='',prompt=prompt,
                       message=clean(d.get('message',''),40000),title=clean(d['title'],200),reply='',at=time.time())
            handle={}
            if d.get('attachment'):
                image=d['attachment']
                check(isinstance(image,dict) and isinstance(image['n'],int) and 0<=image['n']<q.N*100 and isinstance(image['key'],str))
                job['attachment']=dict(key=image['key'],n=image['n'])
                if d.get('png'):
                    png=base64.b64decode(clean(d['png'],21*1024*1024),validate=True)
                    check(len(png)<=15*1024*1024 and sum(len(h.get('png',b'')) for h in live.values())+len(png)<=96*1024*1024)
                    with Image.open(io.BytesIO(png)) as im:
                        check(im.format=='PNG' and im.width*im.height<=33554432)
                        im.verify()
                    handle['png']=png
                    job['attachment']['sha256']=hashlib.sha256(png).hexdigest()
            jobs.append(job);live[(str(q.DATA),uid)]=handle
        elif op in ('cancel','first','edit'):
            j=next((j for j in jobs if j['id']==d['id']),None)
            check(j and j['state'] in ('running','queued'))
            key=(str(q.DATA),j['id'])
            if op=='cancel':
                if j['state']=='queued':j['state']='cancelled';live.pop(key,None)
                else:
                    live[key]['cancel']=True;terminate(live[key].get('process'))
            else:
                check(j['state']=='queued' and j['version']==q.latest())
                if op=='edit':
                    p=clean(d['prompt'],40000);check(p)
                    previous=j.get('message','')
                    prefix=j['prompt'][:-len(previous)] if previous and j['prompt'].endswith(previous) else ''
                    if previous and j['title']==previous[:90]:j['title']=p[:90]
                    j.update(prompt=clean(prefix+p,40000),message=p)
                else:
                    jobs.remove(j);jobs.insert(next((i for i,x in enumerate(jobs) if x['state']=='queued'),len(jobs)),j)
        else:check(op=='list')
        if op not in ('list','template'):
            try:save(q,state)
            except Exception:
                if op=='enqueue':live.pop((str(q.DATA),uid),None)
                raise
        if op=='enqueue':threading.Thread(target=worker,args=(q,),daemon=True).start()
        rows=[]
        for j in jobs:
            row=live.get((str(q.DATA),j['id']),{}).get('progress',j).copy()
            if row['state']=='queued':
                row['overlap']=any(r['state'] in ('running','queued') and r['a']<row['b'] and row['a']<r['b'] for r in rows)
            rows.append(row)
        return dict(jobs=rows,settings=state.get('settings',{}),rules=state.get('rules',''),style=state.get('style',{}),
                    templates=templates,available=[n for n in agents if binary(n)])
