'use strict';
// The request desk shares the project's undo, save and export transactions.
// A request references existing layers. It never owns a second drawing canvas.
const Review=(()=>{
 const desk=$('reviewDesk'),body=$('rvBody'),actions=$('rvActions'),msg=$('rvMessage');
 const empty=()=>({schema:'rea.review/1',tasks:[],log:[]});
 const store=()=>P.review||empty(),get=id=>store().tasks.find(x=>x.id===id);
 const clock=rangeLabel,keyName=k=>D.bases[k]||k;
 const currentName=x=>x?.name||keyName(x?.clip||P.base);
 const cards=()=>Sketch.remix.selectionIds();
 let textOrigin=null,restoreInput=null;
 let requestBounds=null,preferred=null,explicit=false;
 function contextKey(){
  const area=Sketch.remix.requestScope();
  return JSON.stringify([version,Workflow.reviewJobs().find(j=>j.active)?.id,area?.a,area?.b,cards().sort()])
 }
 function remember(){
  if(explicit&&pane==='waiting'&&jobs().some(j=>j.active)){
   preferred={signature:contextKey(),id:'',pane,candidateId:''};return
  }
  if(explicit&&get(activeId)&&['edit','compare','history'].includes(pane))
   preferred={signature:contextKey(),id:activeId,pane,candidateId}
 }
 let compareWith='',activeId='',pane='edit',candidateId='',input=null,editing=false,working=false,epoch=0,seed=[];
 const line=(...nodes)=>{const row=tag('div',undefined,'row');row.append(...nodes);return row};
 const btn=(label,fn,cls)=>button(tr(label),()=>run(fn),cls);
 function note(t,warning=false){msg.textContent=t;msg.classList.toggle('rvWarning',warning)}
 async function run(fn){
  if(working)return;
  working=true;
  try{await fn()}catch(e){note(e.message,true)}finally{working=false}
 }
 function badge(){
  const n=P?.review?.tasks?.length||0;
  timelineFilter.hidden=!n;
  const count=n+jobs().length;
  $('reviewOpen').textContent=tr('요청과 결과')+(count?' · '+count:'')
 }
 function summary(data,kinds){
  const scope=data.scope,t=data.request;
  const actions=t?[t.text||t.title]:data.changes.map(({after:{layer:l}})=>
   [tr(kinds[l.kind][0]),drawingHint(l),l.target,l.replacement&&"→ "+l.replacement,l.instruction].filter(Boolean).join(' · '));
  return [tr('적용 범위')+' · '+clock(scope),...new Set(actions.filter(Boolean).slice(0,3).map(x=>x.length>150?x.slice(0,150)+'…':x))]
 }
 function warnings(list,rows=[]){
  return list.map(x=>{
   const ref=rows[x.index]?.after.reference?.name;
   if(x.code==='basis')return '⚠ '+tr('기준 영상 불일치')+' · '+(ref||'')+' · '+tr('표시 위치를 다시 확인하세요.');
   if(x.code==='anchor')return '⚠ '+tr('구간 밖 참조 프레임')+' · #'+(x.index+1);
   if(x.code==='limit')return '⚠ '+tr('일부 항목만 비교했습니다.');
   return '#'+(x.i+1)+' ↔ #'+(x.j+1)+'   '+[x.same?tr('동일한 지시문'):'',x.iou>=80?tr('마스크 겹침')+' '+x.iou+'%':''].filter(Boolean).join(' · ')
  })
 }
 function differs(s,area){
  const r=s.reference||{key:'source'},pieces=itemsIn('video').filter(x=>crosses(x,area));
  return off('video')||!pieces.length||pieces.some(x=>(x.clip||P.base)!==r.key||x.offset-x.a!==(r.offset||0))
 }
 function checkBasis(rows){
  for(const r of rows){
   const s=P.sketches.find(x=>x.id===r.box.dataset.sketch);
   if(s&&differs(s,{a:Math.max(R.a,r.l?.a??s.a),b:Math.min(R.b,r.l?.b??s.b)})){
    const warning=tag('details',undefined,'basisDetails');
    warning.append(tag('summary','⚠ '+tr('기준 영상 불일치')),tag('span',(s.reference?.name||D.bases.source)+' → '+($('base').selectedOptions[0]?.textContent||D.bases[P.base]||'')),
     tag('p',tr('표시 위치를 다시 확인하세요.')),button(tr('결과 비교'),()=>{
      if(r.compare)r.compare();
      else r.row.querySelector('.rmAction')?.click()
     }));
    r.row.append(warning)
   }
  }
 }
 function available(){
  const live=Sketch.live(),staged=live&&Sketch.hasDraft();
  const sketches=staged?[...P.sketches.filter(s=>s.id!==live.id),live]:P.sketches;
  return sketches.flatMap(s=>s.layers.filter(l=>(s===live?l.commands.length:l.png)&&l.visible&&l.opacity).map((l,i)=>({
    id:'sketch/'+s.id+'/layer/'+(l.id??i),layer:l,sketch:s,area:l.a==null?s:l
  })))
 }
 function field(title,el){const label=tag('label',tr(title));label.append(el);return label}
 function control(id,value='',type='text'){
  const el=tag(type==='textarea'?'textarea':'input');el.id=id;
  if(type!=='textarea')el.type=type;
  el.value=value;return el
 }
 function status(e){return tr(({approve:'승인',reject:'반려',restore:'복원'})[e?.kind]||'검토 대기')}
 let filter='all';
 const timelineFilter=tag('span',undefined,'fnTimeline'),timelineMode=tag('select');
 timelineFilter.hidden=true;timelineMode.id='fnTimelineMode';timelineMode.title=tr('검수');
 for(const [id,label] of [['pending','검토 대기'],['reject','반려'],['hit','보호 영역 침범']])timelineMode.add(new Option(tr(label),id));
 let cursor='';
 function moveIssue(dir){
  const test={pending:Finishing.pending,hit:Finishing.violation,reject:Finishing.rejection}[timelineMode.value];
  const tasks=store().tasks.filter(test).sort((a,b)=>a.a-b.a);
  if(!tasks.length)return notify(tr('검토 대기')+' · 0');
  const index=tasks.findIndex(t=>t.id===cursor&&t.a<=head&&head<t.b);
  const next=index<0?(dir>0?tasks.find(t=>t.a>=head)||tasks[0]:tasks.slice().reverse().find(t=>t.a<=head)||tasks.at(-1)):
   tasks[(index+dir+tasks.length)%tasks.length];
  cursor=next.id;filter=timelineMode.value;
  const hit=next.candidates.find(c=>c.audit?.hit?.length)?.audit.hit[0];
  setRange(next.a,next.b,'sketch');seek(filter==='hit'&&hit!=null?hit:next.a);reveal();
  notify(next.title+' · '+(tasks.indexOf(next)+1)+' / '+tasks.length)
 }
 timelineFilter.append(timelineMode,button('‹',()=>moveIssue(-1)),button('›',()=>moveIssue(1)));
 $('newRange').after(timelineFilter);
 const navigation=tag('div');navigation.id='fnNav';$('rvList').before(navigation);
 const ui={body,actions,btn,note,commit,run,available,leave,result,
  dirty(value){editing=value},
  back(){editing=false;pane=get(activeId)?'compare':'edit';draw()},
  selectResult(id,cid){explicit=true;activeId=id;candidateId=cid;editing=false;pane='compare';draw()},
  edit(id){explicit=true;activeId=id;candidateId='';editing=false;pane='edit';draw()},
  async mask(t,c,scope,reason){
   candidateId=c.id;pane='mask';draw();await Finishing.mask(ui,t,c,scope,reason)
  },
  applied(e){setRange(e.a,e.b,e.lane);seek(e.a);reveal();pane='history';draw();note(tr('저장됨'))}
 };
 // A tracked selection may be waiting for files and not yet have a review task.
 function jobs(){
  return Workflow.reviewJobs().filter(j=>!j.candidate||!get(j.task))
 }
 async function openJob(id){
  if(!await leave())return;
  const top=$('rvList').scrollTop,offset=body.scrollTop;
  const back=()=>{
   if(desk.open||!P)return;
   const job=jobs().find(j=>j.id===id);
   if(job?.active){activeId=candidateId='';pane='waiting';explicit=true}
   draw();desk.showModal();$('rvList').scrollTop=top;body.scrollTop=offset;
   const item=Array.from($('rvList').children).find(b=>b.dataset.job===id);
   item?.focus({preventScroll:true})
  };
  editing=false;desk.close();const opened=await Workflow.jobDetails(id,back);
  if(!opened&&!desk.open)back()
 }
 function pending(j){
  const t=j.bounds;
  const units=D.units.filter(u=>crosses(t,u)).map(u=>u.id);
  body.replaceChildren(tag('h3',j.title),tag('b',j.label),
    tag('p',[clock(t),units.join(' · '),t.layers?.length?t.layers.length+' '+tr('레이어'):''].filter(Boolean).join(' · ')));
  if(t.text)body.append(tag('p',t.text,'jobInstructions'));
  body.append(tag('small',[j.version,j.id.slice(0,8)].filter(Boolean).join(' · ')),
    btn('작업 상세',()=>openJob(j.id),'primary'));
  actions.replaceChildren()
 }
 function refreshJobs(){
  badge();if(!desk.open)return;
  list();
  if(pane==='waiting'){
   const j=jobs().find(x=>x.active);
   if(j)pending(j);else{pane='edit';draw()}
  }
 }
 function list(){
  const box=$('rvList');box.replaceChildren();
  const filtered=Finishing.navigation(navigation,store().tasks,filter,activeId,
   mode=>{filter=mode;list()},(t,mode)=>run(async()=>{
    if(!await leave())return;
    const last=c=>eventsFor(t).filter(e=>e.candidate===c.id).at(-1);
    const c=t.candidates.find(x=>mode==='hit'?x.audit?.hit?.length:mode==='reject'?last(x)?.kind==='reject':!last(x));
    setRange(t.a,t.b,'sketch');seek(c?.audit?.hit?.[0]??t.a);reveal();
    if(t.candidates.length)ui.selectResult(t.id,c?.id||'');else ui.edit(t.id)
   }));
  function eventsFor(t){return store().log.filter(x=>x.task===t.id)}
  const work=filter==='all'||!store().tasks.length?jobs():[];
  navigation.hidden=!store().tasks.length&&work.length>0;
  for(const j of work){
   const item=btn('',()=>openJob(j.id),j.active&&pane==='waiting'?'on':'');
   item.dataset.job=j.id;
   item.append(tag('b',j.title),tag('small',j.label),tag('small',tr('작업 상세')));
   DeskContext.card(item,j);box.append(item)
  }
  for(const t of filtered){
   const b=btn('',()=>switchTo(t.id,t.candidates.length?'compare':'edit'),t.id===activeId?'on':'');
   const event=store().log.filter(x=>x.task===t.id).at(-1);
   b.append(tag('b',t.title),tag('small',t.layers.length+' '+tr('레이어')+' · '+t.candidates.length+' '+tr('후보')+(event?' · '+status(event):'')));
   DeskContext.card(b,t);
   if(Finishing.violation(t))b.append(tag('small','⚠ '+tr('보호 영역 침범'),'fnWarn'));
   if(t.retry)b.append(tag('small','↳ '+tr('다시 요청')));
   const units=D.units.filter(u=>crosses(t,u)).map(u=>u.id);
   if(units.length)b.append(tag('small',units.join(' · ')));
   box.append(b)
  }
  if(!box.childElementCount)box.append(tag('small',tr('수정할 내용을 적거나 레이어를 연결하세요.')))
 }
 async function leave(){return !editing||await ask(tr('저장하지 않은 입력을 버릴까요?'),tr('변경 버리기'))}
 async function switchTo(id='',tab='edit'){
  if(!await leave())return;
  if(activeId!==id)candidateId='';
  explicit=true;activeId=id;pane=tab;editing=false;draw()
 }
 function draw(){
  ++epoch;ui.scope=null;note('');body.replaceChildren();body.scrollTop=0;actions.replaceChildren();
  list();const t=get(activeId);
  const waiting=pane==='waiting'&&jobs().find(j=>j.active);
  $('rvTabs').hidden=!!waiting;
  if(waiting){pending(waiting);return}
  if(!t&&!['plan','folder'].includes(pane))pane='edit';
  for(const b of all('#rvTabs button')){b.classList.toggle('on',b.dataset.rv===pane);b.disabled=!t&&b.dataset.rv!=='edit'}
  if(pane==='edit')editor(t);
  if(pane==='compare')compare(t);
  if(pane==='history')history(t)
 }
 async function commit(next,origin=null){
  const apply=Sketch.hasDraft()&&!$('skApply').disabled;
  desk.inert=true;
  try{return await Sketch.saveVersion(async()=>{
   if(apply&&!await Sketch.finish(false))throw Error($('skHint').textContent||tr('검토 필요'));
   await Sketch.flush();
   const state={...P,review:next.review,timeline:next.timeline||P.timeline};
   const r=await api('save',{version,state});
   P=state;version=r.version;saved=snapshot();Sketch.saved();change();records(r);
   if(origin)await Sketch.finishText(origin.sketch,origin.text);
   if(!row(selected))selected='';
   refresh();editing=false
  })}finally{desk.inert=false}
 }
 function query(op,params){return api('review',{op,state:P,version,...params})}
 function suggest(t,shotText){
  const words=(t.title+' '+t.text).toLowerCase().match(/[\p{L}\p{N}]{2,}/gu)||[];
  const concepts=['과자 크래커 cracker snack biscuit cookie','거품 샴푸 foam shampoo bubble','마사지 massage rub knead','고양이 cat kitten','강아지 puppy dog','손 발 hand paw','얼굴 face','왕관 crown','먹 eat bite chew','물 water','치즈 cheese','머리 두피 scalp head'];
  const keys=new Set(words);
  for(const group of concepts){
   const terms=group.split(' ');
   if(terms.some(k=>words.some(w=>w.startsWith(k))))for(const k of terms)keys.add(k)
  }
  const units=D.units.filter(u=>crosses(t,u));
  return D.shots.map((s,index)=>{
   const text=shotText[index];
   const hits=[...keys].filter(k=>text.includes(k));
   const u=units.find(u=>crosses(s,u));
   const inside=crosses(t,s);
   return {s,score:hits.length*4+Number(inside)*3+Number(!!u),reason:[...hits.slice(0,3),u?.id,inside?tr('선택 구간'):''].filter(Boolean).join(' · ')}
  }).filter(x=>x.score).sort((a,b)=>b.score-a.score||a.s.a-b.s.a).slice(0,8)
 }
 function editor(t){
  input=t?clone(t):{id:uid(),title:'',text:'',a:R.a,b:R.b,layers:seed.slice(),candidates:[]};
  if(!t&&seed.length&&requestBounds)Object.assign(input,requestBounds);
  const layers=available(),picked=layers.filter(x=>input.layers.includes(x.id));
  if(!t&&picked.length){
   input.title=(picked[0].layer.name||picked[0].layer.instruction||tr('부분수정')).slice(0,150);
   input.text=[...new Set(picked.map(({layer:l})=>[l.replacement&&[l.name,l.replacement].join(' → '),l.instruction].filter(Boolean).join(' · ')).filter(Boolean))].join('\n').slice(0,4000)
  }
  const title=control('rvTitle',input.title),text=control('rvText',input.text,'textarea');
  title.maxLength=150;text.maxLength=4000;text.rows=3;
  const a=control('rvIn',secs(input.a).toFixed(3),'number'),b=control('rvOut',secs(input.b).toFixed(3),'number');
  for(const el of [a,b]){el.step='any';el.min='0';el.max=secs(N).toFixed(3)}
  const checks=tag('div',undefined,'rvChecks'),hits=tag('div',undefined,'rvHits'),flag=tag('small','','rvWarning'),refs=tag('small');
  let auditKey='',auditTimer,auditResult=[];
  const shotText=D.shots.map(s=>[s.title,s.seen,s.description,JSON.stringify(s.detail||'')].join(' ').toLowerCase());
  function range(){
   if(!a.value||!b.value||+a.value<0||+b.value>+secs(N).toFixed(3)||frame(+a.value)>=frame(+b.value))throw Error(tr('구간은 한 프레임 이상이어야 합니다.'));
   return {a:frame(+a.value),b:frame(+b.value)}
  }
  const planTemplate=btn('JSON · '+tr('복사'),async()=>{
   const value={schema:'rea.plan/1',source:P.source,fps,requests:[{title:title.value||tr('요청 이름'),text:text.value||tr('수정 지시'),...range(),layers:input.layers}]};
   await copy(JSON.stringify(value,null,2));note('rea.plan/1 · JSON')
  });
  function refreshFields(){
   let span;
   try{span=range()}catch(e){flag.textContent=e.message;return}
   const chosen=layers.filter(x=>input.layers.includes(x.id));
   const alerts=[];
   if(input.layers.length!==chosen.length||chosen.some(x=>!crosses(span,x.area)))alerts.push(tr('누락되거나 구간 밖인 레이어가 있습니다.'));
   if(chosen.some(x=>differs(x.sketch,span)))alerts.push(tr('기준 영상 불일치'));
   if(chosen.some(x=>x.sketch.at<span.a||x.sketch.at>=span.b))alerts.push(tr('구간 밖 참조 프레임'));
   const signature=input.layers.join('|');
   if(signature!==auditKey){
    auditKey=signature;auditResult=[];clearTimeout(auditTimer);
    if(!Sketch.hasDraft()&&chosen.length===input.layers.length&&chosen.length>1)auditTimer=setTimeout(async()=>{
     if(!flag.isConnected)return;
     try{
      const r=await query('audit',{layers:input.layers});
      if(signature===auditKey&&flag.isConnected){auditResult=warnings(r.warnings);refreshFields()}
     }catch(e){if(flag.isConnected)note(e.message,true)}
    },180)
   }
   flag.textContent=alerts.concat(auditResult).join('\n');
   refs.textContent=tr('현재 편집본')+' · '+[...new Set(itemsIn('video').filter(x=>crosses(x,span)).map(currentName))].join(' / ')+'   ·   '+D.units.filter(u=>crosses(span,u)).map(u=>u.id).join(', ');
   hits.replaceChildren();
   for(const {s,reason} of suggest({...span,title:title.value,text:text.value},shotText)){
    const x=btn('',()=>{a.value=secs(s.a).toFixed(3);b.value=secs(s.b).toFixed(3);editing=true;refreshFields()});
    x.append(tag('b','CUT '+s.id+' · '+clock(s)),tag('small',reason));x.title=s.title;x.dataset.shot=s.id;hits.append(x)
   }
  }
  function fill(){
   checks.replaceChildren();
   for(const k of input.layers.filter(k=>!layers.some(x=>x.id===k))){
    checks.append(btn(tr('연결 해제')+' · '+k,()=>{input.layers=input.layers.filter(x=>x!==k);editing=true;fill();refreshFields()}))
   }
   for(const x of layers){
    const {id,layer:l,sketch:s}=x;
    const box=tag('input');box.type='checkbox';box.checked=input.layers.includes(id);box.value=id;
    box.onchange=()=>{input.layers=box.checked?[...input.layers,id]:input.layers.filter(k=>k!==id);editing=true;refreshFields()};
    const label=tag('label',undefined,'row'),img=tag('img');img.loading='lazy';img.alt='';
    const thumb=s===Sketch.live()?$('rmList').querySelector('canvas[data-index="'+s.layers.indexOf(l)+'"]'):null;
    if(thumb)img.src=thumb.toDataURL();else if(l.png)img.src=url(l.png);else img.hidden=true;
    if(s.original)img.style.backgroundImage='url("'+url(s.original)+'")';
    const desc=tag('div',undefined,'grow');
    desc.append(tag('b',l.name||Sketch.kindLabel(l.kind)),
      tag('small',time(s.at)+' · '+clock(x.area)+' · '+(s.reference?.name||D.bases.source)));
    label.append(box,img,desc);label.title=l.instruction||'';checks.append(label)
   }
  }
  function read(){
   if(!title.value.trim()||!text.value.trim())throw Error(tr('제목과 지시를 입력하세요.'));
   const next={...input,...range(),title:title.value.trim(),text:text.value.trim()};
   if(input.layers.some(id=>!layers.some(x=>x.id===id&&crosses(x.area,next))))throw Error(tr('누락되거나 구간 밖인 레이어가 있습니다.'));
   return next
  }
  async function save(){
   const next=read(),r=clone(store()),i=r.tasks.findIndex(x=>x.id===next.id);
   if(i<0)r.tasks.push(next);else r.tasks[i]=next;
   const origin=textOrigin?.task===next.id?textOrigin:null;
   await commit({review:r},origin);
   if(origin)textOrigin=null;
   activeId=next.id;seed=[];draw();note(tr('저장됨'));return next
  }
  const reuse=btn('선택 구간',()=>{a.value=secs(R.a).toFixed(3);b.value=secs(R.b).toFixed(3);editing=true;refreshFields()});
  body.append(field('요청 이름',title),field('수정 지시',text),line(field('In · s',a),field('Out · s',b),reuse),refs,
    tag('b',tr('레이어 연결')+' · '+layers.length),checks,flag,tag('b',tr('관련 컷 추천')),tag('small',tr('컷을 누르면 요청 구간이 바뀝니다.')),hits);
  Finishing.tools(ui,t,async()=>editing||!t||dirty?await save():t);
  let suggestTimer;
  for(const el of [title,text,a,b])el.oninput=()=>{
   editing=true;clearTimeout(suggestTimer);
   if(el===a||el===b)refreshFields();
   else suggestTimer=setTimeout(()=>{if(title.isConnected)refreshFields()},160)
  };
  fill();refreshFields();
  if(t&&!t.candidates.length)actions.append(btn('삭제',async()=>{
   if(!await ask(tr('요청을 삭제할까요?'),tr('삭제')))return;
   const r=clone(store());r.tasks=r.tasks.filter(x=>x.id!==t.id);await commit({review:r});activeId='';draw()
  }));
  actions.append(planTemplate,btn('구간으로 이동',async()=>{
   const span=range();if(!await leave())return;
   desk.close();setRange(span.a,span.b,'sketch');seek(span.a);reveal()
  }),tag('span',undefined,'grow'),btn('요청 저장',save),btn('요청 복사',async()=>{
   const task=editing||!t?await save():t;
   if(dirty||!version)await commit({review:store()});
   await Sketch.remix.copyTask(task)
  },'primary'))
 }
 async function plan(file){
  if(!await leave())return;
  if(file.size>1024*1024)throw Error(tr('파일이나 입력값을 확인하세요.'));
  const {tasks}=await query('plan',{plan:JSON.parse(await file.text())});
  pane='plan';editing=false;draw();
  const rows=tasks.map(t=>{
   const el=tag('label',undefined,'rvPlanRow'),box=tag('input');box.type='checkbox';
   const repeat=[...store().tasks,...tasks.slice(0,tasks.indexOf(t))].some(v=>v.a===t.a&&v.b===t.b&&v.text===t.text);
   box.checked=!repeat;
   el.append(line(box,tag('b',t.title),tag('small',clock(t))),tag('p',t.text));
   if(repeat)el.append(tag('small',tr('동일한 지시문'),'rvWarning'));body.append(el);
   return {box,t}
  });
  actions.append(btn('취소',draw),btn('선택 항목 가져오기',async()=>{
   const chosen=rows.filter(x=>x.box.checked).map(x=>x.t);if(!chosen.length)throw Error(tr('선택한 수정 없음'));
   const r=clone(store());r.tasks.push(...chosen);await commit({review:r});
   activeId=chosen[0].id;pane='edit';draw()
  },'primary'));note(file.name)
 }
 function frameURL(key,n){return 'sketch-frame?key='+encodeURIComponent(key)+'&n='+n}
 async function result(op,t,params){
  const next=await query(op,{task:t.id,...params});
  await commit(next);
  if(op==='candidate')candidateId=next.result.id;
  if(op==='approve'||op==='restore'){
   const e=next.result;setRange(e.a,e.b,e.lane);seek(e.a);reveal();pane='history'
  }
  draw();note(tr('저장됨'))
 }
 function compare(t){
  const list=t.candidates,c=list.find(x=>x.id===candidateId)||list.at(-1);
  const frameBox=control('rvFrame',clamp(head,t.a,t.b-1),'number');
  frameBox.min=t.a;frameBox.max=t.b-1;frameBox.step=1;
  function upload(lane){
   const frameNo=+frameBox.value,ticket=epoch;
   attach(lane==='video'?'clip':lane==='audio'?'music':'ref',(key,name)=>run(async()=>{
    if(ticket!==epoch||!desk.open)return;
    await result('candidate',t,{key,name,lane,frame:frameNo})
   }))
  }
  body.append(tag('h3',t.title+' · '+clock(t)),tag('p',t.text),
    line(btn('영상 후보 추가',()=>upload('video')),field('프레임',frameBox),btn('키프레임 후보 추가',()=>upload('key')),btn('음원 후보 추가',()=>upload('audio'))),
    tag('small',D.size.join(' × ')+' · '+(t.b-t.a)+' f · '+Number(fps.toFixed(3))+' fps · '+tr('영상 승인 시 이 구간의 화면 전체를 교체합니다. 음원은 유지합니다.')));
  if(!c)return;
  frameBox.value=c.lane==='key'?c.a:frameBox.value;
  const choose=tag('select');choose.id='rvCandidate';
  for(const item of list){
   const last=store().log.filter(x=>x.candidate===item.id).at(-1);
   choose.add(new Option(status(last)+' · '+item.name+' · '+clock(item),item.id))
  }
  choose.value=c.id;choose.onchange=()=>{candidateId=choose.value;draw()};
  const slider=control('rvScrub',clamp(head,c.a,c.b-1),'range'),counter=tag('time');
  slider.min=c.a;slider.max=c.b-1;slider.step=1;slider.className='grow';
  const screens=tag('div',undefined,'rvScreens');
  const other=store().tasks.flatMap(x=>x.candidates).filter(x=>x.id!==c.id&&x.lane===c.lane&&x.a<=c.a&&x.b>=c.b&&
    (t.candidates.includes(x)||x.id===c.previousCandidate));
  const prior=other.find(x=>x.id===compareWith)||other.find(x=>x.id===c.previousCandidate)||other.at(-1);
  const captions=['원본','현재 편집본','후보'];
  if(prior){
   captions.push(LANGUAGE==='ko'?'이전 후보':'Previous result');
   screens.style.gridTemplateColumns='repeat(2,minmax(0,1fr))'
  }
  const images=captions.map(k=>{
   const box=tag('div'),im=tag('img');im.alt=tr(k);im.onclick=()=>zoom(im.src,im.title);
   box.append(tag('b',tr(k)),im);screens.append(box);return im
  });
  const reason=control('rvReason','','textarea');reason.maxLength=1000;reason.rows=2;
  if(c.lane==='audio'){
   body.append(choose,field('검수 메모',reason));Finishing.media(ui,t,c,reason);return
  }
  body.append(choose,screens,line(btn('‹',()=>scrub(-1)),slider,btn('›',()=>scrub(1)),counter),field('검수 메모',reason));
  if(prior){
   const refs=tag('select');refs.id='fnPrevious';
   for(const x of other){
    const e=store().log.filter(z=>z.candidate===x.id).at(-1);
    refs.add(new Option([x.name,x.version,e?.reason].filter(Boolean).join(' · '),x.id))
   }
   refs.value=prior.id;
   refs.onchange=()=>{compareWith=refs.value;const message=reason.value;draw();$('rvReason').value=message};
   body.append(field('이전 후보',refs))
  }
  Finishing.media(ui,t,c,reason);
  if(c.lane==='video')actions.append(btn('미리보기',()=>zoom(url(c.key,'clip'),c.name,true)));
  const guarded=()=>{
   const linked=available().filter(x=>t.layers.includes(x.id));
   const selectedArea=ui.scope?.()||c;
   return (selectedArea.a!==c.a||selectedArea.b!==c.b||c.audit||c.anchors||t.layers.length>1||t.retry?.protection?.length||linked.some(x=>
    x.sketch.layers.some(l=>l.kind==='protect'&&l.visible)||(['add','remove','replace'].includes(x.layer.kind)&&(!x.layer.meaning||x.layer.meaning==='mask')))) || (P.review?.log||[]).some(x=>x.kind==='approve'&&x.lane===c.lane&&x.task!==t.id&&x.a<c.b&&c.a<x.b);
  };
  const approve=btn('승인',async()=>{
   if(guarded()){
    return ui.mask(t,c,ui.scope?ui.scope():{a:c.a,b:c.b},reason.value)
   }
   if(!await ask((c.lane==='video'?tr('영상 승인 시 이 구간의 화면 전체를 교체합니다. 음원은 유지합니다.'):tr('키프레임'))+' · '+clock(c)+' · '+tr('승인')+'?'))return;
   await result('approve',t,{candidate:c.id,reason:reason.value})
  },'primary');
  actions.append(tag('span',undefined,'grow'),btn('반려',()=>result('reject',t,{candidate:c.id,reason:reason.value})),approve);
  Desk.compare({screens,slider,approve,guarded,body,t,c,reason,scrub,readScope:()=>ui.scope?.()||c});
  let timer,seq=0;
  function scrub(delta){
   const f=clamp(+slider.value+delta,c.a,c.b-1),token=++seq;
   slider.value=f;frameBox.value=f;counter.textContent=time(f)+' · '+f+' f';approve.disabled=true;
   const v=at('video',f),base=v?.clip||P.base,key=at('key',f);
   const names=[D.bases.source,currentName(v),c.name];
   const urls=[frameURL('source',f),v&&!off('video')?frameURL(base,v.offset+f-v.a):null,
    c.lane==='video'?frameURL(c.key,f-c.a):url(c.key)];
   if(c.lane==='key'&&key?.ref&&!off('key')){urls[1]=url(key.ref);names[1]=tr('키프레임')}
   if(prior){
    names.push(prior.name);
    urls.push(prior.lane==='video'?frameURL(prior.key,f-prior.a):url(prior.key))
   }
   clearTimeout(timer);
   timer=setTimeout(async()=>{
    if(!screens.isConnected)return;
    try{
     await Promise.all(images.map(async(im,i)=>{
      im.title=names[i];if(!urls[i]){im.removeAttribute('src');im.alt='—';return}
      const ready=Desk.take(urls[i]);
      if(ready){
       ready.alt=tr(captions[i]);ready.title=names[i];ready.onclick=()=>zoom(ready.src,ready.title);
       im.replaceWith(ready);images[i]=ready
      }else{im.alt=tr(captions[i]);im.src=urls[i];await im.decode()}
     }));
     if(token===seq&&screens.isConnected){approve.disabled=false;note('');Desk.warm(screens,c,f,frameURL)}
    }catch(e){if(token===seq&&screens.isConnected)note(tr('미디어를 처리할 수 없습니다.'),true)}
   },75)
  }
  slider.oninput=()=>scrub(0);
  if(c.lane==='video')frameBox.onchange=()=>{slider.value=frameBox.value;scrub(0)};
  scrub(0)
 }
 function history(t){
  const events=store().log.filter(x=>x.task===t.id).reverse();
  body.append(tag('h3',t.title));
  if(!events.length)body.append(tag('small',tr('검토 대기')));
  for(const e of events){
   const c=t.candidates.find(x=>x.id===e.candidate),box=tag('div',undefined,'rvEvent');
   const row=line(tag('b',status(e)),tag('span',clock(e)+' · '+(c?.name||''),'grow'));
   if(e.kind!=='reject')row.append(btn('이전 상태 복원',async()=>{
    if(await ask(tr('이전 상태 복원')+' · '+clock(e)+'?'))await result('restore',t,{event:e.id})
   }));
   for(const child of store().tasks.filter(x=>x.retry?.candidate===e.candidate&&e.kind==='reject')){
    row.append(btn('↳ '+child.title,()=>switchTo(child.id,child.candidates.length?'compare':'edit')))
   }
   box.append(row,tag('small',new Date(e.at).toLocaleString()+' · '+e.title+' · '+(e.version||'—')),tag('p',e.reason||''));
   body.append(box)
  }
 }
 $('reviewOpen').onclick=()=>run(async()=>{
  if(!P)return;
  stop();seed=cards();const range=Sketch.remix.requestScope();
  if(!range)return notify(tr('구간 충돌'));
  requestBounds={a:range.a,b:range.b};
  Sketch.pauseView();
  if(seed.some(k=>!available().some(x=>x.id===k)))return notify(tr('누락되거나 구간 밖인 레이어가 있습니다.'));
  activeId=seed.length?'':(get(cursor)&&get(cursor).a<=head&&head<get(cursor).b?cursor:(store().tasks.find(t=>crosses(t,R))||store().tasks[0])?.id||'');
  const current=Workflow.reviewJobs().find(j=>j.active);
  const linked=!!current&&!!get(current.task)?.candidates.some(x=>x.id===current.candidate);
  const resume=editorResume(current,{seed,range,version,modified:dirty||Sketch.hasDraft(),linked});
  explicit=false;
  if(resume)activeId=get(current.task)?current.task:'';
  candidateId='';editing=false;
  pane=resume&&!activeId?'waiting':'edit';
  if(resume&&linked){candidateId=current.candidate;pane='compare'}
  const preferredAvailable=preferred?.pane==='waiting'?jobs().some(j=>j.active):get(preferred?.id);
  if(preferred&&preferred.signature===contextKey()&&preferredAvailable&&!Sketch.hasDraft()&&!dirty){
   activeId=preferred.id;candidateId=preferred.candidateId;pane=preferred.pane;explicit=true
  }else preferred=null;
  draw();desk.showModal()
 });
 $('rvNew').onclick=()=>run(async()=>{
  if(!await leave())return;
  preferred=null;explicit=false;seed=cards();requestBounds=Sketch.remix.requestScope();
  activeId=candidateId='';pane='edit';editing=false;draw()
 });
 $('rvImport').onclick=()=>run(async()=>{
  if(!await leave())return;
  if(dirty||!version)await commit({review:store()});
  editing=false;pane='folder';draw();await Finishing.folder(ui)
 });
 $('rvPlan').onclick=()=>pick('.json',file=>run(()=>plan(file)));
 $('rvClose').onclick=()=>run(async()=>{if(await leave()){remember();desk.close()}});
 desk.oncancel=e=>{e.preventDefault();$('rvClose').click()};
 desk.onclose=()=>{if(desk.open)return;epoch++;body.replaceChildren();actions.replaceChildren();restoreInput?.();restoreInput=null};
 for(const b of all('#rvTabs button'))b.onclick=()=>run(()=>switchTo(activeId,b.dataset.rv));
 async function show(id,candidate=''){
  stop();preferred=null;explicit=true;seed=[];activeId=id;candidateId=candidate;editing=false;
  pane=candidate?'compare':'edit';draw();desk.showModal()
 }
 function fromText(value){
  if(Sketch.remix.previewing())return;
  restoreInput=editorReturnFocus($('skInstruction'));
  stop();preferred=null;explicit=false;Sketch.pauseView();seed=[];requestBounds=null;activeId='';candidateId='';editing=false;pane='edit';draw();
  $('rvTitle').value=value.trim().slice(0,150);
  $('rvText').value=value;
  textOrigin=Sketch.textDraft()===value.trim()&&value.trim()?{task:input.id,sketch:Sketch.live().id,text:value.trim()}:null;
  const area=Sketch.active()?Sketch.remix.range():R;
  $('rvIn').value=secs(area.a).toFixed(3);$('rvOut').value=secs(area.b).toFixed(3);
  if(value.trim())$('rvText').dispatchEvent(new Event('input',{bubbles:true}));desk.showModal();$('rvText').focus()
 }
 return {fromText,differs,badge,refreshJobs,checkBasis,warnings,summary,commit,show,cards}
})();
