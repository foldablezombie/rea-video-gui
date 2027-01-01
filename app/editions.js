'use strict';
// This view only plays real, time-compatible project media. It never renders a timeline.
const Editions=(()=>{
 const L=(ko,en)=>LANGUAGE==='ko'?ko:MESSAGES[ko]||en;
 const dialog=$('edDesk'),main=$('edMain'),status=$('edStatus');
 const call=(op,data={})=>api('editions',{op,language:LANGUAGE,...data});
 const names={scene:L('장면','Scene'),cast:L('등장인물','Cast'),visual:tr('그림체'),audio:tr('음원'),
  structure:tr('구성'),motion:tr('동작'),copy:tr('대사'),quality:tr('검수')};
 const tabs={compare:L('버전 비교','Compare versions'),analysis:L('분석 · 번역','Analysis & translation'),rules:L('승인 규칙','Approved rules')};
 const levels={series:L('시리즈 공통','Series'),episode:L('이번 에피소드','Episode'),shot:L('이 컷만','This shot')};
 const original=L('원본 분석','Original analysis'),intent=L('제작 지시','Production instructions');
 const observed=L('결과 분석','Result analysis'),unknown=L('미확인','Unverified');
 const deltaLabel=L('수정된 컷','Revised shots'),allLabel=tr('전체 컷');
 let data,tab,shot,epoch=0,players=[],ticker,selectedOnly=false,showDiff=false,observer,position=0,request=null;
 let draft=null,level='series',language=LANGUAGE;
 const row=(...items)=>{const r=tag('div',undefined,'row');r.append(...items);return r};
 const box=(cls,...items)=>{const r=tag('div',undefined,cls);r.append(...items);return r};
 const info=t=>tag('small',t);
 const badge=(text,color)=>tag('span',text,'edBadge '+color);
 function action(text,fn,cls=''){
  const el=button(text,async()=>{
   if(el.disabled)return;
   try{el.disabled=true;await fn(el)}catch(e){status.textContent='⚠ '+e.message}
   finally{el.disabled=false}
  },cls);return el
 }
 function choice(values,key,label,fn){
  const e=tag('select');optionList(e,values,key);e.setAttribute('aria-label',label);
  e.onchange=()=>Promise.resolve(fn(e.value)).catch(err=>{status.textContent=err.message;e.value=key});
  return e
 }
 const byId=i=>data.shots.find(s=>s.id===i);
 const shotAtFrame=f=>data.shots.find(s=>s.a<=f&&f<s.b);
 const seconds=f=>(f/fps).toFixed(3);
 const when=s=>'#'+s.id+'  ·  '+seconds(s.a)+'–'+seconds(s.b)+' s';
 const keyNames=()=>Object.fromEntries(Object.entries(data.versions).map(([k,v])=>[k,
  (k==='source'?tr('원본')+' · ':'')+(Object.values(D.bases).filter(n=>n===v.name).length>1?v.path:v.name)]));
 const parts=(k,s)=>data.sides[k].plan[s.id]||[];
 const revised=s=>[data.left,data.right].some(k=>parts(k,s).some(p=>p.revised));
 const thumb=(k,s,other='')=>'edition-thumb?key='+encodeURIComponent(k)+'&n='+Math.floor((s.a+s.b-1)/2)+(other?'&other='+encodeURIComponent(other):'');
 function stopPair(){
  cancelAnimationFrame(ticker);players.forEach(v=>v.pause());
  if($('edPlay'))$('edPlay').textContent='▶'
 }
 function dispose(){
  stopPair();observer?.disconnect();
  for(const v of players){v.removeAttribute('src');v.load()}
  players=[]
 }
 dialog.onclose=()=>{epoch++;dispose();main.replaceChildren();request=null;draft=null;dialog.classList.remove('edWide')};
 document.addEventListener('fullscreenchange',()=>{
  $('edExpand').setAttribute('aria-pressed',String(document.fullscreenElement===$('edWindow')))
 });
 async function canLeave(){
  return !draft?.dirty||await ask(L('저장하지 않은 규칙 초안을 닫을까요?','Discard the unsaved rules draft?'))
 }
 dialog.oncancel=e=>{if(draft?.dirty){e.preventDefault();close()}};
 async function close(){
  if(!await canLeave())return false;
  if(document.fullscreenElement===$('edWindow'))await document.exitFullscreen();
  dialog.close();return true
 }
 $('edClose').onclick=close;
 $('edExpand').onclick=async()=>{
  if(document.fullscreenElement===$('edWindow')){await document.exitFullscreen();return}
  if(!dialog.classList.contains('edWide')&&document.fullscreenEnabled&&$('edWindow').requestFullscreen){
   try{await $('edWindow').requestFullscreen();return}catch{}
  }
  // HTML dialogs cannot themselves be fullscreen elements in WebKit.
  dialog.classList.toggle('edWide');
  $('edExpand').setAttribute('aria-pressed',String(dialog.classList.contains('edWide')))
 };
 async function refresh(left,right,initial=false){
  const id=++epoch;
  stopPair();status.textContent='…';
  const next=await call('view',{base:P.base,left,right,language});
  if(!dialog.open||epoch!==id)return;
  if(data&&(data.right!==next.right||data.left!==next.left))request=null;
  data=next;
  if(!data.shots.length)throw Error(L('장면 정보가 없습니다.','No shot timings.'));
  if(initial){
   selectedOnly=data.shots.some(revised);
   shot=data.shots.find(s=>selectedOnly&&revised(s))||shotAtFrame(head)||data.shots[0];
   position=shot.a
  }else shot=byId(shot.id)||data.shots[0];
  if(!data.shots.some(revised))selectedOnly=false;
  render()
 }
 async function open(view='compare'){
  if(!P||!D)return;
  Sketch.pauseView();
  stop();tab=view;language=LANGUAGE;level='series';draft=null;data=null;request=null;showDiff=false;
  $('edExpand').setAttribute('aria-pressed','false');
  if(!dialog.open)dialog.showModal();
  main.replaceChildren();$('edTabs').replaceChildren();
  try{await refresh('source',P.base==='source'?Object.keys(D.bases).find(k=>k!=='source')||P.base:P.base,true)}
  catch(e){status.textContent=e.message}
 }
 function render(){
  dispose();main.replaceChildren();main.scrollTop=0;
  status.textContent=data.issues.length?'⚠ '+L('결과 확인 필요','Check result')+' · '+data.issues.join(', '):'';
  $('edTabs').replaceChildren(...Object.entries(tabs).map(([k,title])=>action(title,async()=>{
   if(k===tab)return;
   if(tab==='rules'&&!await canLeave())return;
   if(tab==='rules')draft=null;
   tab=k;render()
  },tab===k?'on':'')));
  if(tab==='compare')comparison();else if(tab==='analysis')analysis();else rules()
 }
 function versions(){
  const {left,right,versions}=data;
  const values=keyNames();
  const picker=(key,title,fn)=>box('edSelect',info(title),choice(values,key,title,fn));
  const swap=action('⇄',()=>refresh(right,left,true));swap.title=L('좌우 바꾸기','Swap sides');
  const bar=box('edPair',picker(left,L('비교 기준','Reference'),k=>refresh(k,right,true)),swap,
   picker(right,L('검토할 영상','Review video'),k=>refresh(left,k,true)));
  const v=versions[right];
  const line=row();
  line.append(action(L('＋ 영상 연결','＋ Link video'),async()=>{
   let path;
   if(window.__REA_DESKTOP__)path=await window.__TAURI_INTERNALS__.invoke('pick_path',{mode:'video'});
   else path=window.prompt(L('프로젝트 안의 영상 경로','Path to video in project'));
   if(!path)return;
   const media=await call('register',{path});
   D.bases=media.bases;optionList($('base'),D.bases,P.base);
   await refresh(left,media.key,true)
  }));
  line.firstChild.title=L('프로젝트 안의 같은 크기·FPS·길이 영상','Same size, FPS and duration inside this project');
  if(v.parent){
   const parent=choice(Object.fromEntries(Object.entries(values).filter(([key])=>{
    while(key){if(key===right)return false;key=versions[key]?.parent}return true
   })),v.parent,L('이전 버전','Parent version'),()=>{});
   line.append(badge(v.relation==='confirmed'?L('관계 확인됨','Confirmed'):L('관계 추정','Suggested'),v.relation==='confirmed'?'ok':'plan'),
    info(L('이전 버전','Parent version')),parent,action(L('관계 저장','Save link'),async()=>{
     data.versions=await call('parent',{key:right,parent:parent.value});render()
    }),action(L('이전 버전과 비교','Compare with parent'),()=>refresh(parent.value,right,true)))
  }else line.append(badge(tr('원본'),'src'));
  if(left===right)line.append(info(L('양쪽이 같은 영상입니다.','Both sides use the same file.')));
  const chain=[];let k=right;
  while(k&&chain.length<=Object.keys(versions).length){
   chain.unshift(versions[k].name);
   if(versions[k].parent)chain.unshift(versions[k].relation==='confirmed'?' → ':' ⇢ ');
   k=versions[k].parent
  }
  const trace=info(chain.join(''));trace.title=v.path;trace.className='edTrace';
  return box('edVersions',bar,line,trace)
 }
 function evidence(k,s){
  const area=box('edText');
  const item=data.sides[k].records[s.id];
  if(k==='source'){
   const trans=data.translations[s.id]?.values.scene;
   area.append(badge(original,'src'),tag('p',trans||s.scene||unknown));
   if(trans)area.append(fold(L('원문','Original text'),s.scene))
  }else{
   const clips=parts(k,s);
   if(clips.length){
    area.append(badge(intent,'plan'));
    for(const p of clips)area.append(tag('p',[p.time,p.clip,...p.notes].filter(Boolean).join(' · '),p.revised?'edPatched':''))
   }
  }
  if(item){
   area.append(badge(observed,'ok'),tag('p',item.values.scene));
   const notes=Object.entries(item.values).filter(([k])=>k!=='scene').map(([k,v])=>names[k]+' · '+v);
   if(notes.length)area.append(fold(L('분석 상세','Analysis details'),notes.join('\n')));
   area.append(info(item.job))
  }else if(k!=='source')area.append(badge(observed+' · '+unknown,'muted'));
  return area
 }
 function comparison(){
  main.append(versions());
  const {left,right}=data;
  const timeline=tag('input');timeline.type='range';timeline.min=0;timeline.max=N-1;timeline.step=1;
  timeline.setAttribute('aria-label',tr('구간 선택'));
  const counter=tag('span',undefined,'edCounter'),notes=box('edColumns'),list=box('edList');
  const play=action('▶',toggle,'primary');play.id='edPlay';play.title=L('동기 재생','Play in sync');
  const readout=box('edPlayerBody');
  const pair=box('edColumns edFrames');
  const audio=choice({none:L('무음','Muted'),left:L('왼쪽 음원','Left audio'),right:L('오른쪽 음원','Right audio')},'none',tr('음원'),
   v=>players.forEach((player,i)=>player.muted=v!==(i?'right':'left')));
  function updateNotes(){
   notes.replaceChildren(evidence(left,shot),evidence(right,shot));
   for(const b of list.querySelectorAll('[data-shot]'))b.classList.toggle('on',+b.dataset.shot===shot.id)
  }
  function display(f){
   position=clamp(Math.round(f),0,N-1);timeline.value=position;
   const now=shotAtFrame(position);
   if(now&&now.id!==shot.id){
    shot=now;updateNotes();
    const selected=list.querySelector('.on');
    if(selected&&(selected.offsetTop<list.scrollTop||selected.offsetTop+selected.offsetHeight>list.scrollTop+list.clientHeight))
     list.scrollTop=selected.offsetTop
   }
   counter.textContent='#'+shot.id+' · '+seconds(position)+' s · '+position+' f'
  }
  function jump(f){
   stopPair();display(f);
   for(const p of players)if(p.readyState)p.currentTime=(position+.1)/fps
  }
  for(const key of [left,right]){
   const v=tag('video');v.muted=true;v.playsInline=true;v.preload='auto';
   v.onloadedmetadata=()=>{v.currentTime=(position+.1)/fps};
   v.onerror=()=>{if(v.hasAttribute('src'))status.textContent=L('영상을 읽을 수 없습니다.','Cannot play this video.')};
   v.onended=stopPair;v.src=url(key);v.title=data.versions[key].path;
   players.push(v);pair.append(v)
  }
  async function toggle(){
   if(!players[0].paused){stopPair();return}
   if(position===N-1)jump(0);
   const [a,b]=players;
   if(!a.readyState||!b.readyState)return;
   b.currentTime=a.currentTime;
   try{await Promise.all([a.play(),b.play()])}catch(e){stopPair();throw e}
   if(a!==players[0])return;
   play.textContent='Ⅱ';
   function tick(){
    if(a!==players[0]||a.paused)return;
    if(!b.seeking&&Math.abs(a.currentTime-b.currentTime)>1/fps)b.currentTime=a.currentTime;
    display(Math.floor(a.currentTime*fps));ticker=requestAnimationFrame(tick)
   }
   tick()
  }
  timeline.oninput=()=>jump(+timeline.value);
  const change=action(L('차이 강조','Highlight differences'),()=>{showDiff=!showDiff;drawList()});
  const edit=action(L('이 컷 스케치','Sketch this shot'),()=>sketch(),'primary');
  edit.id='edSketch';
  const move=box('edMoves');
  const others=P.sketches.filter(s=>(s.reference?.key||'source')!==right);
  if(others.length){
   const entries=Object.fromEntries(others.map((s,i)=>[s.id,(i+1)+' · '+(s.reference?.name||D.bases.source)+' · '+seconds(s.at)+' s']));
   const which=choice(entries,others[0].id,tr('스케치'),()=>{});
   move.append(row(info(tr('기준 영상 불일치')),which,action(L('복사본으로 이전','Transfer a copy'),()=>sketch(others.find(s=>s.id===which.value)))))
  }
  readout.append(pair,timeline,row(play,action('−1 f',()=>jump(position-1)),action('+1 f',()=>jump(position+1)),counter,audio),
   row(edit,action(tabs.analysis,()=>{tab='analysis';render()}),action(tabs.rules,()=>{tab='rules';render()})),move,notes);
  const filter=row();
  function drawList(){
   filter.replaceChildren();list.replaceChildren();observer?.disconnect();
   const subset=data.shots.filter(revised);
   if(subset.length)filter.append(action(deltaLabel+' · '+subset.length,()=>{selectedOnly=true;drawList()},selectedOnly?'on':''));
   filter.append(action(allLabel+' · '+data.shots.length,()=>{selectedOnly=false;drawList()},!selectedOnly?'on':''),change);
   change.classList.toggle('on',showDiff);
   observer=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){
     const img=e.target;img.src=img.dataset.url;observer.unobserve(img)
    }
   },{root:list,rootMargin:'70px'});
   for(const s of selectedOnly?subset:data.shots){
    const b=action('',()=>jump(s.a),'edShot');b.dataset.shot=s.id;
    for(const key of [left,right]){
     const image=tag('img');image.alt=keyNames()[key];
     image.dataset.url=thumb(key,s,showDiff&&b.childElementCount?left:'');
     b.append(image);observer.observe(image)
    }
    const found=data.sides[right].records[s.id];
    const line=found?.values.scene||parts(right,s).flatMap(p=>p.notes).join(' · ')||
               (right==='source'?s.scene:unknown);
    b.append(box('edCaption',tag('b',when(s)),info(line)));
    list.append(b)
   }
   updateNotes();
   if(shot && list.querySelector('.on'))list.scrollTop=list.querySelector('.on').offsetTop
  }
  main.append(box('edGrid',readout,box('edRail',filter,list,info(L('컷 중앙 프레임 · 빨간색은 픽셀 차이입니다.','Mid-shot frames · red marks pixel differences.')))));
  drawList();display(position)
 }
 async function sketch(old){
  stopPair();
  const key=data.right;
  if(old&&!await ask(L('원본 스케치를 보존합니다. 새 기준에서 위치와 보호 영역을 확인한 뒤 적용하세요.','Keep the original. Review alignment and protected areas on the copy before applying.')))return;
  const f=old?.at??position;
  if(f<0||f>=N)return;
  if(P.base!==key&&!await ask(L('편집 기준 영상을 변경할까요? 실행 취소로 되돌릴 수 있습니다.','Change the editing base? You can undo this change.')+' · '+D.bases[key]))return;
  const copy=old&&clone(old);
  if(copy){
   copy.id=uid();copy.reference={key,name:D.bases[key],offset:0,frame:f};
   delete copy.original;delete copy.composite;delete copy.sketch;
   for(const l of copy.layers)delete l.png
  }
  if(!await close())return;
  if(!await Sketch.finish())return;
  if($('pages').open)$('pages').close();
  if(P.base!==key){P.base=key;$('base').value=key;change(true);inspect()}
  const target=old||shot;setRange(target.a,target.b,'sketch');seek(f);
  await Sketch.open('',f,copy?{draft:copy}:null,false,key);
  if(copy)notify(tr('표시 위치를 다시 확인하세요.'))
 }


 function analysis(){
  const {right,left,shots}=data;
  const revision=shots.filter(revised),range=shots.filter(s=>crosses(s,R));
  const group={one:[shot],selection:range,revised:revision,all:shots};
  const labels={one:when(shot),selection:L('작업 구간','Editor range'),revised:deltaLabel,all:allLabel};
  let scope=revision.length?'revised':'all';
  const pickScope=choice(Object.fromEntries(Object.keys(group).filter(k=>group[k].length).map(k=>[k,labels[k]+' · '+group[k].length])),
   scope,tr('적용 범위'),k=>{scope=k;request=null;showRequest();counts()});
  const lang=choice({ko:'한국어',en:'English',ja:'日本語',zh:'简体中文',ru:'Русский',de:'Deutsch',fr:'Français',es:'Español',pt:'Português',tr:'Türkçe',bn:'বাংলা',vi:'Tiếng Việt'},
   language,tr('표시 언어'),async k=>{language=k;request=null;await refresh(left,right)});
  const again=tag('input');again.type='checkbox';
  const amount=info(''),returnBox=box('edReturn');
  const counts=()=>{
   const ids=group[scope],seen=ids.filter(s=>data.sides[right].records[s.id]).length,translated=ids.filter(s=>data.translations[s.id]).length;
   amount.textContent=observed+' '+seen+'/'+ids.length+'  ·  '+L('원문 번역','Source translations')+' '+translated+'/'+ids.length+'  ·  '+L('결과 대기','Waiting for files')+' '+data.sides[right].pending
  };
  function showRequest(){
   returnBox.replaceChildren();
   if(!request)return;
   const field=tag('textarea');field.rows=4;field.value=request.text;field.oninput=()=>request.text=field.value;
   returnBox.append(info(request.label),field,action(tr('요청문 복사'),async()=>{
    try{await navigator.clipboard.writeText(field.value);status.textContent=tr('복사했습니다.')}
    catch{showText(tr('텍스트를 복사하세요.'),field.value)}
   },'primary'))
  }
  async function prepare(kind){
   const translate=kind==='translation';
   status.textContent='';
   const token=translate?data.translationToken:data.sides[right].token;
   const before=epoch;
   const res=await call('job',{key:right,kind,token,ids:group[scope].map(s=>s.id),force:again.checked,language});
   if(before!==epoch||!dialog.open)return;
   if(res.cached){request=null;showRequest();status.textContent=L('선택한 컷은 모두 처리되었습니다.','All selected shots are cached.');return}
   const description=translate?L('요청 파일의 원문을 지정 언어로 번역하세요.','Translate the source in the request into the target language.'):
    L('$rea-video 공식 스킬로 지정된 영상 구간만 재분석하세요.','$rea-video · Analyze only the specified shots with the official skill.');
   request={label:(translate?original:D.bases[right])+' · '+res.count+' '+tr('컷')+' · '+language,
    text:[description,L('로컬에서 요청 형식에 맞게 결과를 저장하세요. 업로드와 외부 API 사용은 금지합니다.','Save the requested result locally. No uploads or external APIs.'),res.path].join('\n')};
   status.textContent=res.reused?L('기존 요청 재사용','Reused pending request'):'';showRequest()
  }
  const force=tag('label');force.append(again,L('기존 결과도 다시 요청','Include cached shots'));
  const buttons=row(action(L('제작본 분석 요청','Request video analysis'),()=>prepare('analysis'),'primary'),
   action(L('원본 설명 번역 요청','Translate source descriptions'),()=>prepare('translation')),
   action(tr('새로고침'),()=>refresh(left,right)));
  main.append(versions(),box('edCard',tag('h3',tabs.analysis),
   tag('p',L('범위를 정하고 요청문을 복사해 PC 에이전트에 붙여넣으세요. 결과 저장 후 새로고침하면 영상과 컷 시간이 일치하는 자료만 표시합니다.',
    'Select shots and paste the request into your desktop assistant. Refresh after it saves results. Only matching media and shot times are used.')),
   row(pickScope,lang,force),amount,buttons,returnBox));
  counts();showRequest();
  const list=box('edReport');
  for(const s of shots){
   const item=data.sides[right].records[s.id];
   const go=action(when(s),()=>{shot=s;position=s.a;tab='compare';selectedOnly=false;render()});
   list.append(box('edReportLine',go,tag('p',data.translations[s.id]?.values.scene||s.scene||'—'),tag('p',item?.values.scene||unknown)))
  }
  main.append(list)
 }
 function rules(){
  const {right,state,library}=data;
  const active=level==='shot'?state.shots?.[shot.id]:state[level];
  const current=active||{name:D.name+' · '+levels[level],rules:{},assets:[]};
  if(!draft||draft.level!==level||draft.shot!==shot.id||draft.key!==right)
   draft={...clone(current),level,shot:shot.id,key:right};
  const scope=choice(levels,level,L('저장 범위','Save scope'),async k=>{
   if(!await leaveDraft())return;level=k;draft=null;render()
  });
  const unit=choice(Object.fromEntries(data.shots.map(s=>[s.id,when(s)])),shot.id,tr('컷'),async v=>{
   if(!await leaveDraft())return;shot=byId(+v);position=shot.a;draft=null;render()
  });
  async function leaveDraft(){
   if(await canLeave())return true;
   scope.value=level;unit.value=shot.id;return false
  }
  const hint=info(L('승인한 항목만 이후 요청에 포함됩니다. 한 컷의 규칙이 에피소드와 시리즈보다 우선합니다.',
   'Only approved fields are included in future requests. Shot rules override episode and series defaults.'));
  const card=box('edCard',row(scope,unit,badge(active?active.name:L('저장 전','Unsaved'),active?'ok':'muted')),hint);
  if(level==='series')card.append(info(L('공통 자료는 이 컴퓨터에서 다른 에피소드와 공유됩니다. 같은 이름으로 저장하면 새 항목이 생깁니다.','Shared assets are local to this computer. Saving a duplicate name creates another entry.')));
  const title=tag('input');title.type='text';title.maxLength=86;title.value=draft.name;title.setAttribute('aria-label',tr('레시피 이름'));
  title.oninput=()=>{draft.name=title.value;draft.dirty=true};
  async function save(extra){
   const res=await call('publish',{level,shot:shot.id,key:right,approved:true,...extra});
   Object.assign(data,res);draft=null;render();status.textContent=tr('저장됨')
  }
  if(level==='series'&&library.length){
   const load=choice(Object.fromEntries(library.map(r=>[r.id,r.name+' · '+r.id.slice(0,6)])),active?.id||library[0].id,levels.series,()=>{});
   card.append(row(load,action(L('규칙·자료 미리보기','Preview rules & assets'),async()=>{
    if(!await leaveDraft())return;
    draft={...clone(library.find(r=>r.id===load.value)),level,shot:shot.id,key:right,basis:'library/'+load.value,dirty:true};render()
   })))
  }
  const record=data.sides[right].records[shot.id];
  const inputs=box('edFields');
  function seed(values,basis){
   for(const [key,value] of Object.entries(values)){
    if(value&&key!=='scene'&&names[key]){
     draft.rules[key]=value.slice(0,6000);
     (draft.enabled??={})[key]=false
    }
   }
   draft.basis=basis;draft.dirty=true;render()
  }
  const actual=action(L('결과에서 규칙 추출','Extract observed rules'),()=>{
   const {scene,...values}=record.values;
   if(!Object.keys(values).length)values.motion=scene;
   seed(values,record.job+' #'+shot.id)
  });
  actual.disabled=!record;
  const fromRecipe=action(L('현재 레시피 가져오기','Use current recipe'),()=>seed(P.recipe.sections,'recipe'));
  fromRecipe.disabled=!P.recipe;
  const fromIntent=action(L('제작 지시 가져오기','Use production notes'),()=>{
   const notes=parts(right,shot).flatMap(x=>x.notes);
   const cast=P.swaps.filter(isCastPair).map(x=>x.from+' → '+x.to);
   seed({cast:cast.join('\n'),motion:notes.join('\n')},'intent')
  });
  card.append(title,row(actual,fromRecipe,fromIntent),info([D.bases[right],when(shot),record?observed:unknown,draft.basis].filter(Boolean).join(' · ')));
  if(record)card.append(fold(observed,record.values.scene));
  const toggles={};
  for(const [k,text] of Object.entries(names)){
   if(k==='scene')continue;
   const check=tag('input');check.type='checkbox';
   check.checked=draft.enabled?.[k]??(!!active?.rules[k]&&draft.rules[k]===active.rules[k]);
   const label=tag('label');label.append(check,text);
   const field=tag('textarea');field.rows=2;field.maxLength=6000;field.value=draft.rules[k]||'';
   field.setAttribute('aria-label',text);
   function mark(){draft.dirty=true;(draft.enabled??={})[k]=check.checked}
   check.onchange=mark;field.oninput=()=>{draft.rules[k]=field.value;check.checked=!!field.value.trim();mark()};
   toggles[k]=check;inputs.append(box('edRule',label,field))
  }
  card.append(inputs);
  if(level==='series'){
   const refs=box('edAssets');
   const items=assets().filter(a=>['ref','music'].includes(a.type));
   const sources=[...Object.entries(D.refs).map(([key,name])=>({key,name})),...items.filter(i=>!D.refs[i.key]).map(i=>({type:i.type,asset:i.key,name:i.name||i.key}))];
   if(sources.length){
    const select=choice(Object.fromEntries(sources.map((r,i)=>[i,r.name])),0,tr('참조 이미지'),()=>{});
    refs.append(row(select,action(L('공통 자료에 복사','Copy into shared assets'),async()=>{
     const asset=await call('reference',sources[+select.value]);
     if(!draft.assets.some(x=>x.key===asset.key))draft.assets.push(asset);
     draft.dirty=true;render()
    })))
   }
   for(const a of draft.assets)refs.append(row(info(a.name),action('×',()=>{draft.assets=draft.assets.filter(r=>r!==a);draft.dirty=true;render()})));
   card.append(refs)
  }
  const approve=action(L('선택 규칙 승인·저장','Approve & save selection'),async()=>{
   const rules=Object.fromEntries(Object.entries(draft.rules).filter(([k,v])=>toggles[k]?.checked&&v.trim()));
   if(!Object.keys(rules).length&&!draft.assets.length)throw Error(L('승인할 항목을 선택하세요.','Select fields to approve.'));
   if(!await ask([levels[level],draft.name,Object.keys(rules).map(k=>names[k]).join(', '),...draft.assets.map(a=>a.name)].join(' · ')+'\n'+L('선택한 내용으로 이 범위의 규칙을 교체할까요?','Replace the rules for this scope with the selection?')))return;
   const link=level==='series'&&library.find(x=>x.id===draft.id&&x.name===draft.name&&JSON.stringify(x.rules)===JSON.stringify(rules)&&JSON.stringify(x.assets)===JSON.stringify(draft.assets));
   await save(link?{link:link.id}:{name:draft.name,rules,assets:draft.assets,basis:draft.basis})
  },'primary');
  const actions=row(approve,action(tr('초기화'),async()=>{if(await leaveDraft()){draft=null;render()}}));
  if(active)actions.append(action(L('이 프로젝트에서 해제','Unlink from project'),async()=>{
   if(await ask(L('이 범위의 규칙을 해제할까요?','Unlink rules for this scope?')))await save({clear:true})
  }));
  card.append(actions);main.append(card)
 }
 return {open}
})();
