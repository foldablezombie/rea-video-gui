'use strict';
const Desk=(()=>{
 const L=(k,e)=>LANGUAGE==='ko'?k:MESSAGES[k]||e;
 let dialog,body,log,status,scope,role,agent,entry,info,context,task,valid,editId,poll,busy=false;
 const roles={analysis:'분석',direction:'연출',production:'제작',review:'검수'};
 const text=(value)=>tag('p',value);
 const call=(op,data={})=>api('desk',{op,...data});
 const line=(...nodes)=>{const e=tag('div',undefined,'row');e.append(...nodes);return e};
 const msg=v=>status.textContent=v;
 const pick=(pairs,value)=>{const e=tag('select');optionList(e,pairs,value);return e};
 const btn=(label,fn,id,cls)=>{const b=button(label,async()=>{
  if(b.disabled||busy)return;
  busy=true;b.disabled=true;
  try{await fn()}catch(e){msg(e.message)}finally{busy=false;b.disabled=false;if(dialog?.open&&info&&context)sourceInfo()}
 },cls);if(id)b.id=id;return b};
 let attach,scopeButtons;
 // Keep only changed tiles, so a small brush stroke on a 4K frame stays cheap.
 function maskHistory(edit,protect,interp,refresh){
  const canvases=[edit,protect],stack=[],future=[];
  let base=null,bytes=0,position=0;
  const read=()=>canvases.map(c=>c.getContext('2d').getImageData(0,0,c.width,c.height));
  function push(){
   base={pixels:read(),interp:interp.checked};
   undo.disabled=false
  }
  function finish(){
   if(!base)return;
   const after=read(),tiles=[];
   let size=0;
   after.forEach((img,i)=>{
    const old=base.pixels[i],w=img.width,h=img.height;
    let left=w,right=-1,top=h,bottom=-1;
    for(let y=0;y<h;y++)for(let x=0,k=y*w*4;x<w;x++,k+=4){
     if(old.data[k]===img.data[k]&&old.data[k+3]===img.data[k+3])continue;
     left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=y
    }
    if(right<0)return;
    const width=right-left+1,height=bottom-top+1;
    const copy=src=>{
     const out=new ImageData(width,height);
     for(let y=0;y<height;y++){
      const k=((top+y)*w+left)*4;
      out.data.set(src.data.subarray(k,k+width*4),y*width*4)
     }
     return out
    };
    tiles.push({i,left,top,before:copy(old),after:copy(img)});size+=width*height*8
   });
   if(tiles.length||base.interp!==interp.checked){
    for(const row of future)bytes-=row.size;
    future.length=0;
    stack.push({tiles,size,from:base.interp,to:interp.checked});bytes+=size;position++;
    while(stack.length>1&&(bytes>96*1024*1024||stack.length>50))bytes-=stack.shift().size
   }
   base=null;update();if(!tiles.length)refresh(position!==0)
  }
  function update(){undo.disabled=!stack.length;redoBtn.disabled=!future.length}
  function step(back){
   finish();
   const row=(back?stack:future).pop();if(!row)return;
   for(const t of row.tiles)canvases[t.i].getContext('2d').putImageData(back?t.before:t.after,t.left,t.top);
   interp.checked=back?row.from:row.to;(back?future:stack).push(row);
   position+=back?-1:1;update();refresh(position!==0)
  }
  const undo=button(tr('실행 취소'),()=>step(true)),redoBtn=button(tr('다시 실행'),()=>step(false));
  undo.id='maskUndo';redoBtn.id='maskRedo';update();

  function cancel(){
   if(!base)return;
   base.pixels.forEach((img,i)=>canvases[i].getContext('2d').putImageData(img,0,0));
   interp.checked=base.interp;base=null;update();refresh(position!==0)
  }
  return {push:()=>{finish();push()},finish,cancel,buttons:[undo,redoBtn],reset(){base=null;position=bytes=stack.length=future.length=0;update()}}
 }

 function compare({screens,slider,approve,guarded,body,t,c,reason,scrub,readScope}){
  const toggle=button('A/B',()=>{
   if(approve.disabled)return;
   const show=screens.dataset.show==='before'?'after':'before';
   screens.dataset.show=show;toggle.textContent=show==='before'?'A · '+tr('현재 편집본'):'B · '+tr('후보')
  });
  toggle.id='reviewAB';toggle.title='A/B · \\';
  const grid=button('▦',()=>{delete screens.dataset.show;toggle.textContent='A/B'});
  grid.title=tr('결과 비교');
  let frames=[],idx=0;
  const jump=button(L('다음 검사 지점','Next checkpoint'),()=>{
   if(!frames.length)return;
   slider.value=frames[idx++%frames.length];scrub(0)
  });
  jump.id='nextSample';
  const discussion=button(L('AI 검토','AI review'),()=>{
   try{
    const range=readScope(),frame=clamp(+slider.value,range.a,range.b-1);
    open({thread:t.id,area:range,candidate:c,role:'review',frame,text:[t.title,t.text,reason.value].filter(Boolean).join('\n'),
     valid:()=>{try{const now=readScope();return screens.isConnected&&now.a===range.a&&now.b===range.b}catch{return false}}})
   }catch(e){$('rvMessage').textContent=e.message}
  });
  discussion.id='deskReview';
  const row=line(toggle,grid,jump,discussion);
  row.classList.add('deskCompare');screens.before(row);
  const label=()=>{
   let mask;
   try{
    const {a,b}=readScope();
    mask=guarded();
    if(frames[0]!==a||frames.at(-1)!==b-1){
     frames=sample(a,b);idx=0;jump.title=frames.join(' · ')+' f';
     if(+slider.value<a||+slider.value>=b){slider.value=clamp(+slider.value,a,b-1);scrub(0)}
    }
    jump.disabled=discussion.disabled=false
   }catch{
    frames=[];jump.title='';jump.disabled=discussion.disabled=true;
    approve.textContent=tr('검토 필요');return
   }
   approve.textContent=mask?tr('마스크 검수'):c.lane==='key'?L('키프레임 승인','Approve keyframe'):L('구간 전체 교체','Replace full frames');
   const secondary=$('fnMask');if(secondary)secondary.hidden=!!mask
  };
  label();body.addEventListener('input',label,{signal:life(screens)});

 }
 function life(el){
  const ctrl=new AbortController(),mo=new MutationObserver(()=>{if(!el.isConnected){mo.disconnect();ctrl.abort()}});
  mo.observe(el.parentElement,{childList:true});return ctrl.signal
 }
 const sample=(a,b)=>[...new Set([a,Math.min(a+1,b-1),Math.floor((a+b-1)/2),Math.max(a,b-2),b-1])];
 const cached=new Map();
 function take(src){
  const im=cached.get(src);
  if(!im?.complete||!im.naturalWidth)return null;
  cached.delete(src);return im
 }
 let timer;
 function warm(el,c,f,frameURL){
  if(c.lane!=='video')return;
  clearTimeout(timer);timer=setTimeout(async()=>{
   const next=sample(c.a,c.b).filter(n=>n>f);
   for(const n of [...new Set([f+1,...next])].slice(0,2)){
    if(!el.isConnected||n>=c.b)return;
    const src=frameURL(c.key,n-c.a);if(cached.has(src))continue;
    const im=new Image();im.src=src;cached.set(src,im);
    if(cached.size>6)cached.delete(cached.keys().next().value);
    try{await im.decode()}catch{cached.delete(src)}
   }
  },180)
 }
 function keys(e){
  let handled=false;
  shortcut(e,()=>{handled=true});
  return handled||e.defaultPrevented
 }
 function shortcut(e,used){
  if(e.isComposing||e.keyCode===229||e.defaultPrevented)return;
  const target=e.target,typing=target.closest?.('input:not([type=range]),textarea,select,[contenteditable=true]');
  const desk=target.closest?.('dialog');
  if(desk===dialog&&dialog){
   used();
   if((e.metaKey||e.ctrlKey)&&e.code==='Enter'&&target===entry){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)$('deskRun').click()}
   return
  }
  if(typing)return;
  if(!desk&&e.code==='Escape'&&$('menu')&&!$('menu').hidden){
   e.preventDefault();e.stopImmediatePropagation();$('menu').hidden=true;return
  }
  if(desk&&desk.id==='reviewDesk'){
   used();
   const u=$('maskUndo'),ab=$('reviewAB');
   if(u&&((e.metaKey||e.ctrlKey)&&e.code==='KeyZ'||e.ctrlKey&&e.code==='KeyY')){
    e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)$(e.shiftKey||e.code==='KeyY'?'maskRedo':'maskUndo').click()
   }else if(ab&&e.code==='Backslash'&&!e.metaKey&&!e.ctrlKey){
    e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)ab.click()
   }
   return
  }
  if(!P||document.querySelector('dialog[open]:not(.deskDock)')||e.repeat)return;
  if(e.altKey&&!e.ctrlKey&&!e.metaKey&&e.code==='Enter'){
   e.preventDefault();e.stopImmediatePropagation();open({point:true,frame:head,area:{a:head,b:head+1}})
  }
 }
 const C=DeskContext;
 let origin={},mode='range',drafts={},draftKey='',draftWrite=Promise.resolve(),draftTimer,watch;
 let rowCount=0,autoImage=false,imageOptOut=false,modeStamp='',suggestions,chosen={},search,filter='',sourceBadge,versionNote,linkNote;
 const labels=()=>({hook:L('도입부','Opening'),structure:L('구성','Structure'),rhythm:L('편집 리듬','Cut rhythm'),palette:L('색감','Palette'),
  motion:L('피사체 동작','Subject motion'),camera:L('카메라 움직임','Camera movement'),cast:tr('배역표'),sound:tr('음원'),rules:L('공통 규칙','Common rules')});
 function persist(clear=false){
  clearTimeout(draftTimer);
  if(!draftKey||editId||!clear&&entry.value===(origin.text||'')&&!drafts[draftKey])return;
  const key=draftKey,value=clear?'':entry.value;
  if((drafts[key]||'')===value)return;
  drafts[key]=value;
  draftWrite=draftWrite.then(()=>call('draft',{key,value})).catch(()=>msg(L('초안 저장 실패','Draft save failed')))
 }
 function restoreDraft(seed=''){
  draftKey=JSON.stringify([context.version,task||origin.key||'editor',origin.requestVersion||'',origin.candidate?.id||origin.candidate?.key||'',origin.area?[context.a,context.b]:null]);
  entry.value=drafts[draftKey]||seed;
 }
 function bind(field,ready,area,data,t){
  const b=$('deskSend');b.hidden=false;b.textContent=L('AI 검토','AI review');
  b.onclick=()=>{
   if(!ready()){$('itemMessage').textContent=tr('검토 필요');return}
   open({thread:t?.id||data.changes.map(r=>r.id+'/'+r.part).join(',').slice(0,160),
    requestVersion:data.version,area:data.scope||area,frame:data.delivery?.frame,role:'direction',
    text:field.value,valid:ready,ids:data.changes.map(r=>r.id+'/'+r.part)})
  }
 }
 function target(area={},frame=head){
  const a=clamp(Number.isInteger(area.a)?area.a:frame,0,N-1),b=clamp(Number.isInteger(area.b)?area.b:a+1,a+1,N);
  return {a,b,frame:clamp(frame,a,b-1),version}
 }
 function rowsFor(x){
  if(role?.value==='analysis'||mode==='history'||origin.candidate||origin.requestVersion&&!origin.ids)return [];
  return C.selected(x,origin.ids)
 }
 function editorTarget(){
  const rows=role.value==='analysis'?[]:C.records();
  if(mode==='point')return target({},head);
  if(mode==='all')return target({a:0,b:N});
  if(mode==='range')return target(R);
  const anchor=rows.find(x=>x.s.at===head)||rows[0];
  return target(anchor?Sketch.remix.requestScope()||R:R,anchor?.s.at??head)
 }
 function stampFor(x){
  return JSON.stringify([x.a,x.b,x.frame,x.version,role.value,C.media(x.frame),rowsFor(x).map(r=>[r.key,r.area.a,r.area.b,r.s.at,r.s.reference,r.l.name,r.l.kind,r.l.replacement,r.l.instruction,r.l.commands.length,r.l.target])])
 }
 function stale(){
  return context.version!==version||origin.requestVersion!=null&&origin.requestVersion!==version||!valid()
 }
 function sourceInfo(){
  const rows=rowsFor(context);
  const item=C.media(context.frame,role.value==='analysis');
  const name=origin.candidate?.name||item.name;
  sourceBadge.textContent=[name,rows.length?L('선택한 수정','Selected edits')+' '+rows.length+' · '+rows.map(r=>r.l.name||Sketch.kindLabel(r.l.kind)).join(', '):'',
   task?L('대화','Thread')+' #'+task.slice(0,8):''].filter(Boolean).join(' · ');
  sourceBadge.title=rows.map(C.describe).join('\n');
  versionNote.hidden=!stale();
  versionNote.textContent=origin.requestVersion!=null&&origin.requestVersion!==version?
   L('이전 요청','Previous request')+' '+origin.requestVersion+' · '+L('현재 버전','Current version')+' '+version+'\n'+L('버전이 달라 전송을 중지했습니다. 현재 편집본에서 요청을 다시 준비하세요.','Versions differ. Prepare a fresh request from the current edit.'):
   L('편집 내용이 변경됐습니다. 요청을 다시 여세요.','The edit changed. Reopen this request.');
  const browsing=!task&&mode==='history'&&!editId;
  $('deskCopy').disabled=browsing||!!editId||stale();
  $('deskRun').disabled=browsing||stale()||!editId&&!info?.available.includes(agent.value);
  linkNote.textContent=info?.available.length?L('설치 감지','Detected')+' · '+info.available.join(' / ')+L(' · 로그인은 CLI에서 확인',' · Check login in the CLI'):
   L('CLI 미설치 · 복사로 PC 앱에 전달하세요.','No CLI installed. Copy to your desktop client.');
  $('deskFrameLabel').textContent=origin.candidate?L('검수 후보 프레임 첨부','Attach candidate frame'):rows.length?L('선택한 스케치와 기준 프레임 첨부','Attach selected sketch on its frame'):L('영상 한 프레임 첨부','Attach one video frame')
 }
 function syncScope(){
  if(!origin.area&&mode!=='history'&&!editId)setScope(editorTarget())
 }
 function setScope(value){
  const stamp=stampFor(value);
  if(modeStamp!==stamp){
   suggestions?.replaceChildren();
   for(const [k,e] of Object.entries(chosen))if(e.node.value===e.value)e.node.value=e.previous;
   chosen={};$('deskSetup').oninput?.()
  }
  const count=rowsFor(value).length;
  if(!count&&autoImage){attach.checked=false;autoImage=false}
  if(count&&!rowCount&&!attach.checked&&!imageOptOut&&mode==='auto'){attach.checked=true;autoImage=true}
  context=value;modeStamp=stamp;rowCount=count;
  const active=mode==='auto'&&!count?'range':mode;
  scope.textContent=[D.name,C.span(context),'@ '+context.frame+' f',context.version||tr('저장 전')].join(' · ');
  for(const [id,m] of [['deskPoint','point'],['deskRange','range'],['deskAll','all'],['deskSelected','auto']]){
   const b=$(id);b.setAttribute('aria-pressed',String(active===m));if(m==='auto')b.hidden=role.value==='analysis'||!C.records().length
  }
  sourceInfo()
 }
 function follow(){
  if(!dialog.open||editId||busy||$('question'))return;
  if(origin.area||mode==='history'){if(stale()===versionNote.hidden)sourceInfo();return}
  if(context.version!==version){sourceInfo();return}
  const next=editorTarget();
  if(stampFor(next)!==modeStamp)setScope(next)
 }
 function chooseScope(m){
  mode=m;setScope(editorTarget())
 }
 function editing(id=''){
  editId=id;role.disabled=agent.disabled=attach.disabled=!!id;
  scopeButtons.hidden=!!id||!!origin.area||mode==='history';
  $('deskRun').textContent=id?tr('저장'):L('검토 요청','Ask AI');
  $('deskReturn').hidden=mode!=='history'&&!id;
  if(context)sourceInfo()
 }
 function availability(select){
  for(const opt of select.options){
   const ok=info.available.includes(opt.value);
   opt.disabled=!ok;opt.textContent=(opt.value==='codex'?'Codex CLI':'Claude Code')+(ok?'':' · '+L('미설치','Not installed'))
  }
 }
 function optionAgent(){
  availability(agent);
  const pref=info.settings[role.value];
  agent.value=info.available.includes(pref)?pref:info.available[0]||pref||'codex';
  sourceInfo()
 }
 function switchJob(j,action){
  if(j.version!==version)return msg(L('버전이 바뀌었습니다. 현재 구간에서 요청을 다시 준비하세요.','Version changed. Prepare a new request.'));
  if(origin.area&&(j.thread!==origin.thread||j.a!==context.a||j.b!==context.b))
   return msg(L('현재 요청과 범위가 다릅니다. 상단 AI에서 해당 대화를 여세요.','Different request or range. Open from the main AI panel.'));
  persist();task=j.thread;mode='history';role.value=j.role;filter='';search.value='';
  setScope(target(j,j.frame));editing(action==='edit'?j.id:'');optionAgent();
  if(info.available.includes(j.agent))agent.value=j.agent;
  imageOptOut=autoImage=false;attach.checked=action!=='reply'&&!!j.attachment;
  if(editId){draftKey='';entry.value=j.message||j.prompt}
  else restoreDraft(action==='retry'?j.message||j.prompt:'');
  render();sourceInfo();entry.focus()
 }
 function resumeOrigin(){
  persist();editId='';filter=search.value='';task=origin.thread||'';mode=origin.area?'fixed':'auto';role.value=origin.role||'direction';
  setScope(origin.area?target(origin.area,origin.frame??head):editorTarget());
  editing();optionAgent();imageOptOut=false;autoImage=rowCount>0&&!origin.point&&!origin.candidate;
  attach.checked=!!origin.candidate||autoImage||!!origin.point;
  restoreDraft(origin.text);render()
 }
 function tokens(n){return n.toLocaleString()+L(' 토큰',' tokens')}
 function stateLabel(j){
  return ({running:L('실행 중','Running'),done:L('완료','Done'),queued:j.overlap?L('겹친 구간 대기','Overlapping range'):L('대기','Queued'),
   failed:L('실패','Failed'),cancelled:tr('취소'),interrupted:L('중단됨','Interrupted')})[j.state]
 }
 function render(){
  const jobs=info.jobs;
  search.hidden=!jobs.length;
  const browsing=!task&&mode==='history'&&!editId;
  entry.disabled=browsing;
  if(editId&&!jobs.some(j=>j.id===editId&&j.state==='queued')){
   editing();msg(L('대기가 끝났습니다. 작성 중인 문장은 새 요청으로 보낼 수 있습니다.','No longer queued. Send this draft as a new request.'))
  }
  const running=jobs.filter(x=>['queued','running'].includes(x.state));
  $('deskOpen').textContent='AI'+(running.length?' · '+running.length:'');
  $('deskTotal').textContent=tokens(jobs.reduce((v,j)=>v+(j.usage?.total||0),0));
  const old=log.scrollTop;
  const related=(P.review?.tasks||[]).filter(t=>t.id===task||t.retry?.task===task);
  const list=jobs.filter(j=>(!task||j.thread===task)&&(!filter||[j.id,j.thread,j.title,j.message,j.reply,j.version].join(' ').toLowerCase().includes(filter)));
  log.replaceChildren();
  if(task)log.append(btn('← '+tr('전체 보기'),()=>{persist();task='';mode='history';filter=search.value='';editing();draftKey='';entry.value='';attach.checked=autoImage=false;render();sourceInfo()}));
  for(const t of related){
   const history=tag('details'),rows=P.review.log.filter(x=>x.task===t.id);
   history.append(tag('summary',t.title+' · '+C.span(t)),text(t.text||''),text(t.layers.join(' · ')),
    text(t.candidates.map(c=>c.name).join(' · ')),text(rows.map(x=>[tr(({approve:'승인',reject:'반려',restore:'복원'})[x.kind]||x.kind),x.reason].filter(Boolean).join(' · ')).join('\n')));
   log.append(history)
  }
  if(!list.length&&!related.length)log.append(tag('small',filter?L('검색 결과가 없습니다.','No matches.'):L('검토할 내용을 아래에 적으세요.','Describe what you want to review.')));
  for(const j of list.slice().reverse()){
   const box=tag('article'),title=tag('strong',j.title),l=line(tag('small',[j.agent==='codex'?'Codex':'Claude Code',stateLabel(j),j.usage?tokens(j.usage.total):''].filter(Boolean).join(' · ')));
   l.title=[j.event,j.usage&&JSON.stringify(j.usage)].filter(Boolean).join(' · ');
   const question=tag('details');question.append(tag('summary',tr('수정 지시')),text(j.prompt));
   question.open=opened.has(j.id);question.ontoggle=()=>{if(question.isConnected)question.open?opened.add(j.id):opened.delete(j.id)};
   box.append(title,l,question);
   if(j.reply)box.append(text(j.reply));
   if(j.state==='failed'||j.state==='interrupted')box.append(tag('small',L('연결·로그인·저장 버전을 확인하고 다시 요청하세요.','Check login, connection and saved version before retrying.')));
   const actions=line(),same=!origin.area||j.thread===origin.thread&&j.a===context.a&&j.b===context.b;
   box.prepend(tag('small','#'+j.id.slice(0,8)+' · '+C.stamp(j.version)+' · '+C.span(j)));
   if(['queued','running'].includes(j.state)){
    actions.append(btn(tr('취소'),()=>update('cancel',{id:j.id})));
    if(j.state==='queued')actions.append(btn(L('먼저 실행','Move first'),()=>update('first',{id:j.id})),btn(tr('편집'),()=>switchJob(j,'edit')))
   }else{
    actions.append(btn(L('이어서 질문','Reply'),()=>switchJob(j,'reply')),btn(tr('다시 요청'),()=>switchJob(j,'retry')),btn(tr('복사'),async()=>{await copy(j.reply||j.prompt)}))
   }
   if(!same){
    for(const b of actions.children)b.disabled=true;
    box.append(tag('small',L('다른 요청입니다. 상단 AI에서 대화를 여세요.','Open this other conversation from the AI panel.')))
   }
   box.append(actions);log.append(box)
  }
  log.scrollTop=old;
  clearTimeout(poll);
  if(running.length)poll=setTimeout(async()=>{
   try{if(!busy)await update('list');else render()}catch(e){msg(e.message)}
  },1200)
 }
 function rules(){
  const x=info||D?.deskRules;
  return x?[...Object.entries(x.style||{}).map(([k,v])=>(labels()[k]||k)+' · '+v),x.rules].filter(Boolean).join('\n'):''
 }
 const opened=new Set();
 async function update(op,d={}){
  info=await call(op,d);render()
 }
 function draftText(){
  const past=task?info.jobs.filter(j=>j.thread===task&&j.version===context.version&&j.state==='done'&&j.a===context.a&&j.b===context.b).slice(-2).map(j=>(j.title+'\n'+j.reply).slice(-1800)):[];
  const {a,b,frame,version:v}=context;
  const rows=rowsFor(context);
  return [roleLabel(role.value)+' · '+D.name+' · '+v,C.span(context)+' · '+Number(fps.toFixed(3))+' fps · '+frame+' f',
   C.summary(context,rows,role.value==='analysis',origin.candidate),origin.candidate?tr('후보')+' · '+origin.candidate.name:'',
   L('검사 지점','Check frames')+' · '+sample(a,b).join(', '),
   role.value==='analysis'||!rules()||entry.value.includes(rules())?'':rules(),...past,
   L('검토할 내용','Review request'),entry.value.trim()||(rows.length?L('선택한 수정의 위치와 동작을 검토하세요.','Review the position and movement of the selected edits.'):'')].filter(Boolean).join('\n')
 }
 function showPNG(png,label){
  const wrap=tag('figure');wrap.id='deskProof';
  const im=tag('img');im.alt=label;im.src='data:image/png;base64,'+png;
  wrap.append(im,tag('figcaption',label));return wrap
 }
 async function run(){
  if(context.version===version)syncScope();
  if(!entry.value.trim()&&!rowsFor(context).length){entry.focus();msg(L('검토할 질문을 입력하세요.','Enter a question.'));return}
  if(!info||stale())return msg(tr('검토 필요'));
  const typed=entry.value.trim(),input=typed||L('선택한 수정의 위치와 동작을 검토하세요.','Review the position and movement of the selected edits.'),id=editId;
  if(id){
   const job=info.jobs.find(x=>x.id===id);
   if(!job||job.version!==version)return msg(tr('검토 필요'));
   const prefix=job.message&&job.prompt.endsWith(job.message)?job.prompt.slice(0,-job.message.length):'';
   const preview=job.attachment?showPNG((await call('snapshot',{id})).png,'PNG · '+job.frame+' f'):null;
   if(!await ask(job.agent+' · '+L('대기 중인 질문을 변경할까요?','Update queued question?')+'\n'+prefix+input,tr('저장'),preview))return;
   await update('edit',{id,prompt:input});resumeOrigin();msg(tr('저장됨'));return
  }
  if(!info.available.includes(agent.value))return msg(linkNote.textContent);
  const initial=stampFor(context),prompt=draftText(),rows=rowsFor(context);
  const provider=agent.value,kind=role.value,withImage=attach.checked;
  if(withImage)msg(L('첨부 화면 준비 중','Preparing preview'));
  const img=withImage?await C.render(context,rows,kind==='analysis',origin.candidate):null;
  if(!dialog.open||stale()||stampFor(context)!==initial||draftText()!==prompt)return msg(tr('검토 필요'));
  msg('');const preview=img?showPNG(img.png,img.label):null;
  const notice=provider+' · '+L('읽기 전용 검토 · 확인한 내용을 전송하며 구독 한도가 사용될 수 있습니다.','Read-only review. Sending may use plan limits.');
  if(!await ask(notice+'\n'+(img?'PNG · '+context.frame+' f\n'+img.label+'\n':'')+prompt,L('전송','Send'),preview))return;
  if(!dialog.open||stale()||stampFor(context)!==initial||draftText()!==prompt||entry.value.trim()!==typed||provider!==agent.value||kind!==role.value||withImage!==attach.checked)return msg(tr('검토 필요'));
  const prev=new Set(info.jobs.map(j=>j.id));
  await update('enqueue',{a:context.a,b:context.b,frame:context.frame,version:context.version,requestVersion:origin.requestVersion??context.version,
   attachment:img?.attachment,png:img?.png,role:kind,agent:provider,thread:task,prompt,message:input,title:input.slice(0,90),confirm:true});
  persist(true);task=info.jobs.find(j=>!prev.has(j.id))?.thread||task;entry.value='';restoreDraft();render();sourceInfo();msg(L('요청 등록됨','Queued'))
 }
 function field(title,node){
  const el=tag('label',title);el.append(node);return el
 }
 function settings(){
  const page=$('deskSetup');chosen={};page.replaceChildren();
  const grid=tag('div',undefined,'deskGrid');
  const choices={};for(const k of Object.keys(roles)){
   const e=choices[k]=pick({codex:'Codex',claude:'Claude Code'},info.settings[k]||info.available[0]||'codex');
   availability(e);grid.append(field(roleLabel(k),e))
  }
  const rules=tag('textarea');rules.rows=4;rules.value=info.rules;
  const styles={},styleGrid=tag('div',undefined,'deskGrid');
  for(const [k,name] of Object.entries(labels()).filter(([k])=>k!=='rules')){
   const e=styles[k]=tag('textarea');e.dataset.aspect=k;e.rows=2;e.maxLength=1200;e.value=info.style[k]||'';
   styleGrid.append(field(name,e))
  }
  const get=()=>({rules:rules.value,style:Object.fromEntries(Object.entries(styles).filter(([,e])=>e.value.trim()).map(([k,e])=>[k,e.value.trim()])),...Object.fromEntries(Object.entries(choices).map(([k,e])=>[k,e.value]))});
  const diff=tag('pre');diff.id='deskDiff';
  const showDiff=()=>{
   const prev={...info.style,rules:info.rules,...Object.fromEntries(Object.keys(roles).map(k=>[k,info.settings[k]||info.available[0]||'codex']))},curr={...get().style,rules:rules.value,...get()};
   diff.textContent=[...new Set([...Object.keys(prev),...Object.keys(curr)])].filter(k=>k!=='style'&&prev[k]!==curr[k]).map(k=>(labels()[k]||(roles[k]?roleLabel(k):k))+'   − '+(prev[k]||'—')+'   →   + '+(curr[k]||'—')).join('\n')
  };
  page.oninput=showDiff;
  const name=tag('input');name.placeholder=tr('레시피 이름');name.maxLength=80;
  const saved=pick(Object.fromEntries(Object.keys(info.templates).map(x=>[x,x])),Object.keys(info.templates)[0]);
  const save=btn(L('규칙 승인 · 저장','Approve & save'),async()=>{
   await update('settings',get());optionAgent();settings();msg(tr('저장됨'))
  },'deskApply','primary');
  page.append(grid,tag('h3',L('시리즈 템플릿','Series templates')),line(name,btn(tr('저장'),async()=>{
   if(!name.value.trim())return name.focus();
   if(Object.hasOwn(info.templates,name.value.trim())&&!await ask(L('덮어쓸까요?','Overwrite?')))return;
   const key=name.value.trim();
   await update('template',{name:key,template:get()});
   optionList(saved,Object.fromEntries(Object.keys(info.templates).map(x=>[x,x])),key);msg(tr('저장됨'))
  })),line(saved,btn(tr('불러오기'),()=>{
   const t=info.templates[saved.value];if(!t)return;chosen={};
   for(const k in styles)styles[k].value=t.style[k]||'';
   for(const k in choices)choices[k].value=t[k]||info.available[0]||'codex';rules.value=t.rules;showDiff()
  })),tag('h3',L('재사용할 요소 · 비우면 제외','Elements to reuse · blank skips')),styleGrid,
   field(L('공통 규칙 · 보호 및 승인 조건','Rules · protection & approval'),rules));
  const evidence=new Map();
  for(const item of [...(P.review?.log||[]),...info.jobs.filter(j=>j.state==='done')]){
   const phrase=(item.reason||item.title||'').trim();
   if(phrase.length>3)evidence.set(phrase,(evidence.get(phrase)||0)+1)
  }
  for(const [phrase,count] of evidence)if(count>=2&&!rules.value.includes(phrase))page.append(btn('+ '+count+'× · '+phrase,()=>{
   if(!rules.value.includes(phrase))rules.value+='\n'+phrase;showDiff()
  }));
  const source=suggestions=tag('div');source.id='deskEvidence';
  const note=tag('small',L('원본 분석과 레시피의 근거를 확인한 뒤 항목별로 선택하세요.','Select individual suggestions after checking source and recipe evidence.'));
  page.append(note,btn(L('현재 구간에서 추출','Extract from range'),()=>{
   source.replaceChildren();
   for(const {key:k,value:raw,source:ref,observed} of C.evidence(context)){
    const label=raw?(observed?L('관찰','Observed'):L('해석 · 검토 필요','Interpretation · check')):L('근거 없음','No evidence');
    const e=styles[k];
    const row=btn(labels()[k]+' · '+label+' · '+ref+' · '+C.span(context)+'\n'+(raw||'—'),()=>{
     const value=raw.slice(0,e.maxLength);
     chosen[k]={node:e,previous:chosen[k]?.previous??e.value,value};e.value=value;showDiff();row.setAttribute('aria-pressed','true')
    });
    row.dataset.key=k;row.disabled=!raw;source.append(row);
    if(raw.length>e.maxLength)row.append(tag('small',L('처음 1,200자만 적용됩니다.','Only the first 1,200 characters will be applied.')))
   }
  },'deskExtract'),source,diff,save)
 }
 function roleLabel(k){return L(roles[k],({analysis:'Analysis',direction:'Direction',production:'Production',review:'Review'})[k])}
 async function open(opts={}){
  if(!P||busy)return;
  if(dialog.open){persist();dialog.close()}
  stop();if(Sketch.remix.previewing())Sketch.remix.stop();
  entry.disabled=true;origin=opts;valid=opts.valid||(()=>true);task=opts.thread||'';editId='';draftKey='';
  filter=search.value='';mode=opts.area?'fixed':'auto';modeStamp='';chosen={};suggestions=null;
  const setup=$('deskSetup');
  setup.hidden=true;setup.oninput=null;setup.replaceChildren();$('deskSettings').textContent=L('역할과 규칙','Roles & rules');
  body.hidden=false;log.replaceChildren();entry.value='';msg('');
  const nested=document.querySelector('dialog[open]:not(#aiDesk)');
  dialog.classList.toggle('deskDock',!nested);dialog.classList.toggle('deskNested',!!nested);
  $('deskOpen').setAttribute('aria-expanded','true');
  if(nested)dialog.showModal();else{dialog.show();fitPanel()}
  busy=true;
  try{
   await draftWrite;
   [info,drafts]=await Promise.all([call('list'),call('drafts')]);
   if(!dialog.open)return;
   resumeOrigin();settings();entry.focus({preventScroll:true});
   if(stale())msg(L('현재 버전에서 요청을 다시 준비하세요.','Recreate this request from the current version.'));
   clearInterval(watch);watch=setInterval(follow,280)
  }catch(e){msg(e.message)}finally{busy=false;entry.disabled=false}
 }
 function fitPanel(){
  if(!dialog?.open||!dialog.classList.contains('deskDock'))return;
  const main=document.querySelector('main').getBoundingClientRect();
  dialog.style.setProperty('--deskTop',main.top+'px');dialog.style.setProperty('--deskHeight',main.height+'px')
 }
 function mount(){
  dialog=tag('dialog');dialog.id='aiDesk';dialog.setAttribute('aria-label',L('AI 작업실','AI workspace'));document.body.append(dialog);
  new ResizeObserver(fitPanel).observe(document.querySelector('main'));
  body=tag('div');body.id='deskChat';log=tag('section');log.id='deskLog';status=tag('small');status.setAttribute('role','status');
  scope=tag('small');scope.id='deskScope';
  sourceBadge=tag('small');sourceBadge.id='deskBasis';
  versionNote=tag('div');versionNote.setAttribute('role','alert');versionNote.id='deskMismatch';versionNote.hidden=true;
  linkNote=tag('small');linkNote.id='deskLink';
  entry=tag('textarea');entry.id='deskEntry';entry.rows=4;entry.maxLength=30000;entry.placeholder=L('이 구간에 대한 질문이나 수정 지시','Question or edit for this range');
  entry.oninput=()=>{msg('');clearTimeout(draftTimer);draftTimer=setTimeout(()=>persist(),260)};
  role=pick(Object.fromEntries(Object.keys(roles).map(k=>[k,roleLabel(k)])),'direction');role.id='deskRole';
  agent=pick({codex:'Codex CLI',claude:'Claude Code'},'codex');agent.id='deskAgent';role.onchange=()=>{if(!stale())setScope(origin.area||mode==='history'?context:editorTarget());optionAgent()};
  const setup=tag('section');setup.id='deskSetup';
  const total=tag('small');total.id='deskTotal';
  const setupBtn=btn(L('역할과 규칙','Roles & rules'),()=>{
   setup.hidden=!setup.hidden;body.hidden=!setup.hidden;
   setupBtn.textContent=setup.hidden?L('역할과 규칙','Roles & rules'):L('대화','Chat')
  },'deskSettings');
  const close=button('×',()=>dialog.close());close.id='deskClose';close.title=tr('닫기');close.setAttribute('aria-label',close.title);
  dialog.append(line(tag('b',L('AI 작업실','AI workspace')),total,setupBtn,close),scope,sourceBadge,versionNote,body,setup,status);
  attach=tag('input');attach.type='checkbox';attach.id='deskFrame';attach.onchange=()=>{autoImage=false;imageOptOut=!attach.checked};
  scopeButtons=line(...[['auto',tr('선택한 수정'),'Selected'],['point',tr('현재 프레임'),'Point'],['range',tr('선택 구간'),'Range'],['all',tr('전체 영상'),'All']].map(([m,name,id])=>btn(name,()=>chooseScope(m),'desk'+id)));
  const file=line(attach,tag('label'));file.id='deskAttachment';file.lastChild.htmlFor=attach.id;file.lastChild.id='deskFrameLabel';
  search=tag('input');search.type='search';search.id='deskSearch';search.placeholder=L('대화 검색 · 요청 번호 또는 내용','Find by request ID or text');search.oninput=()=>{filter=search.value.trim().toLowerCase();render()};
  body.append(scopeButtons,btn('↩ '+L('처음 선택으로','Return to selection'),resumeOrigin,'deskReturn'),search,log,file,entry,line(role,agent),linkNote,
   line(btn(tr('복사'),async()=>{if(!stale()){syncScope();await copy(draftText())}},'deskCopy'),btn(L('검토 요청','Ask AI'),run,'deskRun','primary')),
   tag('small',L('읽기 전용 · 영상 제작은 상단 에이전트 요청에서 진행하세요.','Read only. Use Agent request to prepare production.')));
  const closePanel=dialog.close.bind(dialog);
  dialog.close=(...args)=>{persist();closePanel(...args)};
  dialog.addEventListener('beforetoggle',e=>{if(e.newState==='closed')persist()});
  dialog.onclose=()=>{
   if(dialog.open)return;
   persist();clearInterval(watch);$('deskOpen').setAttribute('aria-expanded','false');
   window.dispatchEvent(new Event('resize'))
  };
  dialog.addEventListener('keydown',e=>{
   if(e.isComposing||e.keyCode===229)return;
   if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();dialog.close()}
  });
  $('deskHub').title=L('AI 메뉴 · 요청과 결과, 제작 작업 목록, 로컬 제어','AI menu · Review, jobs and local control');
  $('deskOpen').onclick=()=>dialog.open?dialog.close():open();$('deskOpen').title=L('AI 작업실','AI workspace');
  const askHere=button('✎',()=>open({point:true,frame:head,area:{a:head,b:head+1}}));askHere.id='askHere';
  askHere.title=L('현재 프레임에 질문','Ask about current frame')+' · Alt + Enter';askHere.setAttribute('aria-label',askHere.title);
  $('clock').after(askHere);
  const hub=$('deskHub'),menu=$('deskMenu');
  hub.onclick=()=>{menu.hidden=!menu.hidden;hub.setAttribute('aria-expanded',String(!menu.hidden))};
  for(const [id,name] of [['reviewOpen',tr('요청과 결과')],['wfJobs',L('제작 작업 목록','Production jobs')],['agentToggle',tr('로컬 제어')]]){
   const b=button(name,()=>{if(dialog.open)dialog.close();$(id).click()});b.dataset.command=id;menu.append(b)
  }
  const hide=()=>{menu.hidden=true;hub.setAttribute('aria-expanded','false')};
  document.addEventListener('click',e=>{if(!hub.contains(e.target))hide()});
  document.addEventListener('keydown',e=>{if(e.code==='Escape'&&!menu.hidden){hide();hub.focus();e.stopImmediatePropagation();e.preventDefault()}},true)
 }
 document.addEventListener('keydown',e=>{if(e.altKey&&e.code==='Enter')keys(e)},true);
 return {flush(){persist();return draftWrite},rules,keys,mount,open,bind,maskHistory,compare,warm,take,sample}
})();
