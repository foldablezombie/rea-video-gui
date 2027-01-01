"""Readable recipe evidence and matching on the shared REA source clock."""
import re


def prose(value):
    """Flatten simple Markdown without passing tables, links or code fences into a recipe."""
    result = []
    fenced = False
    for raw in value.splitlines():
        text = raw.strip()
        if text.startswith(('```', '~~~')):
            fenced = not fenced
            continue
        if not text or fenced or re.fullmatch(r'`?[0-9]{20,}`?', text):
            continue
        text = re.sub(r'!?\[([^]]*)\]\([^)]+\)', r'\1', text)
        text = re.sub(r'^#{1,6}\s+|^[-*+]\s+', '', text).replace('**', '').replace('`', '')
        if '|' in text:
            parts = [s.strip() for s in text.strip('|').split('|')]
            if all(re.fullmatch(r':?-+:?', s) for s in parts):
                if result and ' · ' in result[-1]:
                    result.pop()
                continue
            text = ' · '.join(s for s in parts if s and s not in ('—','listen'))
        if text:
            result.append(text)
    return '\n'.join(result)


# Restrict unlabeled prompt fragments to drawing-specific vocabulary. Do not carry
# camera, costume, scene layout or anatomy directives from neighboring clauses.
ART = re.compile(r'\b(?:2d|3d|illustration|animation|outlines?|line(?:work| art| weight| thickness)?|strokes?|'
                 r'palette|pastels?|hatching|texture[ds]?|watercolou?r|cel.shad\w*|hand.drawn|'
                 r'flat fills?|ink|pencil|brush\w*|art style|visual style|shading|paper grain)\b|'
                 r'그림체|화풍|선[의 ]?굵기|색감|종이결|윤곽선|색조|파스텔|수채화|질감|펜선|채색|팔레트|线条|画风|画風|色彩', re.I)
OTHER = re.compile(r'\b(?:camera|framing|pose|costumes?|clothes|clothing|outfits?|characters?(?! animation)|models?|'
                   r'proportions?|hats?|paws?|faces?|bodies|floor|backgrounds?|backdrop|furniture|wall|ey[es]+|angle|zoom|pan|'
                   r'lighting setup|props?|shot|dialogue|keep|retain|lock(?:ed)?|preserve|replace|do not)\b|'
                   r'카메라|의상|인물|캐릭터|배역|옷차림|동작|자세|소품|배경|구도|장면 전환|바닥|배치|镜头|服装|カメラ',re.I)


def style_notes(explicit, prompts=''):
    parts = []
    seen = set()
    def accept(fragment, labeled):
        fragment = fragment.strip(' .:·-')
        if not fragment or OTHER.search(fragment) or (not labeled and not ART.search(fragment)):
            return
        if fragment.casefold() in ('color palette','colour palette','art style','visual style'):
            return
        if fragment.casefold() not in seen:
            seen.add(fragment.casefold())
            parts.append(fragment[:350])
    for text, labeled in [(s, True) for s in explicit if s]+[(prompts, False)]:
        for sentence in re.split(r'[.!?。\n]', text):
            if not labeled:
                if not re.match(r'\s*(match|keep|preserve|retain|use|draw|render|illustration|style|flat|soft|rounded|hand.drawn|2d|그림체|화풍|선 굵기)\b',sentence,re.I):
                    continue
                sentence = sentence.split(':',1)[-1]
            for fragment in re.split(r'[,;，、·]|\s+(?:and|but|그리고|및)\s+',sentence):
                accept(fragment, labeled)
    return ' · '.join(parts[:24])


def seconds(value):
    return f'{value:.3f}'.rstrip('0').rstrip('.')


def duration(a,b):
    return seconds(a)+'–'+seconds(b)+' s'


def span(a,b,fps):
    return duration(a/fps,b/fps) if fps else f'[{a}, {b}) f'


def source_rows(shots):
    out = []
    for i,s in enumerate(shots[:500],1):
        try:
            a,b = float(s['start']),float(s['end'])
            if not 0 <= a < b < 1e7:
                continue
        except (KeyError, ValueError, TypeError, OverflowError):
            continue
        text = next((v for v in (s.get('seen'),s.get('story'),s.get('title'),s.get('text'))
                     if isinstance(v,str) and v.strip()),'')
        out.append(dict(shot=i, start=a, end=b, time=duration(a,b), text=prose(text[:500])[:250]))
    return out


def align(shots, edits, patches, fps, headings):
    """Split on edit/replacement boundaries. A patch takes precedence only where it overlaps."""
    if not fps or not (edits or patches):
        return []
    timed = []
    for label in headings:
        match = re.match(r'^(\d{1,6}(?:\.\d+)?)\s*(?:초|s)\s*[·:–-]?\s*(.*)', label)
        if match and match[2]:
            timed.append((round(float(match[1])*fps),match[2]))
    result = []
    for shot in source_rows(shots):
        start,stop = round(shot['start']*fps),round(shot['end']*fps)
        if start>=stop:
            continue
        layers = [(a,b,n,updated) for items,updated in ((patches,True),(edits,False))
                  for a,b,n in items if a<stop and b>start]
        edges = sorted({start,stop}|{x for a,b,_,_ in layers for x in (a,b) if start<x<stop})
        pieces = []
        for a,b in zip(edges,edges[1:]):
            chosen = next(((n,u) for left,right,n,u in layers if left<=a<right),None)
            if not chosen:
                continue
            name,updated = chosen
            if pieces and pieces[-1]['clip']==name and pieces[-1]['revised']==updated and pieces[-1]['end']==a:
                pieces[-1]['end']=b
            else:
                pieces.append(dict(first=a,end=b,clip=name,revised=updated))
        for piece in pieces:
            a,b = piece['first'],piece['end']
            piece['time'] = span(a,b,fps)
            piece['notes'] = [name for t,name in timed if a<=t<b] if piece['revised'] else []
        result.append(dict(**shot,parts=pieces,revised=any(p['revised'] for p in pieces)))
    return result


def audio_notes(verification, validation, has_audio):
    if has_audio is False:
        return ''
    tracks = verification.get('full')
    tracks = tracks if isinstance(tracks,list) else []
    track = next((t for t in tracks if isinstance(t,dict) and isinstance(t.get('channels'),int)),{})
    info = []
    if track:
        info = [str(track.get('codec_name','')).upper(),str(track['channels'])+' ch']
        try:
            d=float(track.get('duration'))
            if 0<d<1e7:
                info.append(seconds(d)+' s')
        except (ValueError,TypeError):
            pass
    elif has_audio:
        info = ['Audio track ✓']
    checks = verification.get('audio_outside_edit') if verification else validation.get('audio_check')
    if isinstance(checks,dict):
        offsets = [s['offset_ms'] for s in checks.values() if isinstance(s,dict) and
                   type(s.get('offset_ms')) in (float,int) and abs(s['offset_ms'])<1e7]
        if offsets:
            info += [f'Δt max {max(map(abs,offsets))} ms (n={len(offsets)})']
    return ' · '.join(filter(None,info))
