"""Read-only recipe discovery. Sources are evidence, never executable instructions."""
import json
import math
import os
from collections import Counter
from pathlib import Path
import re
import yaml

import recipes
import recipe_notes as notes
from handoff import parse_cues
import runtime


def plain(value, limit=400):
    """Format only selected fields. Never follow filenames embedded in JSON."""
    if isinstance(value, list):
        return ' · '.join(filter(None, (plain(v, limit) for v in value[:40])))[:limit]
    if not isinstance(value, (str, float, int)):
        return ''
    return ' '.join(str(value).split())[:limit]


def rows(value):
    return [v for v in value if isinstance(v, dict)] if isinstance(value, list) else []


def obj(value):
    return value if isinstance(value, dict) else {}


def lines(*values):
    return '\n'.join(v.strip() for v in values if v and v.strip())[:8500]


def join(*values):
    return ' · '.join(v for v in values if v)


def timed(row):
    return plain(row['start'])+'s' if plain(row.get('start')) else ''


def draft(name, **sections):
    return recipes.validate(dict(name=plain(name, 86),
                                 sections={k: v for k, v in sections.items() if v}))


def storyboard(doc, label):
    story = obj(doc.get('story'))
    shots = rows(doc.get('storyboard'))
    ref = obj(doc.get('reference_design'))
    rules = obj(doc.get('consistency_contract'))
    style = obj(ref.get('style_reference'))
    title = plain(story.get('title')) or plain(doc.get('title')) or label
    visual = [plain(rules.get('fixed_style_traits') or style.get('fixed_style_traits'), 1600)]
    for c in rows(rules.get('characters') or ref.get('characters'))[:20]:
        visual.append(plain(c.get('identity_anchor')) or join(plain(c.get('character_name')), plain(c.get('fixed_traits'))))
    structure = [plain(story.get(k)) for k in ('summary', 'theme', 'tone')]
    motion, speech = [], []
    sound = [plain(doc.get('music_direction'))]
    voice = doc.get('voice_direction')
    if isinstance(voice, dict):
        sound.extend(join(plain(k), plain(v)) for k, v in list(voice.items())[:32])
    else:
        sound.append(plain(voice))
    structure.append(plain(obj(doc.get('reference_notes')).get('timing')))
    quality = [plain(rules.get('allowed_style_variations'))]
    for shot in shots[:100]:
        at = timed(shot) or plain(shot.get('id'))
        name = plain(shot.get('title'))
        if name:
            structure.append(join(at, name))
        action = join(plain(shot.get('action') or shot.get('description') or shot.get('scene_description')),
                      *(plain(shot.get(k)) for k in ('framing', 'camera_movement', 'transition', 'direction')))
        if action:
            motion.append(join(at, action))
        for field, target in [('dialogue', speech), ('sfx', sound)]:
            v = shot.get(field)
            if rows(v):
                v = [join(plain(s.get('speaker')), plain(s.get('text') or s.get('cue'))) for s in rows(v)[:24]]
            if plain(v):
                target.append(join(at, plain(v)))
        for key, target in [('narration', speech), ('subtitle_text', speech), ('continuity_notes', motion)]:
            text = plain(shot.get(key))
            if text and text not in target:
                target.append(text)
    return draft(title, structure=lines(*structure), visual=lines(*visual), motion=lines(*motion),
                 audio=lines(*sound), copy=lines(*speech), quality=lines(*quality))


def matches_timeline(shots, timeline):
    if not shots or len(shots) != len(timeline):
        return False
    try:
        return all(math.isclose(float(a['start']), float(b['start']), abs_tol=.01, rel_tol=0)
                   and (not a.get('title') or not b.get('title') or a['title'] == b['title'])
                   for a,b in zip(shots,timeline))
    except (KeyError, TypeError, ValueError, OverflowError):
        return False


def edits_recipe(edits, timeline, label):
    """Keep factual edit settings separate from authored storyboard directions."""
    cuts = {}
    for key, value in list(obj(edits).items())[:200]:
        if isinstance(value, dict):
            cuts[str(key)] = dict(value)
    for i, row in enumerate(timeline[:200], 1):
        key = plain(row.get('cut')) or f'{i:02}'
        cuts.setdefault(key, {}).update(row)
    structure, motion, audio = [], [], []
    for key, row in cuts.items():
        prefix = '#'+plain(key, 24)
        title = join(timed(row), plain(row.get('title')), plain(row.get('duration'))+'s' if plain(row.get('duration')) else '')
        if title:
            structure.append(join(prefix, title))
        for keys, dest in [(('offset', 'speed', 'fade'), motion), (('gain_db', 'speech'), audio)]:
            fields = []
            for k in keys:
                value = row.get(k, row.get('in') if k == 'offset' else None)
                if plain(value):
                    fields.append(k+' '+plain(value))
            if fields:
                dest.append(join(prefix, *fields))
    return draft(label, structure=lines(*structure), motion=lines(*motion), audio=lines(*audio)), len(cuts)


def labeled_notes(text, pattern):
    """Collect named fields or a bounded Markdown section, never the surrounding report."""
    result = []
    inside = False
    for raw in text.splitlines():
        line = raw.strip()
        if line.startswith('#'):
            inside = bool(re.fullmatch(pattern, line.lstrip('# ').strip('* '), re.I))
            continue
        cleaned = line.lstrip('-+ ').replace('**', '')
        match = re.match('(?:'+pattern+r')\s*[:：]\s*(.+)', cleaned, re.I)
        if match:
            result.append(plain(match[1], 650))
        elif inside and line:
            result.append(plain(line, 450))
        if len(result) >= 8:
            break
    return lines(*dict.fromkeys(result))


STYLE = r'visual style|art style|linework|color palette|colour palette|그림체|화풍|시각 스타일|색상 팔레트|画风|视觉风格|画風'
CHECKS = r'qa|quality checks?|quality control|review checklist|validation checks?|검수|검수 기준|품질 검사|质量检查|品質チェック'


def shot_style(doc, topics):
    explicit = [plain(doc.get(k)) for k in ('visual_style','art_style','palette')]
    return notes.style_notes(explicit+[labeled_notes(topics.get(k,''), STYLE)
                                       for k in ('cast','content','packaging','visual','style')])


def file_label(path):
    return plain(path).replace('\\','/').rsplit('/',1)[-1]


def frame_range(start, end):
    if type(start) is int and type(end) is int and 0 <= start < end:
        return f'[{start}, {end}) f'
    return ''


def dialogue_evidence(root, current, q, files, issues):
    # Only a sidecar for the selected video or the project's per-base return file.
    key = next((k for k in getattr(q,'BASES',{}) if q.FILES.get(k)==current), 'source')
    output = q.DATA/'transcripts'/(key+'.vtt')
    candidates = [(q.DATA,output)]
    if safe_path(root,current.parent):
        candidates += [(root,current.with_suffix(ext)) for ext in ('.vtt','.srt')]
        try:
            for sub in sorted(current.parent.iterdir()):
                if sub.name.startswith(current.stem+'.') and re.fullmatch(
                    r'[a-zA-Z]{2,3}(?:[-_][A-Za-z0-9]{2,8})?\.(?:vtt|srt)',sub.name[len(current.stem)+1:]):
                    candidates.append((root,sub))
        except OSError:
            pass
    for base,path in candidates[:20]:
        if not safe_path(base,path) or not path.is_file():
            continue
        try:
            if path.stat().st_size>2_000_000:
                raise ValueError()
            cues=parse_cues(path.read_text(encoding='utf-8-sig'))
            valid=[join(notes.duration(c['start'],c['end']),plain(c.get('speaker')),plain(c['text']))
                   for c in cues if 0<=c['start']<c['end']<=q.SHEET['duration']+.1 and plain(c['text'])]
            if not valid:
                raise ValueError()
            files.append(str(path))
            return lines(*valid[:500]),path.name,str(output)
        except (OSError,ValueError):
            issues.append(path.name)
    return '', '', str(output)


def remake_evidence(root, current, q, read, audio):
    """One draft for the base remake plus the selected render's own revision evidence."""
    evidence = []
    def collect(path, text=False):
        data = read(path, text)
        if data:
            evidence.append(path.relative_to(root).as_posix())
        return data

    intent_file = (Path(q.PKG) if q.PKG else root/'package')/'remake/intent.yaml'
    intent = obj(collect(intent_file)) if intent_file.is_relative_to(root) else {}
    units = obj(collect(root/'work/units.json'))
    fragments = obj(collect(root/'work/fragments.json'))
    edit = collect(root/'work/edit.json')
    plan = obj(collect(root/'out/qa/edit_plan.json'))
    validation = obj(collect(root/'out/qa/edit_plan_validation.json'))
    # A nested output folder owns its sibling QA and prompts. Never collect other revisions.
    revision = current.parent.parent if current.parent.name in ('output','out') else None
    prompts, timeline, verification = '', [], {}
    if revision and revision != root and revision.is_relative_to(root):
        prompts = collect(revision/'prompts.md', True) or ''
        timeline = rows(collect(revision/'qa/timeline.json'))
        verification = obj(collect(revision/'qa/verification.json'))
    if not evidence:
        return None

    cast = [plain(s.get('from'))+' → '+plain(s.get('to')) for s in rows(intent.get('swaps'))[:60]
            if plain(s.get('from')) and plain(s.get('to'))]
    changes = [join(plain(r.get('at'))+'s' if plain(r.get('at')) else '', plain(r.get('now')))
               for r in rows(intent.get('adapt'))[:100] if plain(r.get('now'))]
    fps = float(getattr(q,'FPS',0) or 0)
    edit_spans, patch_spans = [], []
    unit_lines = []
    for key, unit in list(units.items())[:200]:
        if not isinstance(unit, dict):
            continue
        span = frame_range(unit.get('start'), unit.get('end'))
        shots = (plain(unit['first']) if unit['first']==unit['last'] else
                 plain(unit['first'])+'–'+plain(unit['last'])) if 'first' in unit and 'last' in unit else ''
        if shots or span:
            unit_lines.append(join(notes.span(unit['start'],unit['end'],fps) if span else '',plain(key), '#'+shots if shots else ''))
    edit_list = edit if isinstance(edit, list) else obj(edit).get('edits')
    if not edit_list:
        edit_list = plan.get('edits')
    cuts = []
    for e in edit_list[:300] if isinstance(edit_list,list) else []:
        if isinstance(e, dict):
            e = [e.get(k) for k in ('timeline_in','timeline_out_exclusive','source')]
        if isinstance(e, list) and len(e)>=3 and frame_range(e[0],e[1]):
            name=file_label(e[2])
            edit_spans.append((e[0],e[1],name))
            cuts.append(join(notes.span(e[0],e[1],fps),name))
    transitions = rows(fragments.get('transitions'))
    trans = Counter(plain(t.get('type')) for t in transitions)
    patch_spans = [(s['first'],s['end_exclusive'],file_label(s.get('source')))
                   for s in timeline[:300] if frame_range(s.get('first'),s.get('end_exclusive'))]
    segments = [join(notes.span(a,b,fps),name) for a,b,name in patch_spans]
    headings = [plain(t,180) for t in re.findall(r'^##[ \t]+(.+)$', prompts, re.M)[:60]]
    style = [plain(intent.get('visual_style') or intent.get('style')), labeled_notes(prompts,STYLE)]
    visual = notes.style_notes(style,prompts)
    checks = []
    for key in ('ok','continuous'):
        if isinstance(validation.get(key),bool):
            checks.append(f'edit_plan · {key} = {validation[key]}')
    changed = verification.get('changed_frames')
    if isinstance(changed,list) and len(changed)==2 and all(type(n) is int for n in changed):
        checks.append(f'changed_frames · {changed[0]}–{changed[1]} f')
    offsets = [s['offset_ms'] for s in obj(verification.get('audio_outside_edit')).values()
               if isinstance(s,dict) and type(s.get('offset_ms')) in (int,float) and math.isfinite(s['offset_ms'])]
    if offsets:
        checks.append(f'audio_outside_edit · max |Δ| = {max(map(abs,offsets))} ms')
    if prompts:
        checks.append(labeled_notes(prompts, CHECKS))
    transitions_text = join(*(f'{name} × {n}' for name,n in trans.items() if name))
    structure = lines(transitions_text, *unit_lines, *cuts)
    motion = lines(*changes, *headings, *segments)
    sound = notes.audio_notes(verification, validation, audio)
    if audio is not False and revision and revision!=root and verification:
        mix=revision/'qa/mix.wav'
        if safe_path(root,mix) and mix.is_file():
            evidence.append(mix.relative_to(root).as_posix())
            sound=join(sound,'mix.wav')
    result = draft(current.stem, structure=structure, visual=visual, audio=sound,
                   motion=motion, quality=lines(*checks))
    # Cast mappings are shown as evidence, not imported into the art style or project cast.
    facts = dict(swaps=len(cast), adapt=len(changes), units=len(unit_lines), edits=len(cuts),
                 transitions=len(transitions), segments=len(segments))
    return dict(name=result['name'], id='remake · '+current.name, recipe=result, evidence=evidence,
                alignment=notes.align(getattr(q,'SHOTS',[]),edit_spans,patch_spans,fps,headings),
                frameDetails=[join(frame_range(a,b),n) for a,b,n in patch_spans+edit_spans],
                cast=cast, facts=facts, count=len(rows(fragments.get('shots'))) or len(getattr(q,'SHOTS',[])),
                duration=plain(q.SHEET.get('duration')), current=current.name)


def reference(doc, shots, topics, label, checks=()):
    def topic(key):
        text = topics.get(key, '')
        if text.startswith('---'):
            text = text.split('---', 2)[-1]
        return notes.prose(text.strip()[:16000])[:3600]
    cameras = Counter(plain(s.get('camera_text') or s.get('camera'), 80) for s in shots)
    cameras.pop('', None)
    mix = join(*(plain(k)+' '+plain(v) for k, v in list(obj(doc.get('made_mix')).items())[:20]))
    beats, motion = [], []
    for s in shots[:120]:
        at = timed(s)
        beats.append(join(at, plain(s.get('story') or s.get('title') or s.get('seen'), 130)))
        action = join(*(plain(s.get(k), 120) for k in ('act', 'camera_text', 'transition_text')))
        if action:
            motion.append(join(at, action))
    shots_readable=notes.source_rows(shots)
    if shots_readable:
        beats=[join(s['time'],'#'+str(s['shot']),s['text']) for s in shots_readable]
    captions = [plain(c.get('text')) for c in rows(doc.get('transcript') or doc.get('captions'))[:100]]
    quality = [labeled_notes(topics.get('remake',''), CHECKS), labeled_notes(topics.get('content',''), CHECKS)]
    quality.extend(join(plain(c.get('unit')), plain(c.get('level')), plain(c.get('msg')))
                   for c in checks[:60] if isinstance(c,dict) and c.get('msg'))
    rhythm = topic('rhythm')
    # The generated REA report also contains a long per-frame index. Its cut
    # times are already in the shot list, so keep the measured pace here.
    pace = re.search(r'^([0-9.]+ cuts a minute, mean shot [0-9.]+s)', rhythm, re.M)
    if pace and '@number' in rhythm:
        rhythm = pace[1]
    if shots_readable and any(s['text'] for s in shots_readable):
        structure = lines(mix, rhythm, *beats)
    else:
        structure = lines(mix,topic('content'),rhythm,*beats)
    return draft(label, structure=structure,
                 visual=shot_style(doc, topics),
                 motion=lines(join(*(f'{k} × {n}' for k, n in cameras.most_common(20))), *motion, topic('moments')),
                 audio=lines(topic('sound')), copy=lines(*captions), quality=lines(*quality))


def safe_path(base, path):
    try:
        return path.resolve().is_relative_to(base) and not path.is_symlink()
    except (OSError, RuntimeError):
        return False


def project_root(q):
    root = q.PROJECT.resolve()
    # Also recognize a directly opened output/flow/<movie> from a Cinema project.
    if root.name == 'flow' and root.parent.name == 'output':
        parent = root.parent.parent
        marker = parent/'inputs/flow/edits.json'
        if safe_path(parent, marker) and marker.is_file() and (root/'timeline.json').is_file():
            return parent
    return root


def discover(q, base=None):
    if base is not None and (not isinstance(base,str) or base not in q.BASES):
        raise ValueError('기준 영상')
    current = q.FILES[base or 'original']

    root = project_root(q)
    destination = q.DATA/'capsules'
    project, analysis, issues, files = [], [], [], []
    home = Path(os.environ.get('CODEX_HOME') or Path.home()/'.codex').expanduser()
    builtins = home/'skills/capsule-cinema/capsules'

    def packages(base, path):
        if not safe_path(base, path) or not path.is_dir():
            return []
        try:
            return recipes.catalog(path)
        except (OSError, ValueError, RuntimeError, yaml.YAMLError):
            issues.append(path.name)
            return []

    def read(path, text=False):
        if not safe_path(root, path) or not path.is_file():
            return None
        try:
            if path.stat().st_size > (350000 if text or path.suffix=='.yaml' else 12000000):
                raise ValueError()
            data = path.read_text(encoding='utf-8-sig')
            if path.suffix == '.yaml':
                result = yaml.safe_load(data)
            else:
                result = data if text else json.loads(data)
            if not result or not isinstance(result, (dict, list, str)) or (not text and isinstance(result, str)):
                raise ValueError()
            files.append(str(path))
            return result
        except (ValueError, OSError, RecursionError, yaml.YAMLError):
            issues.append(path.relative_to(root).as_posix())
            return None

    def entry(group, recipe, source, doc, count, matched=False):
        if not recipe['sections']:
            issues.append(source)
            return
        group.append(dict(name=recipe['name'], recipe=recipe, id=source, count=count, matched=matched,
                          duration=plain(doc.get('duration'), 20), aspect=plain(doc.get('aspect_ratio') or doc.get('aspect'), 20)))

    # The explicit output directory wins over older, auto-derived drafts.
    seen = set()
    for location, sub in [(q.DATA, 'capsules'), (root, 'capsules'), (root, 'recipes'), (root, 'output/capsules'), (root, '')]:
        for item in packages(location, location/sub):
            if item['path'] not in seen:
                seen.add(item['path'])
                project.append(item)
    has_audio = getattr(q,'audio',{}).get(base or 'source')
    remake = remake_evidence(root, current, q, read, has_audio)
    if remake:
        project.append(remake)
    edits = read(root/'inputs/flow/edits.json')
    timepath = current.parent/'timeline.json'
    timeline = rows(read(timepath))
    boards = []
    output = root/'output'
    versions = []
    if safe_path(root, output) and output.is_dir():
        try:
            versions = sorted((d for d in output.iterdir() if re.fullmatch(r'v[0-9]{1,6}', d.name)),
                              key=lambda d: int(d.name[1:]), reverse=True)[:10]
        except OSError:
            issues.append('output')
    for folder in [*versions, output, root, root/'work']:
        path = folder/'storyboard.json'
        doc = obj(read(path))
        if doc:
            shots = rows(doc.get('storyboard'))
            entry(boards, storyboard(doc, root.name), path.relative_to(root).as_posix(), doc,
                  len(shots), matches_timeline(shots, timeline))
    project.extend(sorted(boards, key=lambda board: not board['matched']))
    if edits or timeline:
        label = join('inputs/flow/edits.json' if edits else '', timepath.relative_to(root).as_posix() if timeline else '')
        recipe, count = edits_recipe(edits, timeline, root.name+' · Edit')
        entry(project, recipe, label, q.SHEET, count)

    transcript, caption_name, caption_output = dialogue_evidence(root,current,q,files,issues)
    if remake:
        if transcript:
            remake['recipe']['sections']['copy'] = transcript
            remake['evidence'].append(caption_name)
        for sub in remake['evidence']:
            if sub.endswith('/mix.wav'):
                files.append(str(root/sub))
    elif transcript:
        entry(project, draft(current.stem,copy=transcript),caption_name,q.SHEET,0)
    production_files = files.copy()
    package = q.PKG or getattr(q, 'analysis', None)
    if package:
        package = Path(package).resolve()
        for p in [package/'VIDEO.md', package/'breakdown.json', *(package/'video'/(k+'.md') for k in q.topics)]:
            if safe_path(package, p) and p.is_file():
                files.append(str(p))
        entry(analysis, reference({}, q.SHOTS, q.topics, q.name+' · REA Video', getattr(q,'plan_checks', [])),
              'VIDEO.md', q.SHEET, len(q.SHOTS))
        if analysis:
            analysis[-1]['sameClock'] = True
    for sub in ('inputs/reference_sheet.json', 'work/ref.json', 'reference_sheet.json'):
        doc = obj(read(root/sub))
        shots = rows(doc.get('shots'))
        if doc and shots:
            before=len(analysis)
            entry(analysis, reference(doc, shots, {}, root.name+' · REA Video'), sub, doc, len(shots))
            if len(analysis)>before and package and len(shots)==len(q.SHOTS):
                a,b = notes.source_rows(shots),notes.source_rows(q.SHOTS)
                analysis[-1]['sameClock'] = bool(a and len(a)==len(b)==len(shots) and all(
                    abs(x['start']-y['start'])<.01 and abs(x['end']-y['end'])<.01 for x,y in zip(a,b)))
                if analysis[-1]['sameClock']:
                    analysis[-1]['shotText'] = [row['text'] for row in a]

    suggestions = ''
    for sub in ('work/recipes.txt', 'recipe_options.md', 'work/recipe_options.md'):
        suggestions = read(root/sub, True)
        if suggestions:
            break
    source_files = files[len(production_files):]
    mine = packages(runtime.DATA, runtime.DATA/'recipes')
    builtin = packages(builtins.resolve(), builtins)
    if home != Path.home()/'.codex':
        fallback = Path.home()/'.codex/skills/capsule-cinema/capsules'
        ids = {r['id'] for r in builtin}
        builtin.extend(r for r in packages(fallback.resolve(), fallback) if r['id'] not in ids)
    matched = next((item['id'] for item in boards if item['matched']), '')
    return dict(project=project, analysis=analysis, mine=mine, builtin=builtin, matched=matched,
                suggestions=(suggestions or '')[:24000], issues=issues, files=files,
                destination=str(destination), video=str(q.FILES['original']), current=str(current),
                productionFiles=production_files, sourceFiles=source_files, base=base,
                transcriptPath=caption_output, subtitle=caption_name, hasAudio=has_audio)
