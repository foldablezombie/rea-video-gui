"""Local editor for REA, Capsule Cinema and video folders."""
from pathlib import Path
from functools import lru_cache
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, parse_qs
from fractions import Fraction
from datetime import datetime
from tempfile import TemporaryDirectory
import editions
import preferences, reviewflow, workflow, analysis_store, finishing, deliveries
import planning, recipes, recipe_sources, quality, sketches, changes, selection
import projects, timeline, runtime, drop, control
import hashlib, json, mimetypes, re, secrets, shutil, subprocess, threading, webbrowser
import yaml
from PIL import Image

HERE = Path(__file__).resolve().parent
LOCK = threading.Lock()
RENDER = threading.Lock()
DECODERS = threading.BoundedSemaphore(3)
RULES = ['그림체','선 굵기','색감','카메라 구도','편집 리듬','등장인물','의상','배경','소품','행동','대사','효과음','배경음악','자막·로고','엔딩']
TEXT = ['source','why','prop','action','voice','sound','picture','prompt']
FIELDS = dict(zip(TEXT, ['기존 장면','이유','소품','동작','대사','소리','키프레임 지시','영상 지시']))
def check(condition, msg):
    if not condition:
        raise ValueError(msg)

TYPES={'ref':['jpg','png'],'clip':['mp4','mov'],'music':['m4a','mp3','wav']}
def ff(args,seconds=120):
    proc=runtime.process([runtime.tool('ffmpeg'),'-v','error','-nostdin','-filter_complex_threads','2','-threads','2',*map(str,args)],
                        timeout=seconds,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    check(proc.returncode==0,proc.stderr.decode(errors='replace')[-480:] or '미디어를 처리할 수 없습니다.')
    return proc.stdout

def probe(path):
    proc=runtime.process([runtime.tool('ffprobe'),'-v','error','-show_entries','stream=codec_type,width,height,nb_frames,duration,avg_frame_rate','-of','json',path],
                        capture_output=True,timeout=20)
    check(proc.returncode==0,'동영상이나 음원을 읽을 수 없습니다.')
    return {s['codec_type']:s for s in json.loads(proc.stdout)['streams']}


class Project:
    def __init__(self,selection,save_root=None):
        projects.initialize(self,selection,runtime.DATA,RULES,save_root)
        editions.restore(self)

    def frames(self,t):
        return round(float(t)*float(self.FPS))

    def sec(self,f):
        return round(float(f/self.FPS), 6)

    def asset(self,key,kind):
        if not key:
            return None
        if key in self.REFS and kind=='ref':
            return self.FILES[key]
        check(re.fullmatch(r'[0-9a-f]{64}\.(png|jpg|mp4|mov|m4a|wav|mp3)',key),'잘못된 자료 이름입니다.')
        path=self.DATA/'assets'/key
        check(path.is_file() and not path.is_symlink() and path.suffix[1:] in TYPES[kind], '첨부 파일을 이 편집기에서 다시 등록해 주세요.')
        return path

    def validate(self,p):
        if p.get('schema')=='maru.edit/1': p['schema']=self.INITIAL['schema']
        check(p['schema']==self.INITIAL['schema'] and p['source']==self.HASH and p['base'] in self.BASES,'이 프로젝트에서 저장한 편집본을 선택하세요.')
        def string(t):
            check(isinstance(t,str) and len(t)<=16000, '입력란의 내용이 너무 길거나 잘못되었습니다.')
            return t.strip()
        if 'timeline' in p:
            p['cuts']=timeline.compile_edits(self,p)
        sketches.validate(self,p)
        reviewflow.validate(self,p)
        if 'production' in p:planning.validate(p['production'])
        if p.get('recipe') is not None:recipes.validate(p['recipe'])
        string(p['memo'])
        check(set(p['rules'])==set(RULES),'전체 설정이 맞지 않습니다.')
        for k,v in p['rules'].items():
            check(v['mode'] in ('유지','변경','제거'),k+' 설정을 확인하세요.')
            if not string(v['text']) and v['mode']=='변경':
                raise ValueError('전체 설정에서 '+k+' 변경 내용을 적어 주세요.')
        for x in p['swaps']:
            string(x['from'])
            string(x['to'])
            self.asset(x['ref'],'ref')
        check(len(planning.active_swaps(p))<=24 and len(p['cuts'])<=10001, '항목 수를 줄여 주세요.')
        last=0
        for c in sorted(p['cuts'],key=lambda c:c['start']):
            a,b=c['start'],c['end']
            check(0<=a<b<=self.SHEET['duration'] and self.frames(b)>self.frames(a),'구간은 한 프레임 이상이어야 합니다.')
            check(last<=self.frames(a),'편집 구간이 겹칩니다. 시작·종료 시간을 조정하세요.')
            last=self.frames(b)
            for field in ('videoFrame','audioFrame'):
                if field in c: check(type(c[field])==int and 0<=c[field]<=2**40,'잘못된 미디어 시작 프레임입니다.')
            for key in TEXT:
                string(c[key])
            check(isinstance(c['approved'],bool) and 0<=c['gain']<=200,'검토 표시나 볼륨을 확인하세요.')
            check(not c['approved'] or c['ref'] or c.get('endRef'),'확인한 키프레임의 이미지가 필요합니다.')
            self.asset(c.get('endRef'),'ref')
            for key in TYPES:
                self.asset(c[key],key)
            check('timeline' in p or any(c[k].strip() for k in TEXT[2:]) or c.get('endRef') or any(c[k] for k in TYPES) or c['gain']!=100,
                  f"{a:g}초에 바꿀 내용이나 첨부 파일을 추가하세요. 빈 구간은 삭제하세요.")
        p['cuts'].sort(key=lambda c:c['start'])

    def covered(self,c):
        return [s['id'] for s in self.SHOTS if self.frames(s['start'])<self.frames(c['end']) and self.frames(s['end'])>self.frames(c['start'])]

    def documents(self,p, stamp, lang='ko'):
        def tr(key): return runtime.translate(key,lang)
        self.validate(p)
        out=dict(self.INTENT)
        planning.apply_options(out,p)
        out['swaps']=[{'from':x['from'],'to':x['to'],**({'image':str(self.asset(x['ref'],'ref'))} if x['ref'] else {})} for x in planning.active_swaps(p)]
        notes=[tr(k)+' '+tr(x['mode'])+(' · '+x['text'].strip() if x['mode']=='변경' else '') for k,x in p['rules'].items() if x['mode']!='유지']
        keep=' · '.join(tr(k) for k,x in p['rules'].items() if x['mode']=='유지')
        base=self.FILES[p['base']]
        folder=self.DATA/'exports'/stamp
        global_text=[tr('유지 항목')+' — '+(keep or tr('없음'))]+notes+[p['memo'].strip()]
        if p.get('recipe'):
            global_text.append('Capsule · '+p['recipe']['name'])
            global_text.extend(k+' · '+v for k,v in p['recipe']['sections'].items() if v.strip())
        out['notes']='\n'.join(filter(None,[self.INTENT.get('notes',''),*global_text]))
        # Retain prior actions unless the editor replaces that exact time span.
        def directions(c):
            return ([tr('배역')+' — '+c['cast']] if c.get('cast') else [])+[tr(FIELDS[k])+' — '+c[k].strip() for k in TEXT[2:] if c[k].strip()]
        changed=[c for c in p['cuts'] if c['action'].strip()]
        out['adapt']=[x for x in (self.INTENT.get('adapt') or []) if x.get('at') is None or not any(self.frames(c['start'])<=self.frames(x['at'])<self.frames(c['end']) for c in changed)]
        lines=[f'<!-- rea-video-gui {stamp} -->',f'# {self.name} · '+tr('편집 요청'),'',
               tr('원본 타임라인 기준이며 종료 프레임은 제외합니다.'),
               '- '+tr('기준 영상')+f'  `{base}`', *self.info,
               '- '+tr('편집 데이터')+f'  `{folder/"edit.json"}`',
               '- '+tr('작업 사본')+f'  `{folder/"remake/intent.yaml"}`','',
               tr('외부 전송과 유료 생성은 별도 승인이 필요합니다.'),
               tr('원본을 보존하세요. 구간별 변경이 전체 설정보다 우선합니다.'),
               tr('종료 시각과 참조 자료는 edit.json을 따르세요. 미검토 키프레임은 먼저 보여 주세요.'),
               '', '## '+tr('전체 설정'),'', *global_text, '', '## '+tr('배역 및 교체 자료'),'']
        metadata_end=lines.index('',5)
        lines[metadata_end:metadata_end]=['- '+tr('리메이크 설정')+'  '+json.dumps(p.get('production',self.settings),ensure_ascii=False),
                    '- '+tr('생성 단위')+'  '+self.plan_source+' · `plan.json` · `gemini/index.html`',
                    '- '+tr('계획 변경 시 생성 단위를 다시 확인하세요.')]
        for swap in out['swaps']:
            lines.append(f"- {swap['from']} → {swap['to']}  "+swap.get('image',''))
        for x in out['adapt']:
            lines.append('- '+tr('기존 동작 유지')+f" · {x.get('at',tr('전체'))} · {x['now']}")
        lines+=['','## '+tr('구간별 변경'),'']
        for c in p['cuts']:
            a,b=c['start'],c['end']
            ids=self.covered(c)
            src=c['source'].strip() or ' / '.join(self.SHOTS[i-1]['title'] for i in ids)
            body=directions(c)
            if body:
                for start,end in planning.changes(self,c):
                    out['adapt'].append(dict(at=start,source=src,why=c['why'].strip() or tr('편집 요청'),
                        now=tr('편집 종료 시각')+f" {end:g}s · "+' / '.join(body)))
            lines += [f"### {a:g}–{b:g}s · "+tr('원본 컷')+' '+', '.join(map(str,ids))+
                      ' · '+tr('프레임 범위')+f" [{self.frames(a)}, {self.frames(b)})",
                      '- '+tr('기존 장면')+' — '+src, '- '+tr('키프레임')+' '+tr('확인 완료' if c['approved'] else '검토 필요'),
                      *['- '+s for s in body], '- '+tr('구간 음량')+f" {c['gain']}%"]
            lines.append('- '+tr('생성 단위')+' · '+', '.join(u['id'] for u,_,_ in planning.intersections(self,c)))
            if c.get('endRef'):lines.append('- '+tr('종료 프레임')+' — '+str(self.asset(c['endRef'],'ref')))
            if c.get('ref'):lines.append('- '+tr('시작 프레임')+' — '+str(self.asset(c['ref'],'ref')))
            if c.get('castRef'): lines.append('- '+tr('배역 참조 이미지')+' — '+str(self.asset(c['castRef'],'ref')))
            if c.get('status'): lines.append('- '+tr('작업 상태')+' — '+tr(c['status']))
            if c.get('black'): lines.append('- '+tr('영상 트랙 빈 구간 · 검정 화면'))
            for field,label in [('videoFrame','영상'),('audioFrame','소리')]:
                if field in c: lines.append('- '+tr(label)+' '+tr('소스 시작 프레임')+' '+str(c[field]))
            if c['why']: lines.append('- '+tr('이유')+' — '+c['why'])
            for k,label in [('ref','참조 이미지'),('clip','대체 영상'),('music','대체 음원')]:
                if c[k]: lines.append('- '+tr(label)+' — '+str(self.asset(c[k],k)))
            lines.append('')
        for drawing in p.get('sketches',[]):
            if not sketches.live(drawing):continue
            note=sketches.summary(self,drawing)
            path=sketches.folder(drawing)+'/directions.json'
            lines+=['',f"### {tr('스케치')} · {drawing['at']}f · [{drawing['a']}, {drawing['b']})",
                    f"- `{folder/path}`",note]
            for start,end in planning.changes(self,sketches.span(self,drawing)):
                note=sketches.summary(self,drawing,start,end)
                out['adapt'].append(dict(at=start,source=tr('스케치'),why=path,now=f"{start:g}–{end:g}s · {note}"))
        out['adapt'].sort(key=lambda x:x.get('at') or 0)
        tasks=p.get('review',{}).get('tasks',[])
        if tasks:
            lines.extend(['','## '+tr('요청 · 검수'),''])
            for t in tasks:
                lines.append(f"- {t['title']} · [{t['a']}, {t['b']}) · `{t['id']}` · "+t['text'].replace('\n',' '))
            lines.append(tr('선택한 수정만 복사')+' · request.json')
        if not tasks and not p['cuts'] and not p.get('sketches'): lines.append(tr('추가된 구간이 없습니다.'))
        return '\n'.join(lines)+'\n',yaml.safe_dump(out,allow_unicode=True,sort_keys=False,width=150)

    def latest(self):
        path=self.DATA/'HANDOFF.md'
        if not path.exists(): return ''
        return re.match(r'<!-- rea-video-gui ([0-9_-]+) -->',path.read_text(encoding="utf-8"))[1]

    def versions(self):
        return sorted((f.parent.name for f in (self.DATA/'exports').glob('*/edit.json')
                       if re.fullmatch(r'[0-9]{8}-[0-9]{6}-[0-9]{6}',f.parent.name)),reverse=True)

    def save(self,p,prev,lang='ko'):
        with LOCK:
            check(prev==self.latest(),'다른 창에서 저장했습니다. JSON을 따로 내려받고 새로고침하세요.')
            stamp=datetime.now().strftime('%Y%m%d-%H%M%S-%f')
            md,intent=self.documents(p,stamp,lang)
            version=self.DATA/'exports'/stamp
            (version/'remake').mkdir(parents=True)
            planning.export(self,planning.preview(self,p,lang),version)
            manifest=changes.write(self,p,stamp,prev,version,lang)
            (version/'edit.json').write_text(json.dumps(p,ensure_ascii=False,indent=2)+'\n')
            (version/'remake/intent.yaml').write_text(intent)
            (version/'HANDOFF.md').write_text(md)
            tmp=version/'latest.tmp'
            tmp.write_text(md)
            tmp.replace(self.DATA/'HANDOFF.md')
            (runtime.DATA/'drafts'/(self.DATA.name+'.json')).unlink(missing_ok=True)
            return dict(version=stamp,brief=md,versions=self.versions(),delta=manifest)

    def render(self,p,span=None):
        """A local conform. Only real media changes the picture or sound. No AI calls."""
        self.validate(p)
        if span is not None:
            a,b=map(self.frames,span)
            check(0<=a<b<=self.N, '추출할 구간을 선택하세요.')
        else:
            a,b=0,self.N
        edits=[c for c in p['cuts'] if c['clip'] or c['music'] or c['gain']!=100]
        if 'timeline' in p:
            edits=timeline.compile_edits(self,p,media_only=True)
        edits=[x for x in edits if self.frames(x['start'])<b and self.frames(x['end'])>a]
        check(len(edits)<=100,'한 번에 미디어 편집을 100구간까지 조립할 수 있습니다.')
        intervals=[]
        cursor=a
        for c in edits:
            i,j=max(a,self.frames(c['start'])),min(b,self.frames(c['end']))
            if i>=j: continue
            if cursor<i: intervals.append((cursor,i,{}))
            intervals.append((i,j,c))
            cursor=j
        if cursor<b: intervals.append((cursor,b,{}))
        args=['-i',self.FILES[p['base']]]
        width,height=self.size
        graph=[]
        vs=[]; aud=[]
        for ix,(i,j,c) in enumerate(intervals):
            offset=i-self.frames(c.get('start',0))
            video_start=c.get('videoFrame',0 if c.get('clip') else self.frames(c.get('start',0)))+offset
            audio_start=c.get('audioFrame',0 if c.get('music') else self.frames(c.get('start',0)))+offset
            v='[0:v]'; audio='[0:a]' if self.audio[p['base']] else 'anullsrc=r=48000:cl=stereo,'
            if c.get('clip'):
                v=f'[{len(args)//2}:v]'
                args+=['-i',self.asset(c['clip'],'clip')]
                v+=f'fps={self.FPS},scale={width}:{height}:force_original_aspect_ratio=decrease,pad={width}:{height}:(ow-iw)/2:(oh-ih)/2,tpad=stop_mode=clone:stop_duration={self.sec(j-i+video_start)},'
            if c.get('music'):
                audio=f'[{len(args)//2}:a]'
                args+=['-i',self.asset(c['music'],'music')]
            start=video_start
            if c.get('black'):
                start=0
                v=f'color=black:size={width}x{height}:rate={self.FPS},'
            graph.append(f'{v}trim=start_frame={start}:end_frame={start+j-i},setpts=PTS-STARTPTS,setsar=1,format=yuv420p[v{ix}]')
            t=self.sec(audio_start)
            graph.append(f"{audio}aresample=48000,aformat=channel_layouts=stereo,apad,atrim=start={t}:duration={self.sec(j-i)},asetpts=N/SR/TB,volume={c.get('gain',100)/100}[a{ix}]")
            vs.append(f'[v{ix}]');aud.append(f'[a{ix}]')
        size=len(vs)
        graph+=[''.join(vs)+f'concat=n={size}:v=1:a=0,settb=1/{self.FPS.numerator},setpts=N*{self.FPS.denominator}[v]',
                ''.join(aud)+f'concat=n={size}:v=0:a=1[a]']
        dest=self.DATA/'renders'
        dest.mkdir(exist_ok=True,parents=True)
        name=('clip' if span else 'render')+datetime.now().strftime('-%Y%m%d-%H%M%S-%f')
        with TemporaryDirectory(dir=dest) as temp:
            path=Path(temp)/'preview.mp4'
            ff([*args,'-filter_complex',';'.join(graph),'-map','[v]','-map','[a]','-r',str(self.FPS),'-c:v','libx264',
                '-preset','veryfast','-threads','3','-crf','16','-c:a','aac','-b:a','192k','-movflags','+faststart',path],240)
            streams=probe(path)
            v=streams['video']
            check(int(v['nb_frames'])==b-a and Fraction(v['avg_frame_rate'])==self.FPS and (v['width'],v['height'])==self.size,'프레임 수, 해상도 또는 재생 속도가 맞지 않습니다.')
            check(abs(float(streams['audio']['duration'])-self.sec(b-a))<0.055,'영상과 소리 길이가 맞지 않습니다.')
            ff(['-xerror','-i',path,'-f','null','-'])
            expected=[round(s['start']-self.sec(a),6) for s in self.SHOTS[1:] if a<self.frames(s['start'])<b]
            signals=quality.inspect(path,expected=expected)
            qa=dict(signals=signals,start=a,end=b,frames=b-a,seconds=self.sec(b-a),streams=streams,decode='pass',base=p['base'],edits=edits)
            (dest/(name+'.json')).write_text(json.dumps(qa,ensure_ascii=False,indent=2))
            path.replace(dest/(name+'.mp4'))
        return dict(file=name+'.mp4',signals=signals,seconds=self.sec(b-a),frames=b-a)

    def attach(self,kind,suffix,body):
        check(kind in TYPES and suffix in TYPES[kind],'지원하지 않는 파일 형식입니다.')
        key=hashlib.sha256(body).hexdigest()+'.'+suffix
        folder=self.DATA/'assets'
        folder.mkdir(exist_ok=True,parents=True)
        with TemporaryDirectory(dir=folder) as tmp:
            pf=Path(tmp)/key
            pf.write_bytes(body)
            if kind=='ref':
                with Image.open(pf) as im:
                    check(im.format in ('JPEG','PNG') and im.width*im.height<=42000000,'PNG 또는 JPEG를 선택하세요.')
                    im.verify()
            else:
                info=probe(pf)
                check(('audio' if kind=='music' else 'video') in info,'선택한 자료에서 필요한 트랙을 찾지 못했습니다.')
            if not (folder/key).exists(): pf.replace(folder/key)
        return dict(key=key)

    @lru_cache(maxsize=2)
    def playable(self,key):
        path=self.FILES[key]
        if path.suffix.lower()!='.mkv':
            return path
        # WebKit cannot decode Matroska. Only preview uses a local proxy.
        folder=self.DATA/'preview'
        folder.mkdir(parents=True,exist_ok=True)
        proxy=folder/(projects.digest(path)+'.mp4')
        if not proxy.is_file():
            with TemporaryDirectory(dir=folder) as tmp:
                out=Path(tmp)/'preview.mp4'
                ff(['-i',path,'-map','0:v:0','-map','0:a:0?','-c:v','libx264','-pix_fmt','yuv420p',
                    '-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-preset','veryfast','-threads','3',
                    '-c:a','aac','-movflags','+faststart',out],600)
                out.replace(proxy)
        return proxy

    def sketch_frame(self,key,n):
        check(0<=n<2**40,'스케치')
        if key in self.BASES:
            check(n<self.N,'스케치')
            path=self.FILES[key]
        else:
            path=self.asset(key,'clip')
            check(path,'스케치')
        with DECODERS:
            data=ff(['-ss',max(0,self.sec(n)-0.001),'-i',path,'-frames:v','1','-vf',
                     "scale='min(iw,1920)':'min(ih,1920)':force_original_aspect_ratio=decrease",
                     '-f','image2pipe','-vcodec','png','-'],20)
        check(data,'프레임을 읽을 수 없습니다.')
        return data

    def recovery(self,payload=None):
        path=runtime.DATA/'drafts'/(self.DATA.name+'.json')
        with LOCK:
            if payload is None:
                if not path.is_file() or path.is_symlink():return {}
                data=json.loads(path.read_text(encoding='utf8'))
                check(data['source']==self.HASH,'스케치')
                return data
            check(payload.get('version')==self.latest(),'다른 창에서 저장했습니다. JSON을 따로 내려받고 새로고침하세요.')
            if payload.get('clear'):
                path.unlink(missing_ok=True)
                return {}
            # Applied drawings and the open canvas recover together. Do not
            # require unrelated text fields to be complete during autosave.
            state=payload['state']
            check(state['source']==self.HASH,'스케치')
            sketches.validate(self,state)
            if payload.get('draft'):
                sketches.validate(self,{'sketches':[payload['draft']]},draft=True)
            path.parent.mkdir(parents=True,exist_ok=True)
            with TemporaryDirectory(dir=path.parent) as folder:
                tmp=Path(folder)/'draft.json'
                tmp.write_text(json.dumps(dict(payload,source=self.HASH),ensure_ascii=False),encoding='utf8')
                tmp.replace(path)
            return {}

    def request_templates(self):
        path=runtime.DATA/'requests'/(self.DATA.name+'.json')
        try:
            values=json.loads(path.read_text(encoding='utf8'))
        except (OSError,ValueError):
            return {}
        if not isinstance(values,dict):return {}
        return {k:v for k,v in values.items() if (k in changes.STAGES or k=='all')
                and isinstance(v,str) and len(v)<=4000}

    def save_request(self,stage,text):
        check(isinstance(stage,str) and (stage in changes.STAGES or stage=='all')
              and isinstance(text,str) and len(text)<=4000,'파일이나 입력값을 확인하세요.')
        # Preferences stay on this machine, separate from shared exports and edit history.
        with LOCK:
            values=self.request_templates()
            if values.get(stage)==text:return {}
            values[stage]=text
            path=runtime.DATA/'requests'/(self.DATA.name+'.json')
            path.parent.mkdir(parents=True,exist_ok=True)
            tmp=path.with_suffix('.'+secrets.token_hex(8)+'.tmp')
            try:
                tmp.write_text(json.dumps(values,ensure_ascii=False),encoding='utf8')
                tmp.replace(path)
            finally:tmp.unlink(missing_ok=True)
            return {}

    def workspace(self, settings=None):
        path=runtime.DATA/'workspace'/(self.DATA.name+'.json')
        if settings is None:
            try:return json.loads(path.read_text(encoding='utf8'))
            except (OSError,ValueError):return {}
        with LOCK:
            check(isinstance(settings,dict) and type(settings.get('advanced'))==bool and
                  isinstance(settings.get('presets'),dict) and len(settings['presets'])<=24 and
                  all(0<len(n)<=60 and isinstance(v,list) and len(v)<=len(sketches.KEEP)
                      and all(k in sketches.KEEP for k in v) for n,v in settings['presets'].items()),
                  '파일이나 입력값을 확인하세요.')
            path.parent.mkdir(parents=True,exist_ok=True)
            with TemporaryDirectory(dir=path.parent) as tmp:
                f=Path(tmp)/'settings.json'
                f.write_text(json.dumps(dict(advanced=settings['advanced'],presets=settings['presets'])),encoding='utf8')
                f.replace(path)
            return {}

    def project_data(self):
        with LOCK:
            stamp=self.latest()
            state=json.loads((self.DATA/'exports'/stamp/'edit.json').read_text(encoding="utf-8")) if stamp else self.INITIAL
            self.validate(state)
            manifest=self.DATA/'exports'/stamp/'changes.json'
            stored=preferences.read(self.DATA/'desk-v1.json')
            return dict(deskRules=dict(rules=stored.get('rules',''),style=stored.get('style',{})),workspace=self.workspace(),requests=self.request_templates(),delta=changes.read_manifest(manifest) if stamp else None,capsuleCheck=bool(planning.capsule_paths(self)),units=self.units,unitSource=self.plan_source,topics=self.topics,models=planning.MODELS,
                        options=planning.CHOICES,settings=self.settings,name=self.name,root=str(self.PROJECT),kind=self.kind,output=str(self.DATA),
                        importName=self.PROJECT.name if self.PROJECT.is_relative_to(runtime.DATA/'imports') else '',
                        saveRoot=str(self.save_root or ''),fps=float(self.FPS),size=self.size,shots=self.SHOTS,refs=self.REFS,bases=self.BASES,state=state,version=stamp,duration=self.SHEET['duration'],
                        rules=RULES,labels=FIELDS,initial=self.INITIAL,versions=self.versions(),adapt=(self.INTENT.get('adapt') or []),
                        brief=(self.DATA/'HANDOFF.md').read_text(encoding="utf-8") if stamp else '')

    @lru_cache(maxsize=12)
    def waveform(self,key):
        import array
        path=self.FILES[key] if key in self.BASES else self.asset(key,'music')
        if key in self.BASES and not self.audio[key]: return []
        with DECODERS:
            raw=ff(['-i',path,'-vn','-ac','1','-ar','2000','-t','7200','-f','s16le','-'])
        signal=array.array('h',raw)
        step=max(1,len(signal)//6000)
        peaks=[max(map(abs,signal[i:i+step])) for i in range(0,len(signal),step)]
        maximum=max(peaks,default=0) or 1
        return {'samples':[round(100*(x/maximum)**0.62) for x in peaks],'duration':len(signal)/2000}

    @lru_cache(maxsize=60)
    def source_frame(self,n):
        # Seek just inside the preceding frame interval to decode the requested frame.
        ts=max(0,self.sec(n)-0.001)
        with DECODERS:
            return ff(['-ss',ts,'-i',self.FILES['original'],'-frames:v','1','-vf','scale=800:-2',
                   '-q:v','3','-f','image2pipe','-vcodec','mjpeg','-'],15)

class Local(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def headers_for(self,status,kind,length):
        self.send_response(status)
        self.send_header('Content-Type',kind)
        self.send_header('Content-Length',str(length))
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy','no-referrer')
        ipc="connect-src 'self' ipc: http://ipc.localhost; " if getattr(self.server,'desktop',False) else ''
        self.send_header('Content-Security-Policy',ipc+"default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; form-action 'none'")
    def send(self,obj,status=200,kind='application/json'):
        data=obj if isinstance(obj,bytes) else json.dumps(obj,ensure_ascii=False).encode()
        self.headers_for(status,kind,len(data))
        self.end_headers()
        self.wfile.write(data)
    def media(self,path):
        size=path.stat().st_size
        start,end=0,size-1
        header=self.headers.get('Range','')
        if header:
            m=re.fullmatch(r'bytes=(\d*)-(\d*)',header)
            if not m: return self.send({},416)
            if not m[1]: start=max(0,size-int(m[2]))
            else: start=int(m[1]);end=min(end,int(m[2] or end))
            if start>end: return self.send({},416)
        mime=mimetypes.guess_type(path.name)[0] or 'application/octet-stream'
        self.headers_for(206 if header else 200,mime,end-start+1)
        self.send_header('Accept-Ranges','bytes')
        if header: self.send_header('Content-Range',f'bytes {start}-{end}/{size}')
        self.end_headers()
        with path.open('rb') as f:
            f.seek(start)
            left=end-start+1
            while left:
                block=f.read(min(left,65536))
                if not block: break
                self.wfile.write(block)
                left-=len(block)
    def route(self):
        if self.path==control.ROUTE:return control.dispatch(self)
        u=urlsplit(self.path)
        check(self.headers.get('Host')==self.server.host and u.path.startswith(self.server.prefix),'편집기 주소를 확인하세요.')
        route=u.path[len(self.server.prefix):]
        q={k:v[0] for k,v in parse_qs(u.query).items()}
        token='default'
        if '/' in route:
            token,route=route.split('/',1)
            check(token in self.server.projects,'다시 열어 주세요.')
        ctx=self.server.projects[token]
        if self.command=='GET':
            if route=='':
                html=(HERE/'studio.html').read_bytes()
                if q.get('lang') in runtime.LANGS:
                    html=html.replace(b'src="locale.js"',b'src="locale.js?lang='+q['lang'].encode()+b'"')
                return self.send(html,kind='text/html; charset=utf-8')
            if route in ('desk-context.js','desk.js','desk.css','workspace.js','workspace.css','editions.js','editions.css','finishing.js','finishing.css','analysis.js','analysis.css','workflow.js','workflow.css','review.js','review.css','preferences.js','preferences.css','agent.js','agent.css','studio.css','sketch.css','editor.js','remix.js','remix.css','sketch.js','artboard.js','requests.js','studio.js','production.js','tools.js','i18n.js','drop.js'):
                return self.send((HERE/route).read_bytes(),kind=('text/css' if route.endswith('css') else 'text/javascript')+'; charset=utf-8')
            if route=='wave':
                return self.send(ctx.waveform(q['key']))
            if route=='locale.js':
                prefs=preferences.settings()
                script=runtime.locale_script(self.headers.get('Accept-Language',''),q.get('lang') or prefs.get('language'))
                script+=('const USER_PREFS='+json.dumps(prefs)+';').encode()
                return self.send(script,kind='text/javascript; charset=utf-8')
            if route=='data':
                if ctx is None: return self.send({'empty':True,'reason':self.server.reason})
                return self.send(dict(ctx.project_data(),lastFrame=preferences.session(ctx),home=self.server.prefix))
            if route=='version':
                check(q['id'] in ctx.versions(),'편집 기록을 찾을 수 없습니다.')
                return self.send(json.loads((ctx.DATA/'exports'/q['id']/'edit.json').read_text(encoding="utf-8")))
            if route=='selection-preview':
                parent=selection.request_path(ctx,q['version'],q['token']).parent
                name=q['name']
                selection.require(re.fullmatch('[0-9]+-(before|after)-preview[.]png',name))
                path=parent/name
                selection.require(path.is_file() and not path.is_symlink())
                return self.media(path)
            if route=='analysis-media':
                root,_=workflow.analysis_location(ctx,q.get('id',''))
                name=q['name']
                path=analysis_store.data_path(root,name)
                check(analysis_store.TYPES[path.suffix.lower()[1:]] in ('image','video','audio'),analysis_store.INVALID)
                return self.media(path)
            if route=='media':
                key=q['key']
                if key in ctx.FILES: return self.media(ctx.playable(key))
                if re.fullmatch(r's[0-9]+',key) and 1<=int(key[1:])<=len(ctx.SHOTS):
                    shot=ctx.SHOTS[int(key[1:])-1]
                    return self.send(ctx.source_frame(ctx.frames((shot['start']+shot['end'])/2)),kind='image/jpeg')
                asset=ctx.asset(key,q.get('type','ref'))
                if q.get('type')=='clip':
                    proxy=ctx.DATA/'preview'/('patch-'+key)
                    if proxy.is_file() and not proxy.is_symlink():asset=proxy
                return self.media(asset)
            if route=='edition-thumb':
                return self.send(editions.thumbnail(ctx,q['key'],int(q['n']),q.get('other')),kind='image/jpeg')
            if route=='sketch-frame':
                return self.send(ctx.sketch_frame(q.get('key','source'),int(q['n'])),kind='image/png')
            if route=='sketch-draft':return self.send(ctx.recovery())
            if route=='change-items':return self.send(selection.outline(ctx,q['id'],q['stage']))
            if route=='changes':
                check(q['id'] in ctx.versions(),'편집 기록을 찾을 수 없습니다.')
                path=ctx.DATA/'exports'/q['id']/'changes.json'
                return self.send(changes.read_manifest(path))
            if route=='frame':
                t=float(q['t'])
                check(0<=t<=ctx.SHEET['duration'],'재생 시각이 잘못되었습니다.')
                jpg=ctx.source_frame(min(ctx.frames(t),ctx.N-1))
                return self.send(jpg,kind='image/jpeg')
            if route=='preview':
                check(re.fullmatch(r'(clip|render)-\d{8}-\d{6}-\d{6}\.mp4',q['key']),'영상을 찾을 수 없습니다.')
                return self.media(ctx.DATA/'renders'/q['key'])
        else:
            check(self.headers.get('Origin')=='http://'+self.server.host and self.headers.get('X-REA')=='local','로컬 편집기에서만 저장할 수 있습니다.')
            size=int(self.headers.get('Content-Length','0'))
            if route=='drop':
                if getattr(self.server,'desktop',False): return self.send({},404)
                root=drop.receive(self.rfile,size,int(q['header']))
                return self.send({'root':root})
            check(0<size<=(150*1024**2 if route=='attach' else 24*1024**2),'파일 용량을 확인하세요. 첨부 한도는 150MB입니다.')
            body=self.rfile.read(size)
            if route=='attach': return self.send(ctx.attach(q['kind'],q['suffix'],body))
            if route=='recipe-zip':return self.send(recipes.unpack(body))
            d=json.loads(body)
            if route=='editions':
                check(ctx is not None,'다시 열어 주세요.')
                with LOCK: result=editions.dispatch(ctx,d)
                return self.send(result)
            if route=='analysis-data':
                check(ctx is not None,analysis_store.INVALID)
                return self.send(workflow.analysis_action(ctx,d))
            if route=='desk':
                import desk
                check(ctx is not None and isinstance(d,dict),'다시 열어 주세요.')
                return self.send(desk.dispatch(ctx,d))
            if route=='workflow':
                with LOCK: result=workflow.dispatch(ctx,d,probe)
                return self.send(result)
            if route=='preferences':return self.send(preferences.settings(d))
            if route=='session' and ctx:return self.send(preferences.session(ctx,d['frame']))
            if route=='export-keys':return self.send(preferences.export_keys(d['keys']))
            if route in ('control-enable','control-wait','control-answer','control-disable'):
                check(ctx is not None and isinstance(d,dict),'control')
                return self.send(self.server.control.editor(token,route,d))
            if route=='sketch-draft':return self.send(ctx.recovery(d))
            if route=='finishing':
                return self.send(finishing.dispatch(ctx,d,probe,ff))
            if route=='deliveries':
                return self.send(deliveries.dispatch(ctx,d,probe,ff))
            if route=='review':return self.send(reviewflow.dispatch(ctx,d,probe))
            if route=='canvas-request':
                return self.send(selection.focus(ctx,d['version'],'sketch',[],d.get('items',[]),d.get('scope'),d.get('task'),delta_only=d.get('delta') is True))
            if route=='workspace':return self.send(ctx.workspace(d))
            if route=='select-changes':return self.send(selection.focus(ctx,d['version'],d['stage'],d['indices']))
            if route=='request-template':return self.send(ctx.save_request(d.get('stage'),d.get('text')))
            if route=='capsule-check':return self.send(planning.capsule_check(ctx))
            if route=='recipe-library':return self.send(editions.recipe_library(ctx,d.get('base'),runtime.language(self.headers.get('Accept-Language',''),self.headers.get('X-REA-Language'))))
            if route=='recipes':return self.send(recipes.catalog(d.get('root')))
            if route=='recipe-read':return self.send(recipes.load(d['path']))
            if route=='recipe-save':return self.send(recipes.save(d['recipe']))
            if route in ('dry-run','prompts'):
                ctx.validate(d['state'])
                report=planning.preview(ctx,d['state'],runtime.language(self.headers.get('Accept-Language',''),self.headers.get('X-REA-Language')))
                if route=='prompts':
                    if d.get('only'):
                        report['jobs']=[x for x in report['jobs'] if x['id'] in d['only']]
                        check(report['jobs'],'생성 단위')
                        report['calls']=sum(x['calls'] for x in report['jobs'])
                    return self.send(dict(path=planning.export(ctx,report)))
                report.pop('_drawings',None)
                return self.send(report)
            if route=='browse': return self.send(projects.browse(d.get('path','')))
            if route=='quit':
                self.server.control.close()
                self.send({'ok':True})
                threading.Thread(target=self.server.shutdown,daemon=True).start()
                return
            if route=='scan':
                return self.send(dict(options=[label for label,_ in projects.list_options(d['root'])]))
            if route in ('open','resume-project','sample-project','reload-analysis'):
                dest=None
                if route=='open':
                    options=projects.list_options(d['root'])
                    check(0<=d['index']<len(options) and options[d['index']][0]==d['label'],'목록이 바뀌었습니다. 다시 확인하세요.')
                    dest=projects.directory(d['saveRoot']) if d.get('saveRoot') else None
                    option=options[d['index']][1]
                elif route=='sample-project':
                    movie=HERE/'Sail-edit.mp4'
                    if not movie.is_file():movie=HERE.parent/'i18n/assets/sample/Sail-edit.mp4'
                    option=(movie.parent,None,movie)
                elif route=='reload-analysis':
                    option=(ctx.PROJECT,ctx.PKG,ctx.FILES['original'])
                    dest=ctx.save_root
                else:
                    row=next((x for x in workflow.environment()['recent'] if x['id']==d['id'] and x['save']==d['save']),None)
                    check(row,reviewflow.STALE)
                    target=Path(row['target'])
                    root=projects.directory(row['root'])
                    check(target.is_dir() or target.is_file(),reviewflow.STALE)
                    option=(root,target,None) if target.is_dir() else (root,None,target)
                    dest=projects.directory(row['save']) if row['save'] else None
                new=Project(option,dest)
                if route=='resume-project':check(new.HASH==row['source'] and new.DATA.name==row['id'],reviewflow.STALE)
                new.project_data()
                target=secrets.token_hex(10)
                self.server.control.close()
                self.server.projects[target]=new
                return self.send({'url':self.server.prefix+target+'/'})
            if route=='save': return self.send(ctx.save(d['state'],d['version'],runtime.language(self.headers.get('Accept-Language',''),self.headers.get('X-REA-Language'))))
            if route=='render':
                check(RENDER.acquire(False),'이미 다른 영상을 조립 중입니다.')
                try: return self.send(ctx.render(d['state'],d.get('span')))
                finally: RENDER.release()
            if route=='export-json' and getattr(self.server,'desktop',False):
                ctx.validate(d['state'])
                folder=ctx.DATA/'downloads'
                folder.mkdir(parents=True,exist_ok=True)
                path=folder/('edit-'+datetime.now().strftime('%Y%m%d-%H%M%S-%f')+'.json')
                with path.open('x',encoding='utf-8') as f:
                    json.dump(d['state'],f,ensure_ascii=False,indent=2)
                return self.send({'path':str(path)})
            if route=='validate':
                ctx.validate(d['state'])
                return self.send(d['state'])
        self.send({},404)
    def do_GET(self):
        try: self.route()
        except (BrokenPipeError,ConnectionResetError): pass
        except Exception as e:
            lang=runtime.language(self.headers.get('Accept-Language',''),self.headers.get('X-REA-Language'))
            msg=runtime.translate('파일이나 입력값을 확인하세요.',lang)
            if isinstance(e,ValueError):
                msg=runtime.translate(str(e),lang)
                layer=re.fullmatch(r'(#[0-9]+) / (#[0-9]+) · 스케치 데이터를 확인하세요[.]',str(e))
                if layer:
                    msg=(runtime.translate('스케치',lang)+' '+layer[1]+' · '+
                         runtime.translate('수정 사항',lang)+' '+layer[2]+' · '+
                         runtime.translate('표시한 영역을 확인한 뒤 다시 저장하세요.',lang))
                for key in ('을 읽을 수 없습니다.','설정을 확인하세요.','변경 내용을 적어 주세요.','초에 바꿀 내용이나 첨부 파일을 추가하세요. 빈 구간은 삭제하세요.'):
                    if lang!='ko' and msg.endswith(key):
                        field=msg[:-len(key)].removeprefix('전체 설정에서 ').strip()
                        msg=runtime.translate(field,lang)+' · '+runtime.translate(key,lang)
            elif isinstance(e,PermissionError):
                msg=runtime.translate('폴더 경로 또는 접근 권한을 확인하세요.',lang)
            self.send({'error':msg},400)
    do_POST=do_GET

def server(selection=None,resume=False):
    http=ThreadingHTTPServer(('127.0.0.1',0),Local)
    http.host='127.0.0.1:'+str(http.server_port)
    http.prefix='/'+secrets.token_hex(18)+'/'
    default=Project(selection) if selection else None
    http.control=control.Control(http.server_port)
    http.reason=''
    if not default and resume:
        try:
            recent=preferences.recent(projects)
            if recent:default=Project(*recent)
        except Exception as exc:
            http.reason=str(exc)
    http.projects={'default':default}
    return http

if __name__=='__main__':
    runtime.run(server,projects)
