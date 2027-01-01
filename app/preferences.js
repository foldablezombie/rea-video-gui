'use strict';
const Prefs=(()=>{
 const groups={general:'일반',language:'표시 언어',keys:'편집 단축키',sketch:'스케치',timeline:'타임라인',skills:'에이전트 지시'};
 const stages={setup:'전체 설정',sketch:'스케치',keyframes:'키프레임',direction:'연출',media:'미디어',review:'검수',all:'변경 내역'};
 const defaults={preferredTool:'auto',googlePlan:'unspecified',resume:false,position:false,interval:0,confirm:true,language:'auto',keys:{},presets:[],
  width:7,color:'#ffc590',flow:100,remember:false,brushes:{},focus:true,continuous:true,pins:true,pinSize:20,
  scope:'range',onion:22,advanced:false,wheel:'zoom',zoom:1,snap:true,tolerance:6,height:0,
  folded:false,thumbs:true,wave:true,clock:'timecode',reverse:false,routes:{},common:''};
 const controls={
  general:[['resume','최근 프로젝트 다시 열기'],['position','마지막 재생 위치 복원'],['interval','복구본 자동 저장 (초, 0은 끔)',0,3600],['confirm','종료 전 확인']],
  language:[['language','표시 언어',LANGUAGE_NAMES]],
  sketch:[['width','펜 굵기',1,150],['color','펜 색상','color'],['flow','브러시 농도',1,100],['remember','도구별 브러시 기억'],['focus','집중 모드'],['continuous','연속 그리기'],['pins','핀 표시'],['pinSize','핀 크기',12,48],['scope','기본 적용 범위',{range:'선택 구간',shot:'현재 샷',frame:'현재 프레임'}],['onion','어니언 스킨 (%)',0,100],['advanced','고급 도구 펼침 유지'],['wheel','마우스 휠',{zoom:'확대 / 축소',brush:'펜 굵기'}]],
  timeline:[['zoom','초기 확대 단계',0,7,.5],['snap','경계에 맞추기'],['tolerance','맞추기 거리 (px)',0,40],['height','트랙 높이 (px)',{0:'자동',24:'24',32:'32',40:'40',48:'48',64:'64'}],['folded','빈 트랙 접기'],['thumbs','썸네일 표시'],['wave','오디오 파형'],['clock','시간 표시',{timecode:'00:00:00',seconds:'초',frames:'프레임'}],['reverse','휠 확대 방향 반전']]
 };
 const names={
  edit:{KeyD:'펜',Space:'재생 / 정지',KeyJ:'역방향',KeyK:'정지',KeyL:'정방향',ArrowLeft:'이전 프레임',ArrowRight:'다음 프레임',KeyI:'구간 시작',KeyO:'마지막 프레임',Slash:'선택 구간 재생',KeyS:'경계에 맞추기','Mod+KeyB':'재생 헤드에서 분할','Mod+KeyD':'선택 블록 복제',Delete:'선택 블록 삭제','Mod+KeyZ':'실행 취소','Mod+Shift+KeyZ':'다시 실행','Mod+KeyS':'버전 저장',Equal:'확대',Minus:'축소',Digit0:'타임라인 전체 보기',Home:'처음으로','Shift+Slash':'편집 단축키'},
  draw:{KeyV:'선택',KeyX:'교체',KeyB:'펜',KeyE:'지우개',KeyP:'다각형 선택',KeyM:'모션 브러시',KeyT:'텍스트',KeyA:'화살표',KeyH:'화면 이동',KeyL:'자유 선택',KeyR:'경로',Delete:'획 삭제',
   'Shift+KeyB':'추가','Shift+KeyE':'삭제','Shift+KeyP':'보호','Shift+KeyM':'동작','Shift+KeyT':'메모',Enter:'지시 작성','Mod+Shift+KeyC':'요청 검토',Tab:'집중 모드',KeyS:'경계에 맞추기',Slash:'구간 반복',ArrowLeft:'이전 프레임',ArrowRight:'다음 프레임','Mod+KeyS':'버전 저장','Mod+KeyZ':'실행 취소','Mod+Shift+KeyZ':'다시 실행'}
 };
 // Keep pre-0.3.16 custom bindings attached to their original edit actions.
 function bindingId(area,combo){
  const suffix=combo.replaceAll('+','');
  if(area==='draw'&&/^(Shift)?Key[BEPMT]$/.test(suffix)){
   return 'draw.'+(suffix.startsWith('Shift')?suffix.slice(5):'Tool'+suffix)
  }
  return area+'.'+suffix
 }
 const entries=Object.entries(names).flatMap(([area,list])=>Object.entries(list).map(([combo,name])=>({id:bindingId(area,combo),area,combo,name:tr(name)})));
 const display=k=>k.replace('Mod+',isMac?'⌘':'Ctrl+').replace('Shift+',isMac?'⇧':'Shift+').replace(/Key(?=[A-Z])|Digit/g,'').replace('Slash','/').replace('Equal','=').replace('Minus','−');
 const code=e=>(e.metaKey||e.ctrlKey?'Mod+':'')+(e.shiftKey?'Shift+':'')+e.code;
 const valid=/^(Mod\+)?(Shift\+)?(Key[A-Z]|Digit\d|Space|Enter|Tab|Home|End|Arrow(Left|Right|Up|Down)|Delete|Equal|Minus|Slash|Period|Semicolon|Quote|Backslash|Backquote|F([1-9]|1[0-2]))$/;
 function validate(map){
  if(!map||typeof map!=='object'||Array.isArray(map)||Object.keys(map).some(id=>!entries.some(r=>r.id===id)))throw Error(tr('파일이나 입력값을 확인하세요.'));
  const seen=new Map();
  for(const {area,id,combo,name} of entries){
   const key=map[id]??combo;
   if(typeof key!=='string'||!valid.test(key)||key==='Mod+Tab'||key==='Mod+Shift+Tab'||/^Mod\+Key[ACVWXQRLNTHPFY]$/.test(key)||key==='Mod+Shift+KeyV'||area==='draw'&&/^(Space|Digit0|Equal|Minus)$/.test(key))throw Error(tr('예약된 단축키')+' · '+display(String(key)));
   const slot=area+key;
   if(seen.has(slot))throw Error(tr('단축키 충돌')+' · '+display(key)+' · '+seen.get(slot)+' / '+name);
   seen.set(slot,name)
  }
  return map
 }
 let cfg={...clone(defaults),...USER_PREFS},draft,group,record,ticker,brushTimer,lastFrame=-1;
 try{validate(cfg.keys)}catch{cfg.keys={}}
 const get=k=>cfg[k],dlg=$('preferences'),panel=$('prefPanel'),status=t=>$('prefStatus').textContent=t;
 const mapped=(area,combo)=>cfg.keys[bindingId(area,combo)]||combo;
 const bindings=()=>entries.map(r=>[display(cfg.keys[r.id]||r.combo),tr(r.area==='draw'?'스케치':'타임라인')+' · '+r.name]);
 function key(e,area){
  if(!Object.keys(cfg.keys).length||e.altKey||e.isComposing)return e;
  const k=code(e),row=entries.find(r=>r.area===area&&(cfg.keys[r.id]||r.combo)===k);
  if(!row&&!entries.some(r=>r.area===area&&r.combo===k)){
   // Preserve native text and editing accelerators when a key is unassigned.
   if(!e.shiftKey||!entries.some(r=>r.area===area&&r.combo===k.replace('Shift+','')&&mapped(area,r.combo)!==r.combo))return e
  }
  if(row?.combo===k)return e;
  const original=row?.combo||'',c=original.split('+').at(-1);
  return {target:e.target,code:c,key:c,ctrlKey:original.includes('Mod+'),shiftKey:original.includes('Shift+'),repeat:e.repeat,preventDefault:()=>e.preventDefault()}
 }
 const rule=tr('요청 파일의 범위와 보호 조건을 지키세요. 외부 API는 금지하며 업로드·생성·결제 전에는 승인을 받으세요.');
 function route(stage,obj=cfg){
  const pref=obj.routes[stage]||'auto';
  if(pref==='auto')return tr('필요한 스킬과 작업 방법은 자율적으로 선택하세요.');
  return pref==='both'?'$rea-video → $capsule-cinema':'$'+pref
 }
 function prompt(stage,custom=''){
  const common=cfg.common.trim();
  return [route(stage),rule,common!==custom&&common].filter(Boolean).join('\n')
 }
 function field(item){
  const [k,label,type,max,step]=item,row=tag('label',undefined,'prefRow'),input=tag(typeof type==='object'?'select':'input');
  input.id='pref-'+k;row.append(tag('span',tr(label)),input);panel.append(row);
  if(typeof type==='object')optionList(input,Object.fromEntries(Object.entries(type).map(([a,b])=>[a,tr(b)])),String(draft[k]));
  else if(type==null){input.type='checkbox';input.checked=draft[k]}
  else{
   input.type=type==='color'?'color':'number';
   if(input.type==='number'){input.min=type;input.max=max;input.step=step||1;input.required=true}
   input.value=draft[k]
  }
  input.oninput=()=>{if(input.checkValidity())draft[k]=type==null?input.checked:typeof defaults[k]==='number'?+input.value:input.value};
  input.onchange=input.oninput
 }
 function skills(){
  field(['preferredTool','선호 제작 도구',{auto:'에이전트 자율 판단',flow:'Google Flow',desktop:'PC 클라이언트',local:'로컬 도구'}]);
  field(['googlePlan','Google AI',{unspecified:'미지정',plus:'Plus',pro:'Pro',ultra:'Ultra'}]);
  for(const [s,name] of Object.entries(stages)){
   const row=tag('label',undefined,'prefRow'),select=tag('select'),sample=tag('small');
   select.id='pref-route-'+s;
   optionList(select,{auto:tr('에이전트 자율 판단'), 'rea-video':'REA Video','capsule-cinema':'Capsule Cinema',both:'REA Video → Capsule Cinema'},draft.routes[s]||'auto');
   select.onchange=()=>{draft.routes[s]=select.value;sample.textContent=route(s,draft)};
   sample.textContent=route(s,draft);row.append(tag('span',tr(name)),select);panel.append(row,sample)
  }
  const area=tag('textarea');area.id='pref-common';area.value=draft.common;area.maxLength=4000;area.rows=5;area.oninput=()=>draft.common=area.value;
  const label=tag('label',tr('공통 지시문'));label.append(area);panel.append(label,tag('small',rule))
 }
 function keys(){
  const top=tag('div',undefined,'prefTools'),find=tag('input'),select=tag('select'),name=tag('input'),list=tag('div'),file=tag('input');
  find.type='search';find.placeholder=tr('검색');name.placeholder=tr('프리셋');name.maxLength=60;
  file.type='file';file.accept='.json';file.hidden=true;
  const guard=fn=>async()=>{try{record=null;status('');await fn()}catch(e){status(e.message)}};
  function presets(i=0){
   select.replaceChildren(...draft.presets.map(p=>new Option(p.name)));select.selectedIndex=i;select.disabled=!draft.presets.length
  }
  function render(){
   record=null;list.replaceChildren();
   for(const r of entries){
    const key=draft.keys[r.id]||r.combo,area=tr(r.area==='draw'?'스케치':'타임라인');
    if(!(area+r.name+display(key)).toLowerCase().includes(find.value.trim().toLowerCase()))continue;
    const b=button(display(key),()=>{render();record=r;panel.querySelector('[data-bind="'+r.id+'"]').textContent='…';status(tr('키를 누르세요. Esc로 취소'))});
    b.dataset.bind=r.id;
    const row=tag('div',undefined,'prefRow');row.append(tag('small',area),tag('span',r.name,'grow'),b,button('↺',guard(()=>bind(r,r.combo))));list.append(row)
   }
  }
  function bind(r,k){
   draft.keys=validate({...draft.keys,[r.id]:k});status('');render()
  }
  const set=k=>{draft.keys=clone(validate(k));status('');render()};
  find.oninput=render;
  file.onchange=guard(async()=>{
   const f=file.files[0];file.value='';
   if(!f||f.size>32768)throw Error(tr('파일이나 입력값을 확인하세요.'));
   const data=JSON.parse(await f.text());
   if(data.format!=='rea-video-gui/shortcuts/1')throw Error(tr('파일이나 입력값을 확인하세요.'));
   set(data.keys)
  });
  top.append(find,button(tr('기본값 복원'),()=>set({})),file,button(tr('가져오기'),()=>file.click()),button(tr('내보내기'),guard(async()=>status((await api('export-keys',{keys:draft.keys})).path))));
  const bar=tag('div',undefined,'prefTools');
  bar.append(name,button(tr('저장'),guard(()=>{
   const n=name.value.trim();if(!n||draft.presets.length>=30||draft.presets.some(p=>p.name===n))throw Error(tr('파일이나 입력값을 확인하세요.'));
   draft.presets.push({name:n,keys:clone(draft.keys)});name.value='';presets(draft.presets.length-1)
  })),select,button(tr('불러오기'),guard(()=>{if(select.selectedIndex>=0)set(draft.presets[select.selectedIndex].keys)})),button(tr('삭제'),()=>{if(select.selectedIndex>=0){draft.presets.splice(select.selectedIndex,1);presets()}}));
  panel.append(top,bar,list);presets();render();
  panel.capture=k=>{try{bind(record,k)}catch(e){status(e.message);render()}}
 }
 function show(id){
  if(panel.querySelector(':invalid')){panel.querySelector(':invalid').reportValidity();return}
  record=null;group=id;status('');panel.replaceChildren();panel.scrollTop=0;
  for(const b of $('prefNav').children)b.setAttribute('aria-pressed',String(b.dataset.group===id));
  panel.append(tag('h3',tr(groups[id])));
  if(id==='keys')keys();else if(id==='skills')skills();else controls[id].forEach(field);
  if(id==='sketch'){
   const instant=tag('input'),row=tag('label',undefined,'prefRow');instant.type='checkbox';instant.checked=!draft.continuous;
   instant.onchange=()=>{$('pref-continuous').checked=draft.continuous=!instant.checked};
   $('pref-continuous').addEventListener('change',()=>instant.checked=!draft.continuous);
   row.append(tag('span',tr('첫 획에 지시창 열기')),instant);$('pref-continuous').parentElement.after(row);
   panel.append(button(tr('브러시 초기화'),()=>{draft.brushes={};status('✓')}))
  }
  if(id==='general')panel.append(tag('small',tr('복구본은 이 기기에만 저장됩니다. 버전 저장은 별도입니다.')))
 }
 function open(){
  if(dlg.open||$('question'))return;
  if(P)stop();draft=clone(cfg);draft.language=LANGUAGE_CHOICE;
  panel.replaceChildren();show('general');dlg.showModal()
 }
 function mount(){
  for(const [id,label] of Object.entries(groups)){const b=button(tr(label),()=>show(id));b.dataset.group=id;$('prefNav').append(b)}
  for(const b of all('.prefOpen')){b.onclick=open;b.title=tr('환경설정')+' · '+(isMac?'⌘,':'Ctrl+,')}
  dlg.addEventListener('pointerdown',e=>{
   if(record&&!e.target.matches('[data-bind]')){
    const b=panel.querySelector('[data-bind="'+record.id+'"]');
    if(b)b.textContent=display(draft.keys[record.id]||record.combo);
    record=null;status('')
   }
  });
  $('prefClose').onclick=$('prefCancel').onclick=()=>dlg.close();
  $('prefReset').onclick=()=>{draft=clone(defaults);panel.replaceChildren();show(group)};
  $('prefApply').onclick=async()=>{
   if(panel.querySelector(':invalid'))return panel.querySelector(':invalid').reportValidity();
   const language=draft.language!==LANGUAGE_CHOICE;
   if(language&&(dirty||Sketch.active()))return status(tr('언어를 바꾸기 전에 저장하세요.'));
   $('prefApply').disabled=true;
   try{
    validate(draft.keys);await flush();
    const prev=cfg;
    const patch=Object.fromEntries(Object.entries(draft).filter(([k,v])=>k!=='language'&&JSON.stringify(v)!==JSON.stringify(cfg[k])));
    if(language)patch.language=draft.language;
    const savedPrefs=await api('preferences',patch);cfg={...clone(defaults),...savedPrefs};
    apply(prev);await session(true);
    if(language)location.replace(languageURL(location.href,draft.language));
    else dlg.close()
   }catch(e){status(e.message)}finally{$('prefApply').disabled=false}
  };
  window.addEventListener('keydown',e=>{
   if(e.isComposing)return;
   if(dlg.open&&record){
    e.preventDefault();e.stopImmediatePropagation();
    if(e.code==='Escape'){show('keys');return}
    if(!/^(Meta|Alt|Shift|Control)/.test(e.code))panel.capture(e.altKey?'Alt+'+code(e):code(e));
   }else if(code(e)==='Mod+Comma'){e.preventDefault();e.stopImmediatePropagation();open()}
  },true);
  setInterval(()=>session().catch(error),1500);
  apply()
 }
 function apply(prev){
  clearInterval(ticker);
  if(cfg.interval)ticker=setInterval(()=>{if(P&&dirty&&!$('save').dataset.saving)Sketch.autosave().catch(error)},cfg.interval*1000);
  if(prev||cfg.height)$('timeline').style.setProperty('--unit',cfg.height?cfg.height+'px':'');
  if(prev||cfg.pinSize!==20)document.documentElement.style.setProperty('--pref-pin',cfg.pinSize+'px');
  // Preserve the original action names, live counts and accessibility labels.
  const buttons={edit:{help:'Shift+Slash',play:'Space',undo:'Mod+KeyZ',redo:'Mod+Shift+KeyZ',split:'Mod+KeyB',duplicate:'Mod+KeyD',remove:'Delete',snap:'KeyS',rangePlay:'Slash',more:'Equal',less:'Minus',fit:'Digit0',save:'Mod+KeyS'},draw:{skUndo:'Mod+KeyZ',skRedo:'Mod+Shift+KeyZ',rmSelected:'Mod+Shift+KeyC',rmWrite:'Enter',rmLayout:'Tab',rmSnap:'KeyS'}};
  for(const [area,buttonsForArea] of Object.entries(buttons))for(const [id,combo] of Object.entries(buttonsForArea)){
   const b=$(id),binding=mapped(area,combo),label=tr(names[area][combo]);
   if(!b.dataset.originalHint)b.dataset.originalHint=JSON.stringify([b.title,b.getAttribute('aria-label')]);
   const [hint,aria]=JSON.parse(b.dataset.originalHint);
   if(binding===combo){
    b.title=hint;
    if(aria===null)b.removeAttribute('aria-label');else b.setAttribute('aria-label',aria)
   }else b.title=label+' · '+display(binding);
   if(id==='rmWrite'){
    b.querySelector('kbd').textContent=display(binding);
    b.setAttribute('aria-keyshortcuts',binding.replace('Mod+',isMac?'Meta+':'Control+').replace('Key',''))
   }
  }
  for(const b of all('#rmQuick button')){
   const k=display(mapped('draw',(['select','replace'].includes(b.dataset.kind)?'':'Shift+')+'Key'+({select:'V',replace:'X',add:'B',remove:'E',protect:'P',motion:'M',ink:'T'})[b.dataset.kind]));
   b.querySelector('kbd').textContent=k;b.title=b.getAttribute('aria-label')+' · '+k
  }
  for(const b of all('[data-drawkey]')){
   b.title=b.getAttribute('aria-label')+' · '+display(mapped('draw',b.dataset.drawkey))
  }
  if(prev?prev.snap!==cfg.snap:!cfg.snap){snap=cfg.snap;$('snap').classList.toggle('on',snap);$('rmSnap').classList.toggle('on',snap)}
  if(prev?prev.folded!==cfg.folded:cfg.folded){folded=cfg.folded;foldLabel()}
  if(!prev||prev.zoom!==cfg.zoom)$('scale').value=cfg.zoom;
  if(P&&prev){
   const changed=(...keys)=>keys.some(k=>JSON.stringify(prev[k])!==JSON.stringify(cfg[k]));
   if(changed('snap','folded','thumbs','wave','zoom','height','clock')){
    $('duration').textContent=time(N);$('clock').textContent=time(head);draw();reveal()
   }
   if(prev.advanced!==cfg.advanced)(D.workspace??={presets:{}}).advanced=cfg.advanced;
   if(prev.focus!==cfg.focus&&!Sketch.active()){Sketch.remix.layout(cfg.focus);draw();reveal()}
   if(changed('width','flow','color','remember','brushes','pins','pinSize','focus','onion','continuous','advanced','common','routes'))Sketch.preferences(prev);
   if($('pages').open&&$('deltaStage').value&&(prev.common!==cfg.common||JSON.stringify(prev.routes)!==JSON.stringify(cfg.routes)))$('deltaStage').dispatchEvent(new Event('change'))
  }
 }
 let pending=Promise.resolve();
 function session(force=false){
  if(!P||!cfg.resume&&!cfg.position||!force&&head===lastFrame)return pending;
  const frame=lastFrame=head;
  return pending=pending.catch(()=>{}).then(()=>api('session',{frame})).catch(e=>{lastFrame=-1;throw e})
 }
 function remember(tool,patch){
  if(!cfg.remember)return;
  cfg.brushes[tool]={...cfg.brushes[tool],...patch};
  clearTimeout(brushTimer);brushTimer=setTimeout(()=>flush().catch(error),350)
 }
 async function flush(){
  if(brushTimer){clearTimeout(brushTimer);brushTimer=null;await api('preferences',{brushes:cfg.brushes})}
 }
 return {mount,get,open,key,bindings,session,remember,flush,prompt,route,validate,display,mapped}
})();
