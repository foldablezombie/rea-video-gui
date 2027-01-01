"""Versioned, non-rendering drawing instructions. Geometry uses source-preview pixel space."""
import json
import re
import shutil
import math
from PIL import Image,ImageChops

KINDS=('replace','ink','add','remove','protect','motion','path','pose','gaze','contact','camera','light','color','fx','sound','background','expression','transition')
EDIT_KINDS=('add','remove','replace')
MEANINGS=('mask','pointer','shape')


def meaning(layer):
    if layer['kind'] in EDIT_KINDS:
        return layer.get('meaning','mask')
    return 'protect' if layer['kind']=='protect' else 'guide'


TOOLS=('region','pen','erase','arrow','box','ellipse','text','stamp','rig','fill','path','start','end','line','brush')
NOTICE='Use drawings as direction only. Never render arrows, notes, framing guides, or mask colors in the final shot.'


def require(value):
    if not value:raise ValueError('스케치 데이터를 확인하세요.')


KEEP=('cast','style','background','audio','camera','rhythm')


def reference(q,s):
    ref=s.get('reference',{})
    key=ref.get('key','source')
    require(isinstance(key,str) and isinstance(ref.get('name',''),str) and len(ref.get('name',''))<=512)
    if key not in q.BASES:q.asset(key,'clip')
    offset=ref.get('offset',0)
    require(type(offset)==int and abs(offset)<2**40 and 0<=s['at']+offset<2**40)
    return dict(key=key,name=q.BASES.get(key,ref.get('name',key)),offset=offset,frame=s['at']+offset)


def validate(q,p,draft=False):
    ids=set()
    rows=p.get('sketches',[])
    require(isinstance(rows,list) and len(rows)<=1000)
    def image(key):
        require(isinstance(key,str) and re.fullmatch('[a-f0-9]{64}\\.png',key))
        q.asset(key,'ref')
    for sketch_index,s in enumerate(rows,1):
        require(isinstance(s,dict) and re.fullmatch('[a-zA-Z0-9_-]{1,64}',s['id']) and s['id'] not in ids)
        ids.add(s['id'])
        require(all(type(s[k])==int for k in ('a','b','at','width','height')))
        require(0<=s['a']<=s['at']<s['b']<=q.N and 0<s['width']<=4096 and 0<s['height']<=4096)
        require(isinstance(s['note'],str) and len(s['note'])<=4000)
        if not draft:
            for k in ('original','composite','sketch'):image(s[k])
        reference(q,s)
        require(isinstance(s.get('keep',[]),list) and all(k in KEEP for k in s.get('keep',[])))
        require(0<len(s['layers'])<=48)
        require(type(s.get('rangeLocked',False))==bool)
        # Pins are UI-only. They are not part of a layer, a mask or an agent request.
        titles=s.get('titles',{})
        require(isinstance(titles,dict) and len(titles)<=48)
        for key,title in titles.items():
            require(isinstance(key,str) and re.fullmatch('[a-zA-Z0-9_-]{1,64}',key) and
                    isinstance(title,str) and len(title)<=80)
        pins=s.get('pins',{})
        require(isinstance(pins,dict) and len(pins)<=48)
        for key,point in pins.items():
            require(isinstance(key,str) and re.fullmatch('[a-zA-Z0-9_-]{1,64}',key))
            require(isinstance(point,list) and len(point)==2 and
                    all(type(v)==int and 0<=v<=size for v,size in zip(point,(s['width'],s['height']))))
        layer_ids=set()
        for layer_index,layer in enumerate(s['layers'],1):
            try:
                _validate_layer(q,s,layer,layer_ids,image)
            except (ValueError, TypeError, KeyError, IndexError, AttributeError) as error:
                raise ValueError(f"#{sketch_index} / #{layer_index} · 스케치 데이터를 확인하세요.") from error


def _validate_layer(q,s,layer,layer_ids,image):
    if 'id' in layer:
        require(re.fullmatch('[a-zA-Z0-9_-]{1,64}',layer['id']) and layer['id'] not in layer_ids)
        layer_ids.add(layer['id'])
    require(layer['kind'] in KINDS and 0<=layer['opacity']<=1 and isinstance(layer['visible'],bool))
    if 'replacement' in layer:
        require(isinstance(layer['replacement'],str) and len(layer['replacement'])<=300)
    if 'meaning' in layer:
        require(layer['kind'] in EDIT_KINDS and layer['meaning'] in MEANINGS)
    require(isinstance(layer['name'],str) and len(layer['name'])<=150)
    for key,limit in [('group',80),('instruction',2000)]:
        require(isinstance(layer.get(key,''),str) and len(layer.get(key,''))<=limit)
    if 'a' in layer or 'b' in layer:
        require(type(layer.get('a'))==int and type(layer.get('b'))==int and
                s['a']<=layer['a']<layer['b']<=s['b'] and layer['kind']!='protect')
    if layer.get('ref'):require(q.asset(layer['ref'],'ref'))
    if layer.get('png'):image(layer['png'])
    for c in layer['commands']:
        require(c['tool'] in TOOLS and re.fullmatch('#[a-fA-F0-9]{6}',c['color']) and 0<c['width']<=200)
        require(isinstance(c['text'],str) and len(c['text'])<=512 and len(c['points'])>0)
        require(0<=c.get('alpha',1)<=1)
        if c['tool']=='rig':require(len(c['points'])==11)
        if c['tool']=='region':
            require(len(c['points'])>=3 and c['polygon']==c['points'] and len(c['center'])==2)
            require(all(type(v) in (int,float) and math.isfinite(v) and abs(v)<=65536
                        for v in (*c['center'],c['dx'],c['dy'],c['angle'])))
            require(.1<=c['scale']<=4)
        if 'repeat' in c:
            require(1<=c['repeat']<=99 and 0<c['seconds']<=7200)
        for point in c['points']:
            require(len(point)==2 and all(type(n) in (float,int) and math.isfinite(n) and abs(n)<=65536 for n in point))
        if c['tool'] in ('stamp','fill'):require(q.asset(c['asset'],'ref'))


def live(s):
    return [l for l in s['layers'] if l['visible'] and l['opacity'] and l.get('png')]


def folder(s):
    return 'sketches/'+s['id']


def span(q,s):
    return dict(start=q.sec(s['a']),end=q.sec(s['b']))


def scope(q,s,layer):
    a,b=layer.get('a',s['a']),layer.get('b',s['b'])
    return dict(a=a,b=b,start=q.sec(a),end=q.sec(b),
                units=[u['id'] for u in q.units if q.frames(u['start'])<b and a<q.frames(u['end'])])


def summary(q,s,start=None,end=None):
    tags=['Preserve '+', '.join(s['keep'])] if s.get('keep') else []
    for l in live(s):
        area=scope(q,s,l)
        if start is not None and (area['a']>=q.frames(end) or area['b']<=q.frames(start)):continue
        label=f"{area['start']:g}–{area['end']:g}s " if 'a' in l else ''
        tags.append(label+' '.join(filter(None,(l['kind'],('['+meaning(l)+']') if meaning(l) in ('pointer','shape') else '',l['name'],('→ '+l['replacement']) if l['kind']=='replace' and l.get('replacement') else '',l.get('instruction')))))
        for c in l['commands']:
            if c['tool']=='erase':continue
            if c['text']:tags.append(c['text'])
            if c['tool'] in ('arrow','path','start','end','brush','rig','line') or l['kind'] in ('gaze','contact','camera'):
                origin,destination=c['points'][0],c['points'][-1]
                pos=lambda pt:f"({pt[0]/s['width']:.0%}, {pt[1]/s['height']:.0%})"
                tags.append(f"{c['tool']} {pos(origin)} → {pos(destination)}")
                if 'repeat' in c:tags.append(f"{c.get('movement','follow')} {c.get('ease','linear')} ×{c['repeat']} {c.get('seconds',0)}s")
    return f"Sketch {q.sec(s['at']):g}s · "+' / '.join(filter(None,[s['note'],*dict.fromkeys(tags)]))+' · '+NOTICE


def timed_command(command):
    # Geometric samples are uneven. Convert arc length to elapsed time in one cycle.
    c=dict(command)
    if c['tool'] in ('path','arrow','brush') and c.get('seconds'):
        pts=c['points']
        lengths=[0.]
        for a,b in zip(pts,pts[1:]):lengths.append(lengths[-1]+math.dist(a,b))
        def elapsed(x):
            ease=c.get('ease')
            if ease=='in':return math.sqrt(x)
            if ease=='out':return 1-math.sqrt(1-x)
            if ease=='in-out':return math.acos(1-2*x)/math.pi
            if ease=='hold':return 1 if x else 0
            return x
        c['offset_seconds']=[round(c['seconds']*elapsed(x/(lengths[-1] or 1)),5) for x in lengths]
    return c


def export(q,s,root,units):
    dest=root/folder(s)
    dest.mkdir(parents=True,exist_ok=True)
    for k in ('original','composite','sketch'):
        shutil.copyfile(q.asset(s[k],'ref'),dest/(k+'.png'))
    counts={}
    layers=[]
    masks={}
    for layer in live(s):
        k=layer['kind']
        counts[k]=counts.get(k,0)+1
        name=k+('' if counts[k]==1 else '-'+str(counts[k]))+'.png'
        src=q.asset(layer['png'],'ref')
        shutil.copyfile(src,dest/name)
        if meaning(layer) in ('mask','protect'):
            with Image.open(src) as im:
                require(im.size==(s['width'],s['height']))
                alpha=im.convert('RGBA').getchannel('A').point(lambda x:255 if x>5 else 0)
            for role in (('remove','add') if k=='replace' else (k,)):
                masks[role]=ImageChops.lighter(masks[role],alpha) if role in masks else alpha
        layers.append({**layer,'meaning':meaning(layer),**scope(q,s,layer),**({'ref_path':str(q.asset(layer['ref'],'ref'))} if layer.get('ref') else {}),'png':name,'commands':[timed_command(c) for c in layer['commands']]})
    empty=Image.new('L',(s['width'],s['height']))
    preserve=masks.get('protect',empty)
    for k in ('add','remove'):
        ImageChops.subtract(masks.get(k,empty),preserve).save(dest/(k+'-mask.png'))
    ImageChops.subtract(ImageChops.lighter(masks.get('add',empty),masks.get('remove',empty)),preserve).save(dest/'mask.png')
    preserve.save(dest/'preserve.png')
    data=dict(schema='rea.sketch/1',id=s['id'],units=units,source=q.HASH,frame=s['at'],time=q.sec(s['at']),
              **span(q,s),frame_range=[s['a'],s['b']],fps=float(q.FPS),canvas=[s['width'],s['height']],
              coordinates='pixels from top left, frame_range end exclusive',note=s['note'],layers=layers,
              reference=reference(q,s),keep=s.get('keep',[]),instruction=summary(q,s),mask='White = change for mask layers only. Pointer and shape are guides. preserve.png takes priority.',preview='composite.png')
    (dest/'directions.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
