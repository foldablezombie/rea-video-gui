"""Project-local, independently usable subsets of a saved change set."""
import hashlib
import json
import re
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image, ImageChops

import changes
import editions
import handoff
import sketches
import reviewflow


def require(ok):
    if not ok:
        raise ValueError('파일이나 입력값을 확인하세요.')


def read(path):
    require(path.is_file() and not path.is_symlink())
    return json.loads(path.read_text(encoding='utf8'))


def items(q, version, stage, current=False):
    require(version in q.versions() and (stage in changes.STAGES or stage == 'all'))
    root = q.DATA / 'exports' / version
    meta = read(root / 'changes.json')
    require(meta['source'] == q.HASH)
    result = []
    for key in changes.STAGES:
        if stage not in (key,'all'):continue
        if not current:
            if key not in meta['stages']:continue
            data=read(root/'changes'/(key+'.json'))
        else:
            require(stage==key=='sketch')
            state=read(root/'edit.json')
            data=changes.compare(q,q.INITIAL,state)
            data={'changes':data.get('sketch',[])}
        for row in data['changes']:
            if key != 'sketch':
                result.append(dict(row, stage=key))
                continue
            sides = {k: row[k] for k in ('before','after') if k in row}
            fields = set().union(*(set(value) for value in sides.values()))
            parts = sorted(k for k in fields if k.startswith('layer/'))
            if any(s.get('note') for s in sides.values()):
                parts.append('note')
            if not parts:
                parts.append('frame')
            for part in parts:
                entry = dict(id=row['id'], stage=key, part=part)
                for label, value in sides.items():
                    if part not in value and part != 'frame':
                        continue
                    side = {k:value[k] for k in ('frame','a','b','start','end','units','canvas') if k in value}
                    if part.startswith('layer/'):
                        side['layer'] = value[part]
                        side.update({k:value[part][k] for k in ('a','b','start','end','units') if k in value[part]})
                    if part == 'note':
                        side['note'] = value.get('note','')
                    entry[label] = side
                entry['op'] = 'add' if 'before' not in entry else 'delete' if 'after' not in entry else 'update'
                result.append(entry)
    return meta, result


def context(q, stamp, row, label):
    sid = row['id'].removeprefix('sketch/')
    require(re.fullmatch(r'[A-Za-z0-9_-]{1,64}',sid) and stamp in q.versions())
    src = q.DATA/'exports'/stamp/'sketches'/sid
    require(src.resolve().is_relative_to(q.DATA.resolve()))
    data = read(src/'directions.json')
    require(data['source']==q.HASH and data['id']==sid)
    return src, data


def request_path(q,version,token):
    require(isinstance(token,str) and re.fullmatch('[0-9a-f]{24}',token) and version in q.versions())
    root=q.DATA/'requests'/version/token
    require(all(not p.is_symlink() for p in (root.parent.parent,root.parent,root)))
    require(root.resolve().is_relative_to(q.DATA.resolve()))
    path=root/'request.json'
    require(path.is_file() and not path.is_symlink())
    return path


def preview(src,image,layer,path):
    # Compose one layer only. The protected region stays unpainted.
    with Image.open(src/'original.png') as base, Image.open(image) as ink, Image.open(src/'preserve.png') as keep:
        require(base.size==ink.size==keep.size)
        paint=ink.convert('RGBA')
        alpha=paint.getchannel('A').point(lambda x:round(x*min(.65,layer.get('opacity',1))))
        if layer['kind']!='protect':
            alpha=ImageChops.subtract(alpha,keep.convert('L'))
        paint.putalpha(alpha)
        Image.alpha_composite(base.convert('RGBA'),paint).save(path)


def outline(q, version, stage):
    meta, rows = items(q, version, stage)
    def compact(row, label):
        side = row[label]
        if row['stage']!='sketch':
            return side
        stamp = version if label=='after' else meta['baseline']
        src, data = context(q,stamp,row,label)
        layer = side.get('layer',{})
        return dict(start=side['start'],end=side['end'],frame=side['frame'],units=side['units'],
                    kind=layer.get('kind',row['part']),meaning=layer.get('meaning'),target=layer.get('target',''),replacement=layer.get('replacement',''),
                    text=layer.get('instruction') or side.get('note',''),
                    keep=data.get('keep',[]),base=data.get('reference',{}).get('name',''),
                    image=layer.get('asset',''))
    return [dict(stage=r['stage'],id=r['id'],op=r['op'],
                 **{k:compact(r,k) for k in ('before','after') if k in r}) for r in rows]


def focus(q,version,stage,indices,current=None,scope=None,task_id=None,embedded=False,delta_only=False):
    # A request from the canvas targets saved layer IDs even if the last delta
    # did not modify these layers. History requests still use the actual delta.
    meta, rows = items(q,version,stage,current is not None)
    previous=meta['baseline']
    state=read(q.DATA/'exports'/version/'edit.json')
    delta=None
    extra={}
    if current is not None:
        task=None
        if scope is not None or task_id:
            require(version==q.latest())
            if task_id:
                task=reviewflow.find(state['review']['tasks'],task_id)
                scope=scope or task
                current=task['layers']
                reviewflow.check_links(reviewflow.layers(state),task)
        require(stage=='sketch' and isinstance(current,list) and (current or task) and len(current)<=48000 and
                all(isinstance(k,str) for k in current))
        # Keep the visible card order in the prompt and request, even for UUIDs.
        targets={r['id']+'/'+r['part']:r for r in rows if 'after' in r}
        require(len(set(current))==len(current) and all(key in targets for key in current))
        if not task and scope is not None and not embedded:
            delta=editions.delta(q,state,current,scope)
            if delta_only:
                require(delta['previous'] and delta['changed'])
                current=delta['changed']
        chosen=[targets[key] for key in current]
        # A valid drawing needs no caption. A fully erased bitmap has no
        # position to communicate, even when a legacy edit still has strokes.
        # Only check requested current layers, never an earlier delta/deletion.
        for row in chosen:
            layer=row['after']['layer']
            with Image.open(q.asset(layer['asset'],'ref')) as image:
                if not image.convert('RGBA').getchannel('A').getbbox():
                    raise ValueError('마스크 누락')
        if scope is not None:
            if task:
                require(all(reviewflow.overlap(r['after'],scope['a'],scope['b']) for r in chosen))
            extra=reviewflow.prepare(q,state,chosen,scope,task)
        meta=dict(meta,baseline='initial')
    else:
        require(isinstance(indices,list) and indices and all(type(i)==int and 0<=i<len(rows) for i in indices))
        chosen = [rows[i] for i in sorted(set(indices))]
    # Never point a partial request at a combined drawing, full directions file
    # or merged edit mask. Keep the immutable reference and protection mask.
    base = q.DATA/'requests'/version
    require(base.resolve().is_relative_to(q.DATA.resolve()))
    base.mkdir(parents=True,exist_ok=True)
    mode='task' if task_id else 'selection' if current is not None else 'delta'
    effective='sketch' if all(row['stage']=='sketch' for row in chosen) else stage
    contract=handoff.selection_context(q,version,effective,state,previous,mode)
    ranges=[(extra['scope']['a'],extra['scope']['b'])] if 'scope' in extra else handoff.ranges(chosen)
    rules=editions.approved(q,ranges)
    if rules:contract['approvedRules']=rules
    if delta_only and delta:
        contract['previousRequest']=delta['previous']
        contract['comparison'].update(mode='selection',changesOnly=True)
    contract['analysisContext']=handoff.analysis_context(q,ranges)
    if any(r['stage']=='sketch' for r in chosen):
        contract['drawingGuide']=handoff.DRAWING_GUIDE
    contract.update(environment=handoff.environment(q),reading=handoff.reading('selection'))
    delivery=handoff.standalone(q,version,chosen,extra) if effective=='sketch' and not embedded else None
    if embedded:
        contract['delivery']=dict(role='Input only. Use the enclosing job for all output and approvals.')
    elif delivery:
        contract['delivery']=delivery
        if not extra:
            a,b=reviewflow.bounds(q,delivery['scope'])
            contract.update(scope=reviewflow.span(q,a,b),current=reviewflow.sources(q,state,a,b))
    if not extra and not delivery:
        contract['reading']['required']=['policy','delivery','changes']
    contract['bundleSchema']='rea.results/1'
    contract['bundleHeader']=dict(schema='rea.results/1',source=q.HASH,size=list(q.size),fps=str(q.FPS))
    identity=[stage,chosen,meta['baseline'],contract]
    if extra:identity.append(extra)
    signature = json.dumps(identity,sort_keys=True,ensure_ascii=False).encode()
    dest = base/hashlib.sha256(signature).hexdigest()[:24]
    require(not dest.is_symlink())
    path = dest/'request.json'
    if not path.exists():
        with TemporaryDirectory(dir=base) as tmp:
            work = Path(tmp)
            for i,row in enumerate(chosen):
                if row['stage']!='sketch':
                    continue
                for label in ('before','after'):
                    if label not in row:
                        continue
                    side = row[label]
                    src,data = context(q,version if label=='after' else meta['baseline'],row,label)
                    side.update(reference=data.get('reference',dict(key='source',frame=data['frame'])),
                                keep=data.get('keep',[]),original=str(src/'original.png'),
                                preserve=str(src/'preserve.png'))
                    if 'layer' not in side:
                        continue
                    layer = side['layer']
                    image = q.asset(layer['asset'],'ref')
                    layer['png']=str(image)
                    for c in layer.get('commands',[]):
                        if c.get('asset'):
                            c['assetPath']=str(q.asset(c['asset'],'ref'))
                    if layer.get('ref'):layer['ref_path']=str(q.asset(layer['ref'],'ref'))
                    layer['meaning']=sketches.meaning(layer)
                    name=f'{i}-{label}-preview.png'
                    preview(src,image,layer,work/name)
                    side['preview']=str(dest/name)
                    if layer['meaning']=='mask':
                        with Image.open(image) as im, Image.open(src/'preserve.png') as protect:
                            mask=im.convert('RGBA').getchannel('A').point(lambda a:255 if a>5 else 0)
                            require(mask.size==protect.size)
                            name=f'{i}-{label}-mask.png'
                            ImageChops.subtract(mask,protect.convert('L')).save(work/name)
                            side['mask']=str(dest/name)
                        if layer['kind']=='replace':
                            side.update(add_mask=side['mask'],remove_mask=side['mask'])
            result=dict(schema='rea.request/1',source=q.HASH,version=version,baseline=meta['baseline'],
                        stage=stage,fps=meta['fps'],units=changes.affected_units(chosen),
                        instructions=('Apply the selected current state, not a historical diff. ' if current is not None
                                      else 'Apply only the listed changes against baseline. ')+
                                     'Frame ranges are zero-based [a,b). '+sketches.NOTICE,
                        changes=chosen,**contract)
            result['clarifications']=handoff.clarifications(chosen)
            (work/'output').mkdir()
            if extra:
                result.update(extra)
                if task:result['units']=extra['scope']['units']
                result['warnings']=reviewflow.warnings(result)
                result['warnings']+=reviewflow.audit(q,state,current[:128])
                if len(current)>128:result['warnings'].append(dict(code='limit'))
                result['instructions']+=' Use current as the edit input. Older references and out-of-range anchors are examples only. Never edit outside scope or apply a mismatched mask without realigning it.'
            if delivery and delivery['trackable']:
                import deliveries, workflow
                ids=[r['id']+'/'+r['part'] for r in chosen]
                text='\n'.join(dict.fromkeys(workflow.direction(r['after']['layer']) for r in chosen)).strip()
                record=task if task_id else dict(title=q.name[:150],text=text[:4000] or q.name[:150],layers=ids,**delivery['scope'])
                result['optionalBundle']=deliveries.spec(q,state,record,version,dest.name)
            (work/'request.json').write_text(json.dumps(result,separators=(',',':'),ensure_ascii=False),encoding='utf8')
            try:
                work.rename(dest)
            except OSError:
                if not path.is_file():raise
    response=dict(path=str(path),data=read(path))
    if delta and delta['previous']:
        response['deltaCount']=len(delta['changed'])
    return response
