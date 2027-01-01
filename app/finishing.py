"""Frame-exact local comparisons, reviewer-guided masks and reversible compositing."""
import base64
from bisect import bisect_left
from contextlib import closing, contextmanager, ExitStack
from datetime import datetime
from functools import lru_cache
import io
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from uuid import uuid4

from PIL import Image, ImageChops
import reviewflow as rv
import runtime
import sketches

require=rv.require
MASK='마스크를 확인하세요.'
MIXED='수정 항목을 분리해 다시 요청하세요.'
MEDIA='미디어를 처리할 수 없습니다.'


def guarded(p,t,c):
    known=rv.layers(p)
    if c.get('audit') or c.get('anchors') or len(t['layers'])>1 or t.get('retry',{}).get('protection'):return True
    for k in t['layers']:
        if k not in known:return True
        s,l=known[k]
        if sketches.meaning(l) in ('protect','mask') or any(x['kind']=='protect' for x in sketches.live(s)):
            return True
    # Do not replace an earlier approval from a different task with a whole frame.
    return any(e['kind']=='approve' and e['task']!=t['id'] and e['lane']==c['lane'] and
               rv.overlap(c,e['a'],e['b']) and rv.slice_lane(p,e['lane'],e['a'],e['b'])==e['after']
               for e in p['review']['log'])


def png(im):
    out=io.BytesIO()
    im.save(out,'PNG')
    return out.getvalue()


def uri(im):
    return 'data:image/png;base64,'+base64.b64encode(png(im)).decode('ascii')


def binary(im):
    return im.point(lambda v:255 if v>5 else 0)


def mask_image(q,key,alpha=False):
    with Image.open(q.asset(key,'ref')) as im:
        require(im.format=='PNG' and im.width*im.height<=42000000 and
                abs(im.width/im.height-q.size[0]/q.size[1])<=max(.02,2/im.height),MASK)
        plane=im.convert('RGBA').getchannel('A') if alpha else im.convert('L')
        return binary(plane).resize(q.size,Image.Resampling.NEAREST)


def tween(left,right,r):
    """Move both silhouettes to an interpolated bounding box, then blend their edges."""
    a,b=left.getbbox(),right.getbbox()
    if not a and not b:return left
    require(a and b,MASK)
    x,y,u,v=[round(i+(j-i)*r) for i,j in zip(a,b)]
    size=(max(1,u-x),max(1,v-y))
    A=left.crop(a).resize(size)
    B=right.crop(b).resize(size)
    result=Image.new('L',left.size)
    result.paste(Image.blend(A,B,r).point(lambda z:255 if z>=128 else 0),(x,y))
    return result


class Masks:
    def __init__(self,q,p,t,c):
        self.q=q
        self.c=c
        self.anchors=c.get('anchors',{})
        self.points=sorted(map(int,self.anchors))
        self.blank=Image.new('L',q.size)
        self.fixed=[(x,x['key'],x.get('alpha',True)) for x in t.get('retry',{}).get('protection',[])]
        self.seeds=[]
        self.mismatch=False
        known=rv.layers(p)
        for k in t['layers']:
            s,l=known[k]
            ref=sketches.reference(q,s)
            for x in rv.sources(q,p,max(t['a'],s['a']),min(t['b'],s['b'])):
                if x['key']!=ref['key'] or x['offset']-x['a']!=ref['offset']:self.mismatch=True
            if sketches.meaning(l)=='mask':
                self.seeds.append((s['at'],l if 'a' in l else s,l['png']))
            for v in sketches.live(s):
                if v['kind']=='protect' and (s,v['png'],True) not in self.fixed:self.fixed.append((s,v['png'],True))
        self.cache=lru_cache(maxsize=8)(lambda key,alpha:mask_image(q,key,alpha))
        self.shots=[q.frames(x['start']) for x in q.SHOTS[1:]]

    def read(self,f,guide=False):
        a=self.anchors.get(str(f))
        if a:
            return tuple(self.cache(a[k],False) for k in ('edit','protect'))
        edit=self.blank
        for at,span,key in self.seeds:
            if (guide or at==f) and span['a']<=f<span['b']:
                edit=ImageChops.lighter(edit,self.cache(key,True))
        return edit,self.blank

    def pair(self,f):
        valid=True
        if str(f) in self.anchors:
            edit,protect=self.read(f)
        elif self.c.get('interpolate') and self.points and self.points[0]<f<self.points[-1]:
            i=bisect_left(self.points,f)
            a,b=self.points[i-1:i+1]
            try:
                require(not any(a<s<=b for s in self.shots),MASK)
                edit,protect=[tween(x,y,(f-a)/(b-a)) for x,y in zip(self.read(a),self.read(b))]
            except ValueError:
                edit,protect=self.read(f,True)
                valid=False
        else:
            edit,protect=self.read(f)
            if not edit.getbbox() or self.mismatch:
                edit,protect=self.read(f,True)
                valid=False
        fixed=self.blank
        for span,key,alpha in self.fixed:
            if span['a']<=f<span['b']:fixed=ImageChops.lighter(fixed,self.cache(key,alpha))
        keep=ImageChops.lighter(fixed,protect)
        actual=ImageChops.subtract(edit,keep)
        return dict(edit=edit,protect=protect,fixed=fixed,keep=keep,actual=actual,
                    valid=bool(valid and actual.getbbox()))


def selection(q,c,d):
    a,b=rv.bounds(q,d.get('scope',c))
    require(c['a']<=a<b<=c['b'])
    return a,b


def extract(q,p,c,f,ff):
    """Fetch full-size pixels, including an existing approved still where applicable."""
    v=rv.sources(q,p,f,f+1)[0]
    def frame(path,n):
        w,h=q.size
        data=ff(['-ss',max(0,q.sec(n)-.001),'-i',path,'-frames:v','1','-vf',
                 f'scale={w}:{h}:force_original_aspect_ratio=decrease,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2',
                 '-f','rawvideo','-pix_fmt','rgb24','-'])
        require(len(data)==w*h*3,MEDIA)
        return Image.frombytes('RGB',q.size,data)
    def ref(key):
        with Image.open(q.asset(key,'ref')) as im:return im.convert('RGB').resize(q.size)
    prior=rv.slice_lane(p,'key',f,f+1) if c['lane']=='key' and 'key' not in p['timeline']['off'] else []
    if prior and prior[0].get('ref'):before=ref(prior[0]['ref'])
    else:before=frame(v['path'],v['offset']) if v['key'] else Image.new('RGB',q.size)
    after=ref(c['key']) if c['lane']=='key' else frame(q.asset(c['key'],'clip'),f-c['a'])
    return before,after


def changed(a,b):
    planes=ImageChops.difference(a,b).split()
    return ImageChops.lighter(ImageChops.lighter(*planes[:2]),planes[2]).point(lambda x:255 if x>18 else 0)


def count(mask):
    return mask.histogram()[255]


def check(q,p,t,c):
    require(c['binding']==rv.binding(q,p,t,c['lane']),rv.STALE)


def analyze(q,p,t,c,d,ff):
    f=d['frame']
    require(type(f)==int and c['a']<=f<c['b'])
    before,after=extract(q,p,c,f,ff)
    m=Masks(q,p,t,c).pair(f)
    diff=changed(before,after)
    hit=count(ImageChops.multiply(m['keep'],diff))
    outside=count(ImageChops.subtract(diff,ImageChops.lighter(m['edit'],m['keep'])))
    return dict(frame=f,valid=m['valid'],guard=guarded(p,t,c),hit=hit,outside=outside,
                before=uri(before),after=uri(after),difference=uri(diff),
                **{k:uri(m[k]) for k in ('edit','protect','fixed')})


@contextmanager
def pipe(args,write=False):
    options=dict(creationflags=subprocess.CREATE_NO_WINDOW) if os.name=='nt' else {}
    with subprocess.Popen([runtime.tool('ffmpeg'),'-nostdin','-loglevel','error','-threads','2',
            '-filter_threads','2',*map(str,args)],stdin=subprocess.PIPE if write else subprocess.DEVNULL,
            stdout=subprocess.DEVNULL if write else subprocess.PIPE,stderr=subprocess.DEVNULL,**options) as proc:
        handle=proc.stdin if write else proc.stdout
        try:
            yield handle
            handle.close()
            require(proc.wait(timeout=60)==0,MEDIA)
        finally:
            if proc.poll() is None:proc.kill()


def frames(q,segments,size,fmt):
    w,h=size
    length=w*h*(3 if fmt=='rgb24' else 1.5)
    for x in segments:
        n=x['b']-x['a']
        if not x.get('path'):
            blank=Image.new('RGB',size).tobytes() if fmt=='rgb24' else bytes([16])*(w*h)+bytes([128])*(w*h//2)
            for _ in range(n):yield blank
            continue
        args=['-ss',max(0,q.sec(x['offset'])-.001),'-i',x['path'],'-an','-vf',
              f'fps={q.FPS},scale={w}:{h}:force_original_aspect_ratio=decrease,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2,setsar=1',
              '-frames:v',n,'-pix_fmt',fmt,'-f','rawvideo','pipe:1']
        with pipe(args) as stream:
            for _ in range(n):
                frame=stream.read(int(length))
                require(len(frame)==length,MEDIA)
                yield frame


def video_parts(q,p,c,a,b):
    left,right=max(a,c['a']),min(b,c['b'])
    segments=rv.sources(q,p,a,left) if a<left else []
    segments.append(dict(path=q.asset(c['key'],'clip'),offset=left-c['a'],a=left,b=right))
    if right<b:segments+=rv.sources(q,p,right,b)
    return segments


def movie(q,p,c,a,b,tmp,mode,masks=None,probe=None):
    """Single output clock for all panes. Use lossless YUV planes for the patch master."""
    w,h=q.size
    partial=mode=='patch'
    if partial:
        require(w%2==h%2==0,MEDIA)
    else:
        scale=min(1,720/w,1080/h)
        w,h=max(2,round(w*scale/2)*2),max(2,round(h*scale/2)*2)
    size=(w,h)
    fmt='yuv420p' if partial else 'rgb24'
    tracks=[rv.sources(q,p,a,b),video_parts(q,p,c,a,b)]
    if mode=='loop':tracks.insert(0,[dict(path=q.FILES['source'],a=a,b=b,offset=a)])
    width=w if partial else w*len(tracks)
    out=Path(tmp)/'compare.mp4'
    args=['-f','rawvideo','-pix_fmt',fmt,'-video_size',f'{width}x{h}','-framerate',q.FPS,
          '-i','pipe:0','-an','-c:v','libx264','-threads',3,'-preset','veryfast','-crf',0 if partial else 15,
          '-pix_fmt','yuv420p','-movflags','+faststart',out]
    with ExitStack() as stack:
        streams=[stack.enter_context(closing(frames(q,x,size,fmt))) for x in tracks]
        dest=stack.enter_context(pipe(args,True))
        for f in range(a,b):
            parts=[next(x) for x in streams]
            if partial:
                m=masks.pair(f)
                require(m['valid'],MASK)
                # Only use candidate chroma when all four luma samples belong to the approved region.
                plane=m['actual']
                uv=plane.resize((w//2,h//2),Image.Resampling.BOX).point(lambda z:255 if z==255 else 0)
                start=0
                for alpha in (plane,uv,uv):
                    end=start+alpha.width*alpha.height
                    x,y=[Image.frombytes('L',alpha.size,k[start:end]) for k in parts]
                    dest.write(Image.composite(y,x,alpha).tobytes())
                    start=end
            else:
                grid=Image.new('RGB',(width,h))
                for i,data in enumerate(parts):grid.paste(Image.frombytes('RGB',size,data),(w*i,0))
                dest.write(grid.tobytes())
        for stream in streams:require(next(stream,None) is None,MEDIA)
    info=probe(out)['video']
    require(int(info['nb_frames'])==b-a and (info['width'],info['height'])==(width,h),MEDIA)
    return out


def retry(q,p,t,c,d):
    a,b=selection(q,t,d)
    ids=d['layers']
    require(isinstance(ids,list) and len(ids)<=1 and all(x in t['layers'] for x in ids))
    extra=d.get('extra',[])
    require(isinstance(extra,list) and not set(extra).intersection(t['layers']))
    require(ids or extra or not t['layers'],MIXED)
    reason=rv.string(d['reason'],1000)
    # Retain the relation to the rejected candidate without carrying over the original prose.
    title=rv.string(d['title'],150)
    task=dict(id=uuid4().hex,title=title,text=reason,a=a,b=b,layers=ids+extra,candidates=[],
              retry=dict(task=t['id'],candidate=c['id'],items=ids,reason=reason))
    protect=task['retry']['protection']=[dict(x,a=max(a,x['a']),b=min(b,x['b'])) for x in
        t.get('retry',{}).get('protection',[]) if rv.overlap(x,a,b)]
    for f,pair in c.get('anchors',{}).items():
        if a<=int(f)<b and mask_image(q,pair['protect']).getbbox():
            protect.append(dict(a=int(f),b=int(f)+1,key=pair['protect'],alpha=False))
    known=rv.layers(p)
    for key in t['layers']:
        if key not in known:continue
        s,_=known[key]
        for l in sketches.live(s):
            if l['kind']=='protect' and rv.overlap(s,a,b):
                row=dict(a=max(a,s['a']),b=min(b,s['b']),key=l['png'])
                if row not in protect:protect.append(row)
    rv.task_fields(q,task)
    rv.check_links(rv.layers(p),task)
    rv.decide(q,p,dict(op='reject',task=t['id'],candidate=c['id'],reason=reason))
    p['review']['tasks'].append(task)
    return task['id']


def inspect_range(q,p,t,c,d,ff):
    masks=Masks(q,p,t,c)
    a,b=selection(q,c,d)
    report=dict(a=a,b=b,missing=[],hit=[],outside=[],jump=[],outsideTime=[])
    last=None
    if c['lane']=='video':
        streams=[frames(q,x,q.size,'rgb24') for x in (rv.sources(q,p,c['a'],c['b']),video_parts(q,p,c,c['a'],c['b']))]
        def images():
            for _ in range(c['a'],c['b']):
                yield tuple(Image.frombytes('RGB',q.size,next(s)) for s in streams)
            for s in streams:require(next(s,None) is None,MEDIA)
    else:
        streams=[]
        def images():yield extract(q,p,c,c['a'],ff)
    try:
        for f,(x,y) in enumerate(images(),c['a']):
            diff=changed(x,y)
            if not a<=f<b:
                if diff.getbbox():report['outsideTime'].append(f)
                continue
            m=masks.pair(f)
            if not m['valid']:report['missing'].append(f)
            if ImageChops.multiply(m['keep'],diff).getbbox():report['hit'].append(f)
            if ImageChops.subtract(diff,ImageChops.lighter(m['keep'],m['edit'])).getbbox():
                report['outside'].append(f)
            area=m['actual'].getbbox()
            if area:
                size=count(m['actual'])
                cx,cy=(area[0]+area[2])/2,(area[1]+area[3])/2
                if last and (abs(size-last[0])>max(size,last[0])*.35 or
                    abs(cx-last[1])>q.size[0]*.07 or abs(cy-last[2])>q.size[1]*.07):report['jump'].append(f)
                last=(size,cx,cy)
    finally:
        for stream in streams:stream.close()
    return report


def dispatch(q,d,probe,ff):
    p=d['state']
    q.validate(p)
    require(q.latest()==d['version'],rv.STALE)
    t=rv.find(p['review']['tasks'],d['task'])
    c=rv.find(t['candidates'],d['candidate'])
    op=d['op']
    if op=='retry':
        task=retry(q,p,t,c,d)
        q.validate(p)
        return dict(review=p['review'],task=task)
    require(c['lane'] in ('video','key'))
    if op=='frame':
        check(q,p,t,c)
        return analyze(q,p,t,c,d,ff)
    a,b=selection(q,c,d)
    if op in ('loop','export'):
        require(c['lane']=='video')
        if op=='loop':
            pad=min(round(float(q.FPS)),max(0,int(d.get('pad',0))))
            a,b=max(0,a-pad),min(q.N,b+pad)
        dest=q.DATA/'renders'
        dest.mkdir(parents=True,exist_ok=True)
        name='clip'+datetime.now().strftime('-%Y%m%d-%H%M%S-%f.mp4')
        with TemporaryDirectory(dir=dest) as temp:
            movie(q,p,c,a,b,temp,op,probe=probe).replace(dest/name)
        return dict(file=name,path=str(dest/name),a=a,b=b)
    check(q,p,t,c)
    if op=='anchor':
        f=d['frame']
        require(type(f)==int and c['a']<=f<c['b'])
        anchors=c.setdefault('anchors',{})
        if d.get('remove'):anchors.pop(str(f),None)
        else:
            pair={}
            for role in ('edit','protect'):
                key=d[role]
                with Image.open(q.asset(key,'ref')) as im:
                    require(im.format=='PNG' and im.size==tuple(q.size),MASK)
                    data=binary(im.convert('L'))
                pair[role]=q.attach('ref','png',png(data))['key']
            anchors[str(f)]=pair
        c['interpolate']=d.get('interpolate') is True
        c.pop('audit',None)
    elif op=='inspect':
        c['audit']=inspect_range(q,p,t,c,d,ff)
    elif op=='patch':
        known=rv.layers(p)
        count_edits=sum(known[k][1]['kind']!='protect' for k in t['layers'])
        require(d.get('confirm') is True and (count_edits<=1 or (t.get('retry') and len(t['retry']['items'])<=1)),MIXED)
        audit=c.get('audit',{})
        require(audit.get('a')==a and audit.get('b')==b and audit.get('missing')==[],MASK)
        masks=Masks(q,p,t,c)
        if c['lane']=='key':
            before,after=extract(q,p,c,a,ff)
            m=masks.pair(a)
            require(m['valid'],MASK)
            key=q.attach('ref','png',png(Image.composite(after,before,m['actual'])))['key']
        else:
            with TemporaryDirectory(dir=q.DATA) as tmp:
                out=movie(q,p,c,a,b,tmp,'patch',masks,probe)
                key=q.attach('clip','mp4',out.read_bytes())['key']
                # Lossless H.264 masters are not universally playable in native WebViews.
                proxy=q.DATA/'preview'/('patch-'+key)
                proxy.parent.mkdir(exist_ok=True)
                if not proxy.exists():
                    web=Path(tmp)/'web.mp4'
                    ff(['-i',out,'-an','-c:v','libx264','-pix_fmt','yuv420p','-preset','veryfast',
                        '-crf','13','-movflags','+faststart',web],600)
                    web.replace(proxy)
        e=rv.decide(q,p,dict(op='approve',task=t['id'],candidate=c['id'],reason=d.get('reason','')),
                    composite=dict(a=a,b=b,key=key))
        q.validate(p)
        return dict(review=p['review'],timeline=p['timeline'],result=e)
    else:require(False)
    q.validate(p)
    return dict(review=p['review'],audit=c.get('audit'))
