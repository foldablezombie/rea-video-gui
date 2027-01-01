"""Frame-based lanes. The existing cuts array is compiled for the agent and older consumers."""
from collections import defaultdict
from math import isfinite

FIELDS={'cast':['cast','castRef'],'prop':['prop'],'action':['action','source','why','prompt'],
        'voice':['voice'],'sound':['sound'],'key':['picture','ref','endRef','approved','status'],
        'video':['clip'],'audio':['music','gain']}
STATES=['수정 요청','키프레임 대기','키프레임 확인','생성 대기','제작 완료','재작업']

def compile_edits(project,p,media_only=False):
    t=p['timeline']
    lanes=defaultdict(list)
    points={0,project.N}
    ids=set()
    if not isinstance(t.get('library',[]),list): raise ValueError('자료함 형식을 확인하세요.')
    for entry in t.get('library',[]):
        if not isinstance(entry['name'],str) or entry['type'] not in ('clip','ref','music'):
            raise ValueError('미디어 자료의 형식을 확인하세요.')
        project.asset(entry['key'],entry['type'])
    if t.get('version')!=1 or not isinstance(t['items'],list) or len(t['items'])>5000:
        raise ValueError('타임라인 버전과 항목 수를 확인하세요.')
    for setting in ['off','locks']:
        if not isinstance(t[setting],list) or any(k not in FIELDS for k in t[setting]):
            raise ValueError('알 수 없는 트랙입니다.')
    for x in t['items']:
        lane,a,b=x['l'],x['a'],x['b']
        if not (lane in FIELDS and type(a)==type(b)==int and 0<=a<b<=project.N and isinstance(x['id'],str) and x['id'] not in ids):
            raise ValueError('클립의 시간 범위 또는 식별자가 잘못되었습니다.')
        ids.add(x['id'])
        if not isinstance(x.get('name',''),str): raise ValueError('이름 형식을 확인하세요.')
        for key in FIELDS[lane]:
            val=x.get(key,'')
            if key=='approved':
                if not isinstance(val,bool) or val and not (x.get('ref') or x.get('endRef')): raise ValueError('확인할 키프레임을 선택하세요.')
            elif key=='gain':
                if not isinstance(val,(float,int)) or not isfinite(val) or not 0<=val<=200: raise ValueError('음량을 확인하세요.')
            elif not isinstance(val,str) or len(val)>16000:
                raise ValueError('편집 내용이 올바르지 않습니다.')
            elif key in ('clip','ref','music','castRef') and val: project.asset(val,'ref' if key=='castRef' else key)
        if lane=='key' and x.get('status') not in STATES: raise ValueError('키프레임 검토 상태를 확인하세요.')
        if lane in ('video','audio'):
            pos=x['offset']
            if type(pos)!=int or not 0<=pos<=2**40: raise ValueError('미디어의 시작 위치를 확인하세요.')
            if not (x.get('clip') or x.get('music')) and pos+b-a>project.N: raise ValueError('미디어 길이를 초과했습니다.')
        if lane not in t['off'] and (not media_only or lane in ('video','audio')):
            lanes[lane].append(x)
            # Do not fragment a single instruction at untouched base shot boundaries.
            if lane not in ('video','audio') or x['offset']!=a or x.get('clip') or x.get('music') or x.get('gain',100)!=100:
                points.update([a,b])
    for lane,items in lanes.items():
        end=0
        for x in sorted(items,key=lambda x:x['a']):
            if x['a']<end: raise ValueError('같은 트랙에서 클립이 겹칩니다.')
            if lane in ('video','audio') and end<x['a']:points.update([end,x['a']])
            end=x['b']
        if lane in ('video','audio'):points.add(end)
    cuts=[]
    bounds=sorted(points)
    for a,b in zip(bounds,bounds[1:]):
        row={k:next((x for x in items if x['a']<=a<x['b']),None) for k,items in lanes.items()}
        v=row.get('video')
        s=row.get('audio')
        c=dict(start=project.sec(a),end=min(project.sec(b),project.SHEET['duration']),
               gain=s['gain'] if s else 0,approved=False,clip='',music='',ref='',
               source='',why='',prompt='',voice='',sound='',picture='',cast='',prop='',action='')
        for k,x in row.items():
            if not x: continue
            for field in FIELDS[k]:
                if field in x: c[field]=x[field]
        if not v: c['black']=True
        if v and (c['clip'] or v['offset']!=v['a']): c['videoFrame']=a+v['offset']-v['a']
        if s and (c['music'] or s['offset']!=s['a']): c['audioFrame']=a+s['offset']-s['a']
        if c['gain']!=100 or any(k in c for k in ('videoFrame','audioFrame','black','status')) or any(row.get(k) for k in FIELDS if k not in ('video','audio')):
            cuts.append(c)
    return cuts
