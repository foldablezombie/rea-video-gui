"""Inspect local REA analysis packages without executing or rewriting their contents."""
import json
import re
import os
import zipfile
from uuid import uuid4
from pathlib import Path
from tempfile import TemporaryDirectory
from html import escape
from html.parser import HTMLParser
from PIL import Image
import projects
from reviewflow import require, STALE

# Only expose known analysis locations. A source directory can contain unrelated files.
ROOT = re.compile(r'(VIDEO\.md|README\.md|breakdown\.json|report(?:_[\w-]+)?\.(?:md|html|pdf)|'
                  r'storyboard\.jpg|audio\.png|progress\.json|review_(?:tasks|answers)\.json|'
                  r'completion\.json|transcript\.(?:vtt|srt|txt)|(?:metadata|timeline|intent|analysis|storyboard|manifest|survey|summary|remake_brief|recipe_options)\.(?:json|md))')
DIRS = {'video','shots','frames','survey','review','stems','sfx','moments','packaging','remake',
        'audio','subtitles','transcript','assets','materials','storyboard','keyframes','captions'}
TYPES = {**dict.fromkeys('md json yaml yml vtt srt log txt csv jsonl'.split(),'text'),
         **dict.fromkeys('png jpg jpeg webp gif'.split(),'image'),
         **dict.fromkeys('mp3 wav m4a aac flac ogg opus'.split(),'audio'),
         **dict.fromkeys('mp4 mov m4v webm'.split(),'video'),'html':'html','pdf':'pdf'}
CORE = ('VIDEO.md','breakdown.json','report.md','report.html','storyboard.jpg','review_answers.json')
EXTRAS = ('audio.png','stems/','video/look.md','video/cast.md','video/content.md','video/timeline.md',
          'video/rhythm.md','video/sound.md','video/packaging.md','video/remake.md','video/moments.md',
          'video/transcript.vtt','shots/','frames/','review/','survey/','sfx/','remake/')
INVALID='분석 파일이나 완료 정보를 확인하세요.'


def data_path(root, name):
    require(isinstance(name,str) and '\\' not in name and ':' not in name and not root.is_symlink(),INVALID)
    parts=name.split('/')
    require(0<len(parts)<=10 and all(p and not p.startswith('.') for p in parts),INVALID)
    require((len(parts)==1 and ROOT.fullmatch(name)) or (len(parts)>1 and parts[0] in DIRS),INVALID)
    path=root
    for part in parts:
        path=path/part
        require(not path.is_symlink() and not getattr(path,'is_junction',lambda:False)(),INVALID)
    require(path.resolve().is_relative_to(root.resolve()) and path.is_file() and path.suffix.lower()[1:] in TYPES,INVALID)
    return path


def listing(root):
    files=[]
    require(root.is_dir() and not root.is_symlink(),INVALID)
    for directory,dirs,names in os.walk(root,followlinks=False):
        here=Path(directory)
        depth=len(here.relative_to(root).parts)
        dirs[:]=[n for n in dirs if depth<9 and (depth or n in DIRS) and not n.startswith('.')
                 and not (here/n).is_symlink() and not getattr(here/n,'is_junction',lambda:False)()]
        for n in names:
            path=here/n
            if n.startswith('.') or (not depth and not ROOT.fullmatch(n)) or path.is_symlink() or not path.is_file():continue
            kind=TYPES.get(path.suffix.lower()[1:])
            if kind:
                files.append(dict(name=path.relative_to(root).as_posix(),size=path.stat().st_size,kind=kind))
    return sorted(files,key=lambda x:x['name'])


def contract(q,uid,folder):
    """The handoff contract lives outside the native analysis directory."""
    return dict(directory=str(folder/'package'),marker=str(folder/'complete.json'),
                receipt=dict(schema='rea.analysis/1',id=uid,source=q.HASH,status='complete',review='applied',notes=''),
                instructions='Provide the complete $rea-video SKILL.md analysis package, including direct review and application of findings. '
                'Keep VIDEO.md as the package index. Preserve all native reports, evidence and intermediate files in directory. No external APIs, uploads, media generation or paid services. Do not synthesize missing evidence. '
                'Write the receipt to marker last, after all outputs are finalized. Use status partial, '
                'review limited and notes explaining any blocked analysis or missing review. On failure write error.txt.')


def receipt(q,j,folder):
    marker=folder/'complete.json'
    if not marker.is_file():return None
    require(not marker.is_symlink() and marker.stat().st_size<65536,INVALID)
    value=json.loads(marker.read_text(encoding='utf8'))
    require(isinstance(value,dict) and value.get('schema')=='rea.analysis/1'
            and value.get('id')==j['id'] and value.get('source')==q.HASH,STALE)
    require(value.get('status') in ('complete','partial') and value.get('review') in ('applied','limited')
            and isinstance(value.get('notes',''),str),INVALID)
    return value


def metadata(root,sha):
    card=projects.read_yaml(data_path(root,'VIDEO.md'))
    require(card['videomd']==1 and 0<int(card['shots'])<=10000,INVALID)
    expected=card['source'].get('sha256')
    if expected:require(expected==sha,STALE)
    else:
        file=root/Path(card['source'].get('file','ref.mp4')).name
        require(not file.is_symlink() and file.is_file() and file.resolve().is_relative_to(root.resolve())
                and projects.digest(file)==sha,STALE)
    return int(card['shots'])


def inspect(root,sha,marker=None):
    """Missing conditional artifacts are listed separately from required evidence."""
    count=metadata(root,sha)
    files=listing(root)
    names={x['name'] for x in files if x['size']}
    missing=[n for n in CORE if n not in names]
    for i in range(1,count+1):
        if not any(f'video/shots/{i:0{w}}.md' in names for w in (2,3)):
            missing.append(f'video/shots/{i:02}.md')
    expected_ids={f'shot_{i:03}' for i in range(1,count+1)}
    if 'breakdown.json' in names:
        path=data_path(root,'breakdown.json')
        require(path.stat().st_size<=256*1024**2,INVALID)
        breakdown=json.loads(path.read_bytes())
        require(isinstance(breakdown,dict) and breakdown.get('source',{}).get('sha256')==sha,STALE)
        require(isinstance(breakdown.get('shots'),list) and len(breakdown['shots'])==count,INVALID)
        ids=[x.get('id') for x in breakdown['shots'] if isinstance(x,dict)]
        if len(ids)==count and all(isinstance(i,str) and i for i in ids):
            expected_ids=set(ids)
            require(len(expected_ids)==count,INVALID)
    reviewed=0
    if 'review_answers.json' in names:
        path=data_path(root,'review_answers.json')
        require(path.stat().st_size<=64*1024**2,INVALID)
        answers=json.loads(path.read_bytes())
        require(isinstance(answers,dict),INVALID)
        require(isinstance(answers.get('shots',[]),list),INVALID)
        reviewed=len({x.get('id') for x in answers.get('shots',[]) if isinstance(x,dict) and
                      isinstance(x.get('id'),str) and x.get('id') in expected_ids and x.get('label_probs') and x.get('evidence')})
    if 'storyboard.jpg' in names:
        with Image.open(data_path(root,'storyboard.jpg')) as image:image.verify()
    optional=[n for n in EXTRAS if not (any(x.startswith(n) for x in names) if n.endswith('/') else n in names)]
    full=not missing and reviewed>=count
    if marker:full=full and marker['status']=='complete' and marker['review']=='applied'
    return dict(folder=str(root),files=files,shots=count,reviewed=reviewed,missing=missing,optional=optional,
                bytes=sum(x['size'] for x in files),full=full,notes=(marker or {}).get('notes',''),verified=bool(marker))


def job_folder(q,j):
    require(re.fullmatch('[0-9a-f]{32}',j['id']),INVALID)
    base=q.DATA/'workflow'/'jobs'
    path=base/j['id']
    require(not base.is_symlink() and not path.is_symlink() and not (path/'package').is_symlink()
            and path.resolve().is_relative_to(q.DATA.resolve()),INVALID)
    return path


def status(q,j,validate):
    folder=job_folder(q,j)
    root=folder/'package'
    if not (folder/'complete.json').is_file():
        if (root/'VIDEO.md').exists():return 'collecting'
        return 'waiting' if j.get('copied') else 'prepared'
    # Only re-read a finalized report when its receipt or principal files change.
    try:
        paths=[folder/'complete.json',*(root/n for n in CORE),root/'video/shots']
        stamp=tuple((p.stat().st_mtime_ns,p.stat().st_size) if p.exists() else None for p in paths)
        if not hasattr(q,'_analysis_checks'):q._analysis_checks={}
        old=q._analysis_checks.get(j['id'])
        if old and stamp==old[0]:return old[1]
        marker=receipt(q,j,folder)
        validate(q,root)
        report=inspect(root,q.HASH,marker)
        value='ready' if report['full'] else 'partial'
        q._analysis_checks[j['id']]=(stamp,value)
        return value
    except (OSError,TypeError,KeyError,ValueError,IndexError,AttributeError,OverflowError,projects.yaml.YAMLError,Image.DecompressionBombError):
        return 'invalid'


def selected(q,job=None):
    if job:
        root=job_folder(q,job)/'package'
    else:
        root=q.PKG or Path(getattr(q,'analysis',''))
        require(q.PKG or getattr(q,'analysis',''),INVALID)
    return root


def export(q,root,report,marker):
    dest=q.DATA/'analysis-exports'
    require(not dest.is_symlink(),INVALID)
    dest.mkdir(exist_ok=True,parents=True)
    out=dest/('analysis-'+uuid4().hex[:12]+'.zip')
    with TemporaryDirectory(dir=dest) as tmp:
        tmpfile=Path(tmp)/'package.zip'
        with zipfile.ZipFile(tmpfile,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=3) as z:
            for x in report['files']:
                file=data_path(root,x['name'])
                require(file.stat().st_size==x['size'],STALE)
                z.write(file,'package/'+x['name'])
            if marker:z.writestr('complete.json',json.dumps(marker,ensure_ascii=False))
            z.writestr('inventory.json',json.dumps({k:v for k,v in report.items() if k!='folder'},ensure_ascii=False))
        tmpfile.replace(out)
    return dict(path=str(out),size=out.stat().st_size)


# Keep semantic text/tables in HTML previews. Never execute package scripts, links, styles or embeds.
class Report(HTMLParser):
    tags=set('main section article h1 h2 h3 h4 h5 h6 p div span b strong small em table tr td th ol ul li code pre br details summary figcaption'.split())
    def __init__(self):
        super().__init__()
        self.parts=[]
        self.skip=False

    def handle_starttag(self,tag,attrs):
        if tag in ('style','script','head'):self.skip=True
        elif not self.skip and tag in self.tags:self.parts.append('<'+tag+'>')

    def handle_endtag(self,tag):
        if tag in ('style','script','head'):self.skip=False
        elif not self.skip and tag in self.tags:self.parts.append('</'+tag+'>')

    def handle_data(self,text):
        if not self.skip:self.parts.append(escape(text))


def preview(root,name,offset=0):
    path=data_path(root,name)
    kind=TYPES[path.suffix.lower()[1:]]
    require(kind in ('text','html') and type(offset) is int and 0<=offset<=path.stat().st_size,INVALID)
    limit=4*1024**2 if kind=='html' else 256*1024
    with path.open('rb') as f:
        f.seek(offset)
        raw=f.read(limit)
        end=f.tell()
    import codecs
    reader=codecs.getincrementaldecoder('utf-8')('replace')
    text=reader.decode(raw,final=end>=path.stat().st_size)
    end-=len(reader.getstate()[0])
    if kind=='html':
        page=Report()
        page.feed(text)
        page.close()
        text=''.join(page.parts)
    elif name.endswith('.json') and not offset and end>=path.stat().st_size:
        try:text=json.dumps(json.loads(text),ensure_ascii=False,indent=2)
        except ValueError:pass
    return dict(text=text,more=end if end<path.stat().st_size else None)
