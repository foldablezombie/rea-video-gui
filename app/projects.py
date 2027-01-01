"""Read only the chosen project and media. No source folder writes."""
from fractions import Fraction
from pathlib import Path
import hashlib
import sys
import unicodedata
import json
import re
import subprocess
import yaml
import runtime
import planning

VIDEO = {'.mp4','.mov','.m4v','.webm','.mkv'}
def browse(name):
    import os,sys
    path=directory(name) if name else Path.home()
    roots=[Path.home()]
    if sys.platform=='win32':
        roots.extend(Path(d) for d in os.listdrives())
    else:
        roots.append(Path('/'))
    try:
        folders=sorted((p for p in path.iterdir() if not p.name.startswith('.') and p.is_dir()),key=lambda p:p.name.casefold())
    except PermissionError as e:
        raise ValueError('폴더 접근 권한이 없습니다.') from e
    return dict(path=str(path),parent=str(path.parent),roots=[str(p) for p in roots],
                folders=[p.name for p in folders],videos=[p.name for p in files(path)],sep=os.sep)

def directory(name):
    if not name.strip(): raise ValueError('폴더를 선택하세요.')
    # A dropped directory can end with spaces or quotes on POSIX.
    raw=Path(name)
    root=(raw if raw.is_absolute() and raw.is_dir() else Path(name.strip().strip('"')).expanduser()).resolve()
    if not root.is_dir(): raise ValueError('폴더 경로 또는 접근 권한을 확인하세요.')
    return root

def files(root):
    if not root.is_dir() or root.is_symlink(): return []
    return sorted(p for p in root.iterdir() if p.suffix.lower() in VIDEO
                  and not p.name.startswith('.') and not p.is_symlink() and p.is_file())

def candidates(root):
    # A selected package/ under a remake belongs to that project.
    if root.name=='package' and (root/'VIDEO.md').is_file() and (root.parent/'work/ref.json').is_file():
        root=root.parent
    def options(p):
        if (p/'package/VIDEO.md').is_file(): return [(p, p/'package', None)]
        if (p/'VIDEO.md').is_file(): return [(p,p,None)]
        for sub in ('output/flow','flow','out','output'):
            if (p/sub).resolve().is_relative_to(p):
                found=files(p/sub)
                if found: return [(p,None,f) for f in found]
        return [(p,None,f) for f in files(p)]
    result=options(root)
    if not any(pkg for _,pkg,_ in result):
        for child in sorted(root.iterdir()):
            if child.name.startswith('.') or child.is_symlink() or not child.is_dir(): continue
            if (child/'package/VIDEO.md').is_file() or (child/'VIDEO.md').is_file() or (child/'output/flow/timeline.json').is_file():
                result+=options(child)
    if not result:
        raise ValueError('이 폴더에서 VIDEO.md 또는 동영상을 찾지 못했습니다. 영상이 들어 있는 폴더를 선택하세요.')
    return result

def list_options(path):
    source=Path(path.strip().strip('"')).expanduser()
    if source.is_absolute() and source.is_file() and source.suffix.lower() in VIDEO:
        source=source.resolve()
        return [(source.name,(source.parent,None,source))]
    root=directory(path)
    def label(p,pkg,movie):
        prefix=p.name if not p.is_relative_to(root) or p==root else str(p.relative_to(root))
        return prefix+(' · REA Video' if pkg else ' / '+str(movie.relative_to(p)))
    return [(label(*o),o) for o in candidates(root)]

def read_yaml(path):
    return yaml.safe_load(path.read_text(encoding='utf-8').split('---',2)[1])

def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()

def require_local(root,path):
    if not path.resolve().is_relative_to(root): raise ValueError('프로젝트 밖으로 연결된 파일은 불러올 수 없습니다.')
    return path

def check_media(path):
    proc=runtime.process([runtime.tool('ffprobe'),'-v','error','-protocol_whitelist','file,pipe','-show_entries',
                         'stream=codec_name,codec_type,width,height,nb_frames,duration,avg_frame_rate,r_frame_rate:format=duration',
                         '-of','json',path],capture_output=True,timeout=25)
    if proc.returncode: raise ValueError(f'{path.name}을 읽을 수 없습니다.')
    result=json.loads(proc.stdout)
    streams={s['codec_type']:s for s in result['streams']}
    v=streams.get('video')
    if not v: raise ValueError('영상 트랙이 없습니다.')
    duration=float(v.get('duration') or result['format']['duration'])
    fps=Fraction(v['avg_frame_rate'] if v.get('avg_frame_rate') not in ('0/0','0/1',None) else v['r_frame_rate'])
    if not (duration>0 and 0<fps<=1000): raise ValueError('재생 시간이나 프레임 속도를 확인하세요.')
    return v,duration,fps,'audio' in streams

def history_folder(base, root, source, digest):
    # Preserve the 0.1 identity. Finder and WebKit can spell the very same
    # macOS directory in different Unicode forms. Never conflate distinct files.
    def key(directory, item):
        identity = f"{directory}|{item}|{digest}"
        return base / hashlib.sha256(identity.encode()).hexdigest()[:14]

    exact = key(root, source)
    if sys.platform != 'darwin':
        return exact
    candidates = [exact]
    preferred = exact
    for form in ('NFD', 'NFC'):
        directory = Path(unicodedata.normalize(form, str(root)))
        item = directory / source.relative_to(root)
        try:
            if not directory.samefile(root) or not item.samefile(source):
                continue
        except OSError:
            continue
        alt = key(directory, item)
        candidates.append(alt)
        if form == 'NFD':
            preferred = alt
    for path in candidates:
        if (path/'HANDOFF.md').is_file():
            return path
    return next((p for p in candidates if p.is_dir()), preferred)


def initialize(self,selection,home,rules,save_root=None):
    root,pkg,movie=selection
    self.PROJECT=root
    self.PKG=pkg
    sheet_path=root/'work/ref.json'
    self.info=[]
    self.INTENT={}
    self.FILES={}
    self.REFS={}
    self.BASES={}
    self.SHOTS=[]
    self.audio={}
    self.name=root.name
    self.kind='영상'
    self.save_root=save_root
    if pkg:
        meta=read_yaml(require_local(root,pkg/'VIDEO.md'))
        if meta.get('videomd')!=1: raise ValueError('지원되는 VIDEO.md 버전은 1입니다.')
        source=meta['source']
        movie=pkg/Path(source.get('file','ref.mp4')).name
        if not movie.is_file():
            movie=next((m for m in files(pkg) if source.get('sha256')==digest(m)),None)
            if not movie: raise ValueError('분석 폴더에서 VIDEO.md와 일치하는 원본 영상을 찾지 못했습니다.')
        self.kind='REA Video'
        self.info.append(f'- VIDEO.md  `{pkg/"VIDEO.md"}`')
        intent=require_local(root,pkg/'remake/intent.yaml')
        if intent.is_file(): self.INTENT=yaml.safe_load(intent.read_text(encoding="utf-8")) or {}
    else:
        self.name=movie.stem
    self.FILES['original']=require_local(root,movie)
    self.HASH=digest(movie)
    v,duration,self.FPS,audio=check_media(movie)
    self.N=round(duration*self.FPS)
    self.size=(v['width'],v['height'])
    self.SHEET={'duration':round(duration,3)}
    if pkg:
        if source.get('sha256') and source['sha256']!=self.HASH: raise ValueError('분석과 원본 영상이 일치하지 않습니다.')
        sheet=None
        if require_local(root,sheet_path).is_file():
            sheet=json.loads(sheet_path.read_text(encoding="utf-8"))
            if sheet['package']['source']['sha256']!=self.HASH: raise ValueError('컷 목록과 영상이 일치하지 않습니다.')
            self.info.append(f'- Cuts  `{sheet_path}`')
        # Related video and image assets are optional. Resolve only project-local paths.
        for folder in (root/'out',root/'output',*(p/'output' for p in sorted(root.iterdir()) if p.is_dir() and not p.is_symlink() and not p.name.startswith('.'))):
            if not folder.resolve().is_relative_to(root):continue
            for candidate in files(folder):
                if candidate==movie or 'compare' in candidate.stem.lower():continue
                try:
                    info,dur,rate,has_audio=check_media(candidate)
                except (KeyError,ValueError,subprocess.TimeoutExpired):
                    continue
                if (info['width'],info['height'])!=self.size or rate!=self.FPS or round(dur*rate)!=self.N:continue
                key='v'+hashlib.sha256(str(candidate.relative_to(root).as_posix()).encode()).hexdigest()[:12]
                self.BASES[key]=candidate.name
                self.FILES[key]=candidate
                self.audio[key]=has_audio
        for folder in (root/'keyframes',pkg/'remake/refs'):
            if folder.is_dir() and folder.resolve().is_relative_to(root):
                for image in sorted(folder.iterdir()):
                    if image.is_file() and not image.is_symlink() and image.suffix.lower() in ('.jpg','.jpeg','.png','.webp'):
                        key='k'+hashlib.sha256(image.relative_to(root).as_posix().encode()).hexdigest()[:12]
                        self.FILES[key]=image
                        self.REFS[key]=image.stem
        for i in range(1,int(meta['shots'])+1):
            md=require_local(root,pkg/f'video/shots/{i:02}.md')
            if not md.is_file(): md=require_local(root,pkg/f'video/shots/{i:03}.md')
            text=md.read_text(encoding="utf-8") if md.is_file() else ''
            shot=sheet['shots'][i-1] if sheet else read_yaml(md)
            a,b=(shot['start'],shot['end']) if sheet else shot['time']
            desc=re.search(r'^- Picture: (.+)',text,re.M)
            seen=desc[1] if desc else shot.get('seen','')
            label=shot.get('title') or seen[:34] or f'#{i:02}'
            self.SHOTS.append(dict(id=i,title=label,start=a,end=b,camera=shot.get('camera',''),seen=seen))
            detail=dict(shot)
            if text:
                try:
                    meta_shot=read_yaml(md)
                    if isinstance(meta_shot,dict):detail={**meta_shot,**detail}
                except (IndexError,yaml.YAMLError):pass
            # Normalize dates and YAML scalars before crossing the JSON boundary.
            self.SHOTS[-1]['detail']=json.loads(json.dumps(detail,default=str))
            self.SHOTS[-1]['description']=text.split('---',2)[-1].strip()[:16000]
            thumb=require_local(root,pkg/f'shots/shot_{i:03}_first.jpg')
            if thumb.is_file(): self.FILES[f's{i}']=thumb
    else:
        timeline=require_local(root,movie.parent/'timeline.json')
        if timeline.is_file():
            rows=json.loads(timeline.read_text(encoding="utf-8"))
            if isinstance(rows,list) and rows and all(isinstance(r,dict) and {'start','duration'}<=r.keys() for r in rows):
                if abs(rows[-1]['start']+rows[-1]['duration']-duration)<.06:
                    self.kind='타임라인'
                    self.info.append(f'- Cuts  `{timeline}`')
                    for i,r in enumerate(rows,1):
                        self.SHOTS.append(dict(id=i,title=r.get('title') or f'#{i:02}',start=r['start'],
                            end=min(self.SHEET['duration'],round(r['start']+r['duration'],3)),camera='',seen=r.get('description','')))
    if not self.SHOTS:
        self.SHOTS.append(dict(id=1,start=0,end=self.SHEET['duration'],title=movie.stem,seen='',camera=''))
    if any(not 0<=s['start']<s['end']<=self.SHEET['duration']+.001 for s in self.SHOTS):
        raise ValueError('컷의 시간 범위가 영상 길이와 맞지 않습니다.')
    self.BASES['source']=movie.name
    self.FILES['source']=movie
    self.audio['source']=audio
    base = save_root/'rea-video-gui' if save_root else home/'projects'
    self.DATA = history_folder(base,root,pkg or movie,self.HASH)
    swaps=[]
    for i,x in enumerate(self.INTENT.get('swaps') or []):
        ref=''
        filename=Path(x.get('image') or '').name
        if filename:
            options=[root/'in'/filename,pkg/filename,pkg/'remake/refs'/filename]
            raw=Path(x['image'])
            options.append(raw if raw.is_absolute() else pkg/raw)
            for candidate in options:
                if candidate.resolve().is_relative_to(root) and candidate.is_file() and candidate.suffix.lower() in ('.png','.jpeg','.jpg','.webp'):
                    ref=f'cast{i}'
                    self.FILES[ref]=candidate
                    self.REFS[ref]=x.get('to') or candidate.stem
                    break
        swaps.append({'from':x.get('from',''),'to':x.get('to',''),'ref':ref})
    import workflow
    workflow.load_analysis(self)
    planning.load(self)
    self.INITIAL=dict(production=self.settings.copy(),schema='rea-video-gui/0.1',source=self.HASH,base=next(iter(self.BASES)),swaps=swaps,
                      rules={k:{'mode':'유지','text':''} for k in rules},memo='',cuts=[])
