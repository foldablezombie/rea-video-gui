'use strict';
// The G lane mirrors the source plan. Only editable media and directions live in P.timeline.
function unitTitle(u){
 return u.id+' · '+u.start+'–'+u.end+'s · '+u.shots.map(i=>'#'+i).join(' ')
}
function selectUnit(u){
 stop();setRange(u.a,u.b,'unit','',true);inspectTab('rea');seek(Math.floor((u.a+u.b)/2));reveal()
}
function fold(title,content,expanded=false){
 const box=tag('details');box.open=expanded;
 box.append(tag('summary',title),typeof content==='string'?tag('pre',content):content);
 return box
}
function renderDetails(shots){
 const units=D.units.filter(u=>crosses(u,R));
 const box=$('unitDetail'),fields=$('reaDetail');
 box.replaceChildren(tag('small',tr('생성 단위')+' · '+(D.unitSource==='shots'?tr('임시'):D.unitSource)));
 for(const u of units){
  const b=button(unitTitle(u),()=>selectUnit(u),'unitLink');
  box.append(b);
  if(u.checks?.length)box.append(fold('⚠ '+u.id+' · '+tr('계획 검증'),u.checks.join('\n')));
  if(u.draft||u.refs?.length)box.append(fold(u.id+' · '+tr('영상 프롬프트'),[u.model,...u.refs,u.draft].filter(Boolean).join('\n')))
 }
 fields.replaceChildren();
 for(const s of shots){
  const d=s.detail;if(!d)continue;
  const confidence=d.p??d.inferred?.p;
  const label=['#'+s.id,d.made||d.inferred?.made,typeof confidence==='number'?Math.round(confidence*100)+'%':'',d.flags?.length?'⚠ '+tr('검토 필요'):''].filter(Boolean).join(' · ');
  const body=tag('div');
  const priority=['story','act','camera_detail','transition_in','layers','beats','remake_route','flags'];
  for(const k of priority.filter(k=>d[k]!=null&&String(d[k]).length)){
   const fact=tag('div',undefined,'fact');
   fact.append(tag('b',k),tag('span',typeof d[k]==='object'?JSON.stringify(d[k],null,2):String(d[k])));body.append(fact)
  }
  const rest=tag('div');
  for(const [k,v] of Object.entries(d)){
   if(priority.includes(k)||v===null||v===''||Array.isArray(v)&&!v.length)continue;
   const row=tag('div',undefined,'fact');row.append(tag('b',k),tag('span',typeof v==='object'?JSON.stringify(v,null,2):String(v)));rest.append(row)
  }
  if(s.description)rest.append(tag('pre',s.description));
  body.append(fold('VIDEO.md · #'+s.id,rest));
  fields.append(fold(label,body,shots.length===1))
 }
 for(const [name,text] of Object.entries(D.topics))fields.append(fold('video/'+name+'.md',text))
}
function updatePair(){
 for(const b of all('#keyPair button')){
  const k=b.dataset.slot,ref=val(k);b.classList.toggle('on',frameSlot===k);
  b.setAttribute('aria-pressed',String(frameSlot===k));
  b.replaceChildren(tag('span',tr(k==='ref'?'시작 프레임':'종료 프레임')));
  if(ref){const img=tag('img');img.alt='';img.src=url(ref);b.prepend(img)}
  b.onclick=()=>{frameSlot=k;gallery()}
 }
}
const productionLabels={model:'모델',mode:'제작 방식',strategy:'생성 방식',video_ref:'영상 참조',image_ref:'이미지 참조',
 max_images:'참조 이미지 수',max_ref_video_s:'참조 영상 길이 (초)'};
const optionLabels={auto:'자동 감지',none:'없음',source:'원본',ai:'전체 생성',match:'원본 방식',shoot:'실사 촬영',
 edit:'원본 동작 유지',frames:'시작·종료 프레임',keyframes:'키프레임',text:'텍스트',remix:'리믹스',depth:'깊이',edge:'윤곽선'};
const issueLabels={provisional:'임시',model_unknown:'모델 확인',replan:'계획 변경 시 생성 단위를 다시 확인하세요.',
 edit_requires_video:'원본 동작 유지 · 영상 참조 필요',outside_plan:'생성 단위 밖의 편집',check_strategy:'생성 방식 확인',
 review_keyframes:'키프레임 검토 필요',review_shot:'검토 필요',missing_pair:'시작·종료 프레임 필요',missing_keyframe:'키프레임',
 image_limit:'참조 이미지 수',reference_duration:'참조 영상 길이 (초)',duration_limit:'길이 제한',
 transition:'전환 검토',black:'검은 화면',freeze:'정지 화면',silence:'무음',peak:'피크',unavailable:'검수 불가'};
function planStatus(text=''){
 $('planStatus').hidden=!text;$('planStatus').textContent=text
}
function modelInfo(){
 const m=Object.prototype.hasOwnProperty.call(D.models,P.production.model)?D.models[P.production.model]:null;
 const info=$('modelInfo');info.replaceChildren();
 if(!m){info.append(tag('small',tr('모델 확인')));return}
 info.append(tag('b',m.name),tag('small',(m.primitives||[]).join(' · ')),fold('REA · '+tr('모델')+' · '+(typeof m.verified==='object'?[m.verified?.basis,m.verified?.date].filter(Boolean).join(' · '):m.verified||''),Object.entries(m.limits||{}).map(([key,value])=>
   key.replaceAll('_',' ')+'  ·  '+(Array.isArray(value)?value.join(' / '):value===null?'—':typeof value==='object'?JSON.stringify(value):value)).join('\n'),false))
}
function setupPlan(){
 const container=$('planControls');container.replaceChildren();
 for(const [k,title] of Object.entries(productionLabels)){
  const label=tag('label',tr(title)),el=tag(D.options[k]?'select':'input');
  el.id='plan_'+k;
  if(D.options[k]){
   for(const v of D.options[k])el.add(new Option(tr(optionLabels[v]||v)+' · '+v,v))
  }else if(k==='model'){
   const list=tag('select');list.id='modelList';
   list.add(new Option(tr('모델')+' · '+D.settings.model,''));
   list.onchange=()=>{el.value=list.value||D.settings.model;el.dispatchEvent(new Event('input'))};
   for(const [id,m] of Object.entries(D.models))list.append(new Option(m.name,id));
   list.value=D.models[P.production.model]?P.production.model:'';el.placeholder=tr('자동 감지');el.maxLength=150;label.append(list)
  }else{
   el.type='number';el.min=0;el.max=k==='max_images'?999:86400;el.step=k==='max_images'?1:0.1;
   label.append(tag('small',' · 0 = auto'))
  }
  el.value=P.production[k];
  el.oninput=()=>{
   P.production[k]=el.type==='number'?Number(el.value):el.value;
   change(true,'plan-'+k);modelInfo();planStatus(tr('계획 변경 시 생성 단위를 다시 확인하세요.'))
  };
  label.append(el);container.append(label)
 }
 modelInfo()
}
const recipeLabels={name:'레시피 이름',structure:'구성',visual:'그림체',motion:'동작',audio:'음원',copy:'대사',quality:'검수'};
function handlePlan(fn){
 return async()=>{try{planStatus();await fn()}catch(err){planStatus(err.message)}}
}
const RecipeShelf=(()=>{
 const keys=Object.keys(recipeLabels),groups=all('#recipeGroups [data-shelf]');
 let library,group='project',preview,readId=0,scanId=0,preload,external=[];
 const get=(r,k)=>k==='name'?r?.name||'':r?.sections?.[k]||'';
 const rows=()=>group==='external'?external:library?.[group]||[];
 const checked=()=>keys.filter(k=>$('take_'+k).checked&&!$('take_'+k).disabled);
 const available=()=>keys.filter(k=>!$('take_'+k).disabled);
 function counts(){
  const n=checked().length,a=available().length;
  $('recipeApply').disabled=!n;
  $('recipeApply').textContent=tr('선택 항목 적용')+' · '+n;
  $('recipeAll').disabled=!a;
  $('recipeAll').textContent=tr(n&&n===a?'선택 해제':'전체 선택')
 }
 // Keep original evidence and saved fields unchanged. Expand only generated code labels in previews.
 function displayValue(value,k,item){
  if(!item?.current||!value)return value;
  const labels=LANGUAGE==='ko'?{
   'jump_cut':'점프 컷','x-effect':'효과 전환','x-blur':'흐림 전환',whip:'빠른 카메라 전환',fade_through:'페이드 전환',
   'edit_plan':'편집 계획',continuous:'구간 연속',changed_frames:'변경 프레임',audio_outside_edit:'수정 구간 밖 음원'
  }:{jump_cut:'Jump cut','x-effect':'Effect transition','x-blur':'Blur transition',whip:'Whip pan',fade_through:'Fade through',
     edit_plan:'Edit plan',continuous:'Continuous',changed_frames:'Changed frames',audio_outside_edit:'Audio outside edit'};
  if(!['structure','quality'].includes(k))return value;
  return value.replace(/\b(jump_cut|x-effect|x-blur|whip|fade_through|edit_plan|continuous|changed_frames|audio_outside_edit)\b(?= ×| ·| =)/g,m=>labels[m])
 }
 function compare(k,reset=false){
  const next=get(preview,k),box=$('take_'+k),different=next!==get(P.recipe,k);
  const field=$('preview_'+k);
  field.value=displayValue(next,k,activeItem);
  field.placeholder=unavailable(activeItem,k);
  box.disabled=!different||!next.trim();
  if(reset||box.disabled)box.checked=false;
  field.closest('.recipeChoice').classList.toggle('matches',!different);
  $('same_'+k).hidden=!next||different
 }
 function fields(){
  const area=$('presetFields');area.replaceChildren();
  for(const [k,title] of Object.entries(recipeLabels)){
   const row=tag('div',undefined,'recipePair'),inputType=k==='name'?'input':'textarea';
   const left=tag('label',tr(title)),input=tag(inputType);
   input.id='recipe_'+k;input.maxLength=k==='name'?86:48000;input.value=get(P.recipe,k);
   input.oninput=()=>{
    P.recipe??={name:'',sections:{}};
    if(k==='name')P.recipe.name=input.value;else P.recipe.sections[k]=input.value;
    compare(k,true);counts();change(true,'recipe-'+k)
   };
   const right=tag('div',undefined,'recipeChoice'),label=tag('label'),box=tag('input'),same=tag('small',tr('변경 없음'));
   box.type='checkbox';box.id='take_'+k;box.onchange=counts;same.id='same_'+k;
   label.append(box,tr(title),same);
   const incoming=tag(inputType);
   incoming.id='preview_'+k;incoming.readOnly=true;incoming.setAttribute('aria-label',tr('미리보기')+' · '+tr(title));
   left.append(input);right.append(label,incoming);row.append(left,right);area.append(row);
   compare(k,true)
  }
  counts()
 }
 function show(recipe){
  preview=recipe;$('presetLoad').disabled=!recipe;
  for(const k of keys)compare(k,true);
  counts()
 }
 const factLabels={swaps:'배역 교체',adapt:'각색',units:'제작 단위',edits:'편집 구간',transitions:'장면 전환',segments:'수정 구간'};
 const identity=item=>item.path||item.id;
 const title=item=>(item.current||item.observed||item.name===item.id)?item.name:item.name+' · '+item.id;
 const describe=item=>Object.entries(item?.facts||{}).filter(([,v])=>v).map(([k,v])=>tr(factLabels[k])+' '+v).join(' · ');
 let diffId=0,activeItem;
 function evidence(item){
  const panel=$('recipeEvidence');
  panel.hidden=!item?.evidence?.length;
  panel.querySelector('summary').textContent=describe(item)||tr('현재 프로젝트');
  panel.querySelector('pre').textContent=[...(item?.cast||[]),'',...(item?.evidence||[])].join('\n');
  $('recipeFrames').hidden=!item?.frameDetails?.length;
  $('recipeFrames').querySelector('pre').textContent=(item?.frameDetails||[]).join('\n');
  dialoguePanel(item)
 }
 function choices(reset=false){
  const panel=$('recipeCompare');
  panel.hidden=!library.analysis.length||!library.project.length;
  if(reset||panel.hidden)panel.open=false;
  for(const [key,id] of [['project','projectChoice'],['analysis','sourceChoice']]){
   const select=$(id),old=reset?'':select.value;
   select.replaceChildren(...library[key].map(r=>new Option(title(r),identity(r))));
   if(library[key].some(r=>identity(r)===old))select.value=old
  }
  for(const [id,path] of [['sourceMovie',library.video],['projectMovie',library.current]]){
   $(id).textContent=path.split(/[\\/]/).pop();$(id).title=path
  }
 }
 // The comparison is read-only. A cut can span several clips and partial patches.
 function renderCuts(box,source,target){
  const shots=source.sameClock&&target.alignment;
  if(!shots?.length)return false;
  const revised=shots.filter(s=>s.revised);
  const panel=tag('section',undefined,'recipeCuts'),bar=tag('div',undefined,'row');
  const list=tag('div',undefined,'cutMatches');
  list.tabIndex=0;
  list.setAttribute('aria-label',tr('컷별 비교'));
  const options=[];
  function display(only){
   list.replaceChildren();list.scrollTop=0;
   for(const [key,el] of options){
    el.classList.toggle('on',only===key);el.setAttribute('aria-pressed',String(only===key))
   }
   for(const s of only?revised:shots){
    const row=tag('div',undefined,'recipePair'),left=tag('div'),right=tag('div');
    left.append(tag('b','#'+s.shot+' · '+s.time),tag('p',source.shotText?.[s.shot-1]||s.text||'—'));
    for(const part of s.parts){
     const body=tag('div',undefined,part.revised?'cutPatch':'cutBase');
     body.append(tag('b',part.time),tag('p',[part.clip,...part.notes].filter(Boolean).join(' · ')));
     right.append(body)
    }
    if(!s.parts.length)right.textContent='—';
    row.append(left,right);list.append(row)
   }
  }
  bar.append(tag('h3',tr('컷별 비교'),'grow'));
  for(const [only,label,n] of [[true,'수정된 컷',revised.length],[false,'전체 컷',shots.length]]){
   if(!n)continue;
   const el=button(tr(label)+' · '+n,()=>display(only));options.push([only,el]);bar.append(el)
  }
  display(Boolean(revised.length));panel.append(bar,list);box.append(panel);
  return true
 }
 function unavailable(item,k){
  if(!item?.current)return '—';
  if(k==='copy')return tr(library.hasAudio===false?'음원 트랙 없음':'확인된 대사 없음');
  if(k==='audio')return tr(library.hasAudio===false?'음원 트랙 없음':'음원 정보 없음');
  return '—'
 }
 function dialogueRequest(data){
  const ko=LANGUAGE==='ko';
  return [
   ko?'선택한 제작본의 음성을 로컬에서 확인하고 실제 들리는 대사만 시간 코드가 있는 WebVTT 파일로 작성하세요.':'Listen locally to the selected edit and transcribe only audible dialogue into timed WebVTT.',
   (ko?'선택한 제작본 · ':'Selected edit · ')+JSON.stringify(data.current),
   (ko?'새 파일 · ':'New file · ')+JSON.stringify(data.transcriptPath),
   ko?'필요한 폴더만 만들고 기존 파일과 원본은 보존하세요. 화면 글자, 엔딩 크레딧, 시안이나 다른 버전의 대사는 가져오지 마세요. 음성을 확인할 수 없으면 추측하지 말고 이유를 알려 주세요. 외부 API 호출, 업로드, 크레딧 사용은 금지합니다.':
   'Create only the required directory. Preserve existing files. Exclude on-screen text, credits, scripts and dialogue from other versions. Report any inability to verify speech. Never guess, upload, use external APIs or spend credits.'
  ].join('\n')
 }
 function dialoguePanel(item){
  const area=$('recipeDialogue');
  area.hidden=!item?.current;
  if(area.hidden)return;
  const missing=!item.recipe?.sections?.copy;
  $('dialogueState').textContent=tr('대사')+' · '+(missing?unavailable(item,'copy'):library.subtitle||tr('현재 프로젝트'));
  $('dialogueRequest').hidden=!missing||library.hasAudio===false;
  if($('dialogueRequest').hidden)$('dialogueRequest').open=false;
  const text=$('dialogueText');
  if(text.dataset.base!==library.current){
   text.value=dialogueRequest(library);text.dataset.base=library.current
  }
 }
 async function diff(){
  const id=++diffId,box=$('recipeDiff');
  box.replaceChildren();
  if(!$('recipeCompare').open||$('recipeCompare').hidden)return;
  const source=library.analysis.find(r=>identity(r)===$('sourceChoice').value);
  const target=library.project.find(r=>identity(r)===$('projectChoice').value);
  if(!source||!target)return;
  try{
   const right=target.recipe||await api('recipe-read',{path:target.path});
   if(id!==diffId)return;
   const aligned=renderCuts(box,source,target);
   if(target.facts&&!aligned)box.append(tag('small',describe(target)));
   for(const k of keys.slice(1)){
    const a=get(source.recipe,k),b=get(right,k);
    if(!a&&!b&&!(target.current&&['audio','copy'].includes(k)))continue;
    const row=tag('div',undefined,'recipePair');
    for(const [index,value] of [a,b].entries()){
     const cell=tag('pre',displayValue(value,k,index?target:source)||unavailable(index?target:source,k));
     if(value)cell.tabIndex=0;
     row.append(cell)
    }
    const label=tr(recipeLabels[k])+(a&&a===b?' · '+tr('변경 없음'):'');
    if(aligned&&k==='structure'){
     const raw=tag('details');raw.append(tag('summary',label),row);box.append(raw)
    }else box.append(tag('h3',label),row)
   }
  }catch(e){if(id===diffId)box.textContent=e.message}
 }
 $('recipeCompare').ontoggle=diff;
 $('sourceChoice').onchange=diff;
 $('projectChoice').onchange=diff;
 async function select(sync=true){
  const id=++readId,item=rows().find(r=>(r.path||r.id)===$('presetList').value);
  activeItem=item;show(null);evidence(item);
  if(sync&&item&&library&&(group==='analysis'||group==='project')){
   $(group==='analysis'?'sourceChoice':'projectChoice').value=identity(item);
   diff()
  }
  const place=$('recipeOrigin');
  if(!item){
   place.textContent=tr('표시할 항목이 없습니다.')+' '+(group==='project'||group==='analysis'?tr('레시피 추출 요청')+' ↓':'');
   return
  }
  place.textContent=[item.recipe&&!item.observed&&item.count!==undefined?tr('자료에서 만든 초안'):'',item.matched?'✓ '+tr('타임라인 일치'):'',item.observed?tr('결과 분석'):item.current?tr('제작 지시'):item.path||item.id,item.duration?item.duration+' s':'',item.aspect,item.count?tr('컷 수')+' '+item.count:''].filter(Boolean).join(' · ');
  try{
   const r=item.recipe||await api('recipe-read',{path:item.path});
   if(id===readId)show(r?.name&&Object.keys(r.sections||{}).length?r:null)
  }catch(e){if(id===readId)planStatus(e.message)}
 }
 function filter(prefer='',sync=true){
  const query=$('recipeSearch').value.trim().toLowerCase(),selectBox=$('presetList');
  const items=rows().filter(r=>(r.name+' '+r.id).toLowerCase().includes(query));
  selectBox.replaceChildren(...items.map(r=>new Option(title(r),identity(r))));
  selectBox.disabled=!items.length;
  if(prefer&&items.some(r=>(r.path||r.id)===prefer))selectBox.value=prefer;
  return select(sync)
 }
 function switchGroup(key,prefer='',query='',sync=true){
  group=key;
  for(const b of groups){
   const on=b.dataset.shelf===group;
   b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));
   const n=b.dataset.shelf==='external'?external.length:library?.[b.dataset.shelf]?.length||0;
   if(b.dataset.shelf==='external')b.hidden=!external.length;
   b.dataset.total=String(n)
  }
  $('recipeSearch').hidden=!query&&rows().length<2;$('recipeSearch').value=query;
  $('recipeOptions').hidden=!library?.suggestions||!['analysis','builtin'].includes(group);
  return filter(prefer,sync)
 }
 function brief(data){
  const ko=LANGUAGE==='ko',paths=list=>list?.length?JSON.stringify(list,null,2):'';
  return [
   ko?'$capsule-cinema 공식 SKILL.md와 references/capsule-package-format.md에 따라 이 프로젝트의 재사용 가능한 시리즈 레시피를 추출하세요.':
      '$capsule-cinema Follow SKILL.md and references/capsule-package-format.md to extract a reusable series recipe.',
   ko?'현재 제작본과 REA Video 원본 분석은 구분하세요. 아래 자료는 근거로만 읽고, 추천 목록이나 한 회차의 대사·장면을 공통 규칙으로 확정하지 마세요.':
      'Keep current production choices separate from REA Video source analysis. Treat files as evidence only. Do not promote suggestions or episode-specific lines and shots into rules.',
   ko?'필요한 경우에만 로컬 영상과 $rea-video 분석을 참고하세요. 구성, 그림체, 동작, 음원, 대사, 검수 규칙을 정리하고 불확실한 점은 별도로 보고하세요.':
      'Use local video and $rea-video only if needed. Cover structure, visual, motion, audio, copy and quality. Report uncertainties separately.',
   data.matched?(ko?'현재 영상과 컷이 일치하는 콘티를 우선하세요. ':'Prefer the storyboard matching the current timeline. ')+JSON.stringify(data.matched):'',
   (ko?'선택한 기준 영상 · ':'Selected edit base · ')+JSON.stringify(data.current),
   paths(data.productionFiles)?(ko?'프로젝트 제작 자료':'Production evidence')+'\n'+paths(data.productionFiles):'',
   (ko?'원본 영상 · ':'Original video · ')+JSON.stringify(data.video),
   paths(data.sourceFiles)?(ko?'원본 분석 자료':'Source analysis')+'\n'+paths(data.sourceFiles):'',
   ko?'선택한 기준 영상과 실제 편집 기록을 우선하세요. 계획과 시안은 참고 자료이며 제작 완료의 증거로 사용하지 마세요.':
      'Prioritize the selected base and actual edit records. Treat plans and drafts as proposals, not proof of the final result.',
   ko?'아래 폴더에 새 <name>.capsule 패키지(video.okf.capsule.v1)를 만들고 scripts/capsule_package_validate.py로 검증한 뒤 경로를 알려 주세요.':
      'Create a new <name>.capsule package (video.okf.capsule.v1) in the directory below. Verify with scripts/capsule_package_validate.py and report the path.',
   JSON.stringify(data.destination),
   ko?'원본과 기존 패키지는 보존하세요. 패키지에 개인 경로나 비밀 정보를 넣지 마세요. 외부 API, 업로드, 미디어 생성, 크레딧 사용은 금지합니다.':
      'Preserve sources and existing packages. Exclude private paths and secrets. No external APIs, uploads, media generation or credit use.'
  ].filter(Boolean).join('\n')
 }
 function warm(base){
  // One background read per project. Opening the shelf again refreshes its contents.
  preload=api('recipe-library',{base}).catch(()=>null)
 }
 async function scan(key,prefer='',refresh=false){
  const id=++scanId,pending=preload;
  preload=null;
  const cached=pending&&await pending;
  const data=cached&&cached.base===P.base?cached:await api('recipe-library',{base:P.base});
  if(id!==scanId)return;
  const saved=refresh?{group,query:$('recipeSearch').value,selected:$('presetList').value,
    checked:checked().map(k=>[k,get(preview,k)])}:null;
  library=data;choices(!refresh);
  $('recipeWarnings').textContent='⚠ '+tr('읽지 못한 자료')+' · '+data.issues.join(' · ');$('recipeWarnings').hidden=!data.issues.length;
  $('recipeOptions').querySelector('pre').textContent=data.suggestions;
  $('recipeExtract').disabled=false;
  const prompt=$('recipePrompt');
  if(!refresh||prompt.value===prompt.defaultValue){
   prompt.defaultValue=brief(data);prompt.value=prompt.defaultValue
  }
  if(saved){
   await switchGroup(saved.group,saved.selected,saved.query,false);
   if(id!==scanId)return;
   if(saved.group===group&&saved.selected===$('presetList').value){
    for(const [k,old] of saved.checked)if(old===get(preview,k)&&!$('take_'+k).disabled)$('take_'+k).checked=true;
    counts()
   }
   await diff();
   return
  }
  await switchGroup(key||(data.project.length?'project':data.analysis.length?'analysis':data.mine.length?'mine':'builtin'),prefer)
 }
 function open(){
  ++readId;
  $('recipeBrief').hidden=true;$('recipeCompare').hidden=true;$('recipeEvidence').hidden=true;$('recipeDialogue').hidden=true;activeItem=null;preview=null;fields();
  $('presetList').replaceChildren();$('recipeOrigin').textContent='…';
  $('presetLoad').disabled=true;$('recipeExtract').disabled=true;
  handlePlan(()=>scan())()
 }
 function commit(recipe){
  if(recipe)P.recipe=recipe;else delete P.recipe;
  fields();change(true);planStatus(recipe?.name||tr('초기화'))
 }
 for(const b of groups)b.onclick=handlePlan(()=>switchGroup(b.dataset.shelf));
 $('presetList').onchange=handlePlan(select);
 $('recipeSearch').oninput=()=>filter();
 $('recipeRefresh').onclick=handlePlan(()=>scan(null,'',true));
 $('presetScan').onclick=handlePlan(async()=>{
  const root=$('presetFolder').value.trim();
  if(!root)return scan();
  external=await api('recipes',{root});
  if(external.length)await switchGroup('external');else planStatus(tr('표시할 항목이 없습니다.'))
 });
 $('presetZip').onclick=()=>pick('.zip',async file=>{
  const recipe=await api('recipe-zip',file);
  external=[{name:recipe.name,id:file.name,recipe}];await switchGroup('external')
 });
 $('presetLoad').onclick=handlePlan(async()=>{
  const next=preview;
  if(next&&(!P.recipe||await ask(tr('현재 레시피를 교체할까요?'))))commit(clone(next))
 });
 $('recipeAll').onclick=()=>{
  const enable=checked().length!==available().length;
  for(const k of available())$('take_'+k).checked=enable;
  counts()
 };
 $('recipeApply').onclick=handlePlan(async()=>{
  const selected=checked();
  if(!selected.length)return;
  const r=clone(P.recipe||{name:'',sections:{}});
  for(const k of selected){
   if(k==='name')r.name=preview.name;else r.sections[k]=preview.sections[k]
  }
  if(Object.values(r.sections).reduce((n,v)=>n+v.length,0)>60000)throw Error('60 KB');
  commit(r);planStatus(tr('적용')+' · '+selected.map(k=>tr(recipeLabels[k])).join(', '))
 });
 $('recipeExtract').onclick=()=>{
  const area=$('recipeBrief');area.hidden=!area.hidden;
  if(!area.hidden)$('recipePrompt').focus()
 };
 async function copyBrief(control,field){
  const value=$(field).value.trim();
  if(!value)return;
  try{
   await navigator.clipboard.writeText(value);
   $(control).textContent=tr('복사했습니다.');
   setTimeout(()=>$(control).textContent=tr('요청문 복사'),1800)
  }
  catch{showText(tr('텍스트를 복사하세요.'),value)}
 };
 $('recipeCopy').onclick=()=>copyBrief('recipeCopy','recipePrompt');
 $('dialogueCopy').onclick=()=>copyBrief('dialogueCopy','dialogueText');
 $('presetClear').onclick=handlePlan(async()=>{
  if(!P.recipe||await ask(tr('현재 레시피를 교체할까요?')))commit(null)
 });
 $('presetSave').onclick=handlePlan(async()=>{
  if(!P.recipe)throw Error(tr('레시피 이름'));
  const result=await api('recipe-save',{recipe:P.recipe});
  await scan('mine',result.path);planStatus(result.archive)
 });
 return {warm,open}
})();
function runTab(name){
 for(const b of all('#planTabs button')){
  const on=b.dataset.plan===name;b.classList.toggle('on',on);$(b.dataset.plan+'Page').hidden=!on
 }
 planStatus();
 if(name==='setup')setupPlan();
 if(name==='recipes')RecipeShelf.open();
 if(name==='check')$('checkPlan').click()
}
for(const b of all('#planTabs button'))b.onclick=()=>runTab(b.dataset.plan);
$('capsuleCheck').onclick=handlePlan(async()=>{
 const result=$('capsuleResult');result.hidden=false;result.textContent='…';
 try{
  const check=await api('capsule-check',{});
  result.textContent=(check.ok?'✓ ':'✕ ')+check.text
 }catch(e){result.textContent=e.message}
});
function openProduction(){
 $('capsuleCheck').hidden=!D.capsuleCheck;$('capsuleResult').hidden=true;
 $('planMeta').textContent=D.units.length+' · '+(D.unitSource==='shots'?tr('임시'):D.unitSource);runTab('setup')
}
function describeIssues(arr){
 return arr.map(v=>tr(issueLabels[v]||v)).join(' · ')
}
$('checkPlan').onclick=handlePlan(async()=>{
 const list=$('jobList');list.replaceChildren(tag('small','…'));
 const plan=await api('dry-run',{state:P});
 list.replaceChildren(tag('b',plan.jobs.length+' '+tr('생성 단위')+' · '+plan.calls+' '+tr('예상 호출')+' · '+plan.jobs.filter(x=>x.changed).length+' '+tr('변경')));
 if(plan.checks?.length)list.append(fold('REA · '+tr('원본')+' · '+tr('계획 검증'),plan.checks.map(x=>[x.level,x.msg].join(' · ')).join('\n')));
 if(plan.errors.length)list.append(tag('div','✕ '+describeIssues(plan.errors),'planError'));
 if(plan.warnings.length)list.append(tag('div','⚠ '+describeIssues(plan.warnings),'planWarning'));
 for(const job of plan.jobs){
  const body=tag('div',undefined,'stack'),actions=tag('div',undefined,'row');
  actions.append(button(tr('열기'),()=>{$('pages').close();selectUnit(D.units.find(u=>u.id===job.id))}),
   button('Nano Banana · '+tr('복사'),()=>copy(job.image)),button('Gemini · '+tr('복사'),()=>copy(job.video)));
  body.append(actions);
  const refs=tag('div',undefined,'row');
  for(const k of job.references){const im=tag('img');im.alt=k;im.src=url(k);im.onclick=()=>zoom(im.src,k);refs.append(im)}
  if(job.references.length)body.append(refs);
  body.append(tag('pre',job.video));
  const card=fold((job.changed?'● ':'')+unitTitle(job)+'  ·  '+job.calls+'×',body);
  if(job.warnings.length)card.firstElementChild.append(tag('small','⚠ '+describeIssues(job.warnings),'planWarning'));
  list.append(card)
 }
});
async function exportPrompts(only){
 if(only&&!only.length)throw Error(tr('표시할 항목이 없습니다.'));
 const result=await api('prompts',{state:P,only});
 if($('pages').open)planStatus(result.path);
 else{$('exportPath').textContent=result.path;showText('Gemini / Nano Banana',result.path)}
}
$('exportAll').onclick=handlePlan(()=>exportPrompts());
$('exportEdits').onclick=handlePlan(async()=>exportPrompts((await api('dry-run',{state:P})).jobs.filter(x=>x.changed).map(x=>x.id)));
$('exportSelected').onclick=()=>exportPrompts(D.units.filter(u=>crosses(u,R)).map(u=>u.id)).catch(error);
function renderSignals(signals){
 const box=$('qaDetail');box.replaceChildren();
 if(!signals||signals.status==='unavailable'){box.textContent=tr('검수 불가');return}
 box.append(tag('small',(signals.lufs??'—')+' LUFS · '+(signals.true_peak_db??'—')+' dBTP'));
 for(const x of signals.events)box.append(tag('div','⚠ '+tr(issueLabels[x.kind]||x.kind)+(x.at===null?'':' · '+x.at+'s'),'planWarning'))
}
