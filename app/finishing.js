'use strict';
const Finishing=(()=>{
 const row=(...children)=>{const x=tag('div',undefined,'fnRow');x.append(...children);return x};
 const label=(title,...children)=>{const x=tag('label',tr(title));x.append(...children);return x};
 const el=(type,value)=>{const x=tag('input');x.type=type;if(type==='checkbox')x.checked=!!value;else x.value=value;return x};
 const select=options=>{const x=tag('select');for(const [k,v] of Object.entries(options))x.add(new Option(tr(v),k));return x};
 const op=(route,action,data)=>api(route,{op:action,state:P,version,...data});
 const name=k=>tr(({key:'키프레임',audio:'음원',video:'영상'})[k]||k);
 const events=t=>(P.review?.log||[]).filter(x=>x.task===t.id);
 const latest=(t,c)=>events(t).filter(x=>x.candidate===c.id).at(-1);
 const pending=t=>!t.candidates.length||t.candidates.some(c=>!latest(t,c));
 const violation=t=>t.candidates.some(c=>c.audit?.hit?.length);
 const rejection=t=>t.candidates.some(c=>latest(t,c)?.kind==='reject');
 const matches=(t,mode)=>({all:true,pending:pending(t),reject:rejection(t),hit:violation(t)})[mode];
 function navigation(host,tasks,mode,active,onchange,jump){
  const filter=select({all:'전체',pending:'검토 대기',reject:'반려',hit:'보호 영역 침범'});
  filter.id='fnFilter';filter.value=mode;filter.onchange=()=>onchange(filter.value);
  const filtered=tasks.filter(t=>matches(t,mode)).sort((x,y)=>x.a-y.a);
  const move=delta=>{
   if(!filtered.length)return;
   const i=filtered.findIndex(t=>t.id===active);
   jump(filtered[i<0?(delta>0?0:filtered.length-1):(i+delta+filtered.length)%filtered.length],mode)
  };
  const prev=button('‹',()=>move(-1)),next=button('›',()=>move(1));
  prev.title=tr('이전 프레임');next.title=tr('다음 프레임');
  host.replaceChildren(row(filter,prev,next));
  const outstanding=tasks.filter(t=>pending(t)||rejection(t));
  const counts=D.units.map(u=>[u.id,outstanding.filter(t=>crosses(t,u)).length]).filter(x=>x[1]);
  host.append(tag('small',tr('검토 대기')+' · '+(counts.length?counts.map(x=>x.join(' × ')).join('  '):outstanding.length)));
  return filtered
 }
 async function folder(ui){
  const {body,actions,btn,note,commit,selectResult}=ui;
  const path=el('text','');path.placeholder=tr('결과 폴더');path.className='grow';path.id='fnPath';
  const table=tag('div',undefined,'fnResults');
  const accept=btn('선택 항목 가져오기',async()=>{
   const selected=Array.from(table.querySelectorAll('input:checked')).map(x=>x.value);
   if(!selected.length)throw Error(tr('선택한 수정 없음'));
   const r=await op('deliveries','import',{folder:path.value,selected});
   await commit(r);selectResult(r.task,r.candidate);note(tr('저장됨')+' · '+r.count)
  },'primary');
  accept.disabled=true;
  async function scan(){
   table.replaceChildren();accept.disabled=true;
   const folder=path.value;
   const r=await op('deliveries','scan',{folder});
   if(!path.isConnected||path.value!==folder)return;
   for(const v of r.rows){
    const box=el('checkbox',!v.error);box.disabled=!!v.error;box.value=v.signature||'';
    const entry=tag('label',undefined,'rvPlanRow');
    entry.append(row(box,tag('b',v.file),tag('small',v.title||'')),tag('small',v.error?'⚠ '+tr(v.error):
     [name(v.lane),v.a+'–'+v.b+' f',v.lane==='key'?'@'+v.frame:''].join('  '),v.error?'rvWarning':''));
    table.append(entry)
   }
   accept.disabled=!r.rows.some(x=>!x.error);note(r.rows.filter(x=>!x.error).length+' / '+r.rows.length)
  }
  async function choose(){
   if(!window.__REA_DESKTOP__)return path.focus();
   const folder=await window.__TAURI_INTERNALS__.invoke('pick_path',{mode:'folder'});
   if(folder){path.value=folder;await scan()}
  }
  path.oninput=()=>{table.replaceChildren();accept.disabled=true};
  body.append(tag('h3',tr('결과 폴더')+' · results.json'),row(path,btn('폴더 선택…',choose),btn('다시 확인',scan)),table);
  actions.append(btn('취소',ui.back),accept);await choose()
 }
 function tools(ui,t,chosen){
  const {body,btn,note}=ui;
  const copyTemplate=btn('결과 양식 복사',async()=>{
   const task=await chosen();
   if(task)await copy(JSON.stringify(await op('deliveries','template',{task:task.id}),null,2))
  });
  copyTemplate.id='fnTemplate';
  body.append(row(copyTemplate,tag('small','results.json · PNG / MP4 / WAV')));
  if(!t?.layers?.length)return;
  const shots=tag('select');
  for(const s of D.shots)shots.add(new Option('CUT '+s.id+' · '+secs(s.a)+' s',s.a));
  const transfer=btn('다른 컷에 복사',async()=>{
   if(!await ui.leave())return;
   const source=ui.available().filter(x=>t.layers.includes(x.id));
   if(!source.length)throw Error(tr('누락되거나 구간 밖인 레이어가 있습니다.'));
   const shot=shotAt(+shots.value);
   const base=source[0].sketch;
   const ids=new Set(source.map(x=>x.layer));
   const sketches=[...new Set(source.map(x=>x.sketch))];
   if(sketches.some(x=>x.width!==base.width||x.height!==base.height))throw Error(tr('기준 영상 불일치'));
   const layers=sketches.flatMap(s=>s.layers.filter(l=>ids.has(l)||l.kind==='protect'&&l.visible)).map(l=>{
    const n={...clone(l),id:uid(),locked:false};delete n.png;delete n.a;delete n.b;return n
   });
   if(layers.length>48)throw Error(tr('파일이나 입력값을 확인하세요.'));
   const v=at('video',shot.a),key=v?.clip||P.base,offset=v?v.offset-v.a:0;
   const draft={id:uid(),width:base.width,height:base.height,a:shot.a,b:shot.b,at:shot.a,layers,note:'',
    keep:[...new Set(sketches.flatMap(s=>s.keep||[]))],reference:{key,name:D.bases[key]||v?.name||key,offset,frame:shot.a+offset}};
   if(!await ask('CUT '+shot.id+' · '+tr('위치를 확인한 뒤 적용하세요.')))return;
   if(!await Sketch.finish())return;
   $('reviewDesk').close();setRange(shot.a,shot.b,'sketch');seek(shot.a);reveal();
   await Sketch.open('',shot.a,{draft});notify(tr('위치를 확인한 뒤 적용하세요.'))
  });
  body.append(row(shots,transfer))
 }
 function range(c){
  const a=el('number',c.a),b=el('number',c.b);
  for(const x of [a,b]){x.min=c.a;x.max=c.b;x.step=1;x.style.width='88px'}
  const read=()=>{
   const x=+a.value,y=+b.value;
   if(!a.value||!b.value||!Number.isInteger(x)||!Number.isInteger(y)||x<c.a||y>c.b||x>=y)throw Error(tr('구간은 한 프레임 이상이어야 합니다.'));
   return {a:x,b:y}
  };
  return {a,b,read,node:row(label('In · f',a),label('Out · f',b),tag('small','[In, Out)'))}
 }
 function retry(ui,t,c,reason){
  const area=range(t),list=ui.available().filter(x=>t.layers.includes(x.id)||crosses(x.area,t));
  const chosen=select({'':'—'}),extra=tag('div',undefined,'rvChecks');
  for(const x of list){
   const title=(x.layer.name||tr(x.layer.kind))+' · '+time(x.sketch.at);
   if(t.layers.includes(x.id))chosen.add(new Option(title,x.id));
   else{
    const check=el('checkbox',false);check.value=x.id;
    const l=tag('label',undefined,'row');l.append(check,title);extra.append(l)
   }
  }
  if(t.layers.length===1)chosen.value=t.layers[0];
  const units=select({'':'—'});
  for(const u of D.units.filter(u=>crosses(t,u)))units.add(new Option(u.id,u.id));
  units.onchange=()=>{const u=D.units.find(x=>x.id===units.value);area.a.value=u?Math.max(t.a,u.a):t.a;area.b.value=u?Math.min(t.b,u.b):t.b};
  const details=tag('details',undefined,'fnBox');
  const action=ui.btn('반려 후 선택 항목 재요청',async()=>{
   const layers=chosen.value?[chosen.value]:[],additional=Array.from(extra.querySelectorAll('input:checked')).map(b=>b.value);
   if(t.layers.length&&!layers.length&&!additional.length)throw Error(tr('선택한 수정 없음'));
   if(!reason.value.trim())throw Error(tr('검수 메모'));
   if(!await ask(tr('반려 후 선택 항목 재요청')+'?'))return;
   const title=(chosen.value?chosen.selectedOptions[0].textContent:tr('다시 요청')).slice(0,150);
   const r=await op('finishing','retry',{task:t.id,candidate:c.id,scope:area.read(),reason:reason.value,title,layers,extra:additional});
   await ui.commit(r);ui.edit(r.task);await Sketch.remix.copyTask(P.review.tasks.find(x=>x.id===r.task))
  });
  details.append(tag('summary',tr('다시 요청')),row(units,chosen),area.node,tag('small',tr('새 스케치')),extra,action);
  ui.body.append(details)
 }
 function meta(ui,t,c){
  const previous=latest(t,c);
  const origin=t.retry||null;
  const old=P.review.tasks.flatMap(x=>x.candidates).find(x=>x.id===c.previousCandidate);
  const log=old&&P.review.log.filter(x=>x.candidate===old.id).at(-1);
  const line=[c.name,c.version,old&&'← '+old.name,old?.version,origin?.reason||log?.reason,previous?.reason].filter(Boolean).join(' · ');
  ui.body.append(tag('small',line));
  if(origin)ui.body.append(ui.btn('이전 후보',()=>ui.selectResult(origin.task,origin.candidate)))
 }
 function media(ui,t,c,reason){
  meta(ui,t,c);
  if(c.lane==='audio'){
   const audio=tag('audio');audio.src=url(c.key,'music');audio.controls=true;ui.body.append(audio);
   ui.actions.append(ui.btn('반려',()=>ui.result('reject',t,{candidate:c.id,reason:reason.value})),
    ui.btn('승인',async()=>{if(await ask(tr('음원')+' · '+tr('승인')+'?'))await ui.result('approve',t,{candidate:c.id,reason:reason.value})},'primary'));
   retry(ui,t,c,reason);return
  }
  const area=range(c),container=tag('div',undefined,'fnBox');
  ui.scope=area.read;
  const call=(action,args={})=>op('finishing',action,{task:t.id,candidate:c.id,...args});
  const loop=ui.btn('3화면 반복',async()=>{
   ui.note(tr('미리보기')+'…');
   const r=await call('loop',{scope:area.read(),pad:pad.checked?Math.round(fps):0});
   const player=tag('video');player.loop=true;player.muted=true;player.controls=true;
   player.src='preview?key='+encodeURIComponent(r.file);
   play.replaceChildren(tag('small',['원본','현재 편집본','후보'].map(tr).join('   /   ')+' · '+DeskContext.span(r)),player);
   ui.note('');await player.play().catch(()=>{})
  });
  const exportBtn=ui.btn('전후 비교 MP4',async()=>{
   ui.note(tr('전후 비교 MP4')+'…');
   const r=await call('export',{scope:area.read()});
   const link=tag('a',r.path);link.href='preview?key='+encodeURIComponent(r.file);link.download=r.file;play.replaceChildren(link);
   ui.note(r.path)
  });
  const pad=el('checkbox',true),play=tag('div',undefined,'fnPlayer');
  if(c.lane==='video')container.append(area.node,row(loop,label('앞뒤 1초',pad),exportBtn),play);
  const open=ui.btn('마스크 검수',()=>ui.mask(t,c,area.read(),reason.value));
  open.id='fnMask';
  container.append(row(open,tag('small',c.audit?tr('보호 영역 침범')+' '+c.audit.hit.length+' f · '+tr('확인할 프레임')+' '+c.audit.missing.length:'')));
  ui.body.append(container);retry(ui,t,c,reason)
 }
 async function mask(ui,t,c,scope,reason){
  const {body,actions,btn,commit,note}=ui;
  const canvas=()=>{const x=tag('canvas');[x.width,x.height]=D.size;return x};
  const view=canvas(),edit=canvas(),protect=canvas(),tint=canvas();
  let frameNo=clamp(head,scope.a,scope.b-1),data,images,dirtyMask=false;
  const call=(action,args={})=>op('finishing',action,{task:t.id,candidate:c.id,scope,...args});
  const strip=el('range',frameNo),zoomLevel=el('range',1),brush=el('range',Math.max(5,Math.round(D.size[0]/35)));
  strip.min=scope.a;strip.max=scope.b-1;strip.className='grow';strip.id='fnStrip';
  zoomLevel.min=1;zoomLevel.max=8;brush.min=1;brush.max=200;
  const mixed=!t.retry&&ui.available().filter(x=>t.layers.includes(x.id)&&x.layer.kind!=='protect').length>1;
  const marker=tag('time'),info=tag('small'),report=tag('div'),wrap=tag('div',undefined,'fnCanvas');
  const tool=select({edit:'수정 영역',protect:'보호',erase:'지우개',unprotect:'보호 지우기'});
  const base=select({after:'후보',before:'현재 편집본',composite:'합성 미리보기'});
  const interp=el('checkbox',c.interpolate),diff=el('checkbox',true),overlay=el('checkbox',true);
  const context=view.getContext('2d'),[w,h]=D.size;
  view.id='fnCanvas';wrap.append(view);
  function paint(){
   if(!images)return;
   context.drawImage(base.value==='after'?images.after:images.before,0,0);
   const pixels=context.getImageData(0,0,w,h),p=pixels.data;
   const read=x=>x.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
   const e=read(edit),g=read(protect),{fixed,difference,after}=images.bytes;
   for(let i=0;i<p.length;i+=4){
    const kept=g[i]>5||fixed[i]>5,hit=diff.checked&&difference[i]>5;
    if(base.value==='composite'&&!kept&&e[i]>5){p[i]=after[i];p[i+1]=after[i+1];p[i+2]=after[i+2]}
    if(!overlay.checked)continue;
    const color=kept?(hit?0xff2449:0xffae33):e[i]>5?0x28ecbf:hit?0xa580ff:0;
    if(color){p[i]=p[i]*.5+(color>>16)*.5;p[i+1]=p[i+1]*.5+((color>>8)&255)*.5;p[i+2]=p[i+2]*.5+(color&255)*.5}
   }
   context.putImageData(pixels,0,0)
  }
  const history=Desk.maskHistory(edit,protect,interp,(dirty)=>{
   dirtyMask=dirty;ui.dirty(dirty);paint();warnings();note(tr(dirty?'저장 전':'저장됨'))
  });
  function mark(){
   history.push();
   dirtyMask=true;ui.dirty(true);apply.disabled=true;note(tr('저장 전'))
  }
  async function load(n){
   const f=clamp(n,scope.a,scope.b-1);
   strip.value=frameNo;
   if(dirtyMask&&!await ui.leave())return;
   note('…');view.style.pointerEvents='none';
   const r=await call('frame',{frame:f});
   const prepared={bytes:{}};
   for(const k of ['before','after','difference','fixed','edit','protect']){
    const x=new Image();x.src=r[k];await x.decode();prepared[k]=x;
    if(['difference','fixed','after'].includes(k)){
     const ctx=tint.getContext('2d',{willReadFrequently:true});ctx.drawImage(x,0,0);
     prepared.bytes[k]=ctx.getImageData(0,0,w,h).data
    }
   }
   if(!wrap.isConnected)return;
   data=r;images=prepared;frameNo=f;strip.value=f;marker.textContent=time(f)+' · '+f+' f';
   for(const [x,k] of [[edit,'edit'],[protect,'protect']])x.getContext('2d').drawImage(prepared[k],0,0);
   view.style.pointerEvents='';dirtyMask=false;history.reset();ui.dirty(false);paint();warnings();
   info.textContent=[tr('보호 영역 침범')+' '+r.hit+' px',tr('영역 밖')+' '+r.outside+' px',r.valid?'✓':'⚠ '+tr('마스크를 확인하세요.')].join(' · ');
   note('')
  }
  function warnings(){
   report.replaceChildren();
   const markers=Object.keys(c.anchors||{}).map(Number).sort((a,b)=>a-b);
   const audit=c.audit;
   const valid=audit&&audit.a===scope.a&&audit.b===scope.b;
   apply.disabled=dirtyMask||!valid||!!audit?.missing?.length||mixed;
   if(mixed)report.append(tag('small',tr('수정 항목을 분리해 다시 요청하세요.'),'rvWarning'));
   for(const [key,title] of [['anchors','기준 프레임'],['missing','확인할 프레임'],['hit','보호 영역 침범'],['outside','영역 밖'],['outsideTime','구간 밖'],['jump','위치·크기 변화']]){
    if(key!=='anchors'&&!valid)continue;
    const frames=key==='anchors'?markers:audit[key];
    const r=row(tag('small',tr(title)+' · '+frames.length+' f'));
    if(frames.length){
     const sel=tag('select');
     for(const f of frames)sel.add(new Option(time(f)+' · '+f+' f',f));
     r.append(sel,btn('구간으로 이동',async()=>{
      const f=+sel.value;
      if(f<scope.a||f>=scope.b){if(await ui.leave()){ui.back();$('rvScrub').value=f;$('rvScrub').oninput()}}
      else await load(f)
     }))
    }
    report.append(r)
   }
  }
  let last=null;
  function stroke(e){
   const rect=view.getBoundingClientRect(),x=(e.clientX-rect.left)*w/rect.width,y=(e.clientY-rect.top)*h/rect.height;
   const ctx=(['protect','unprotect'].includes(tool.value)?protect:edit).getContext('2d');
   ctx.strokeStyle=['erase','unprotect'].includes(tool.value)?'black':'white';ctx.lineWidth=+brush.value;ctx.lineCap='round';
   ctx.beginPath();ctx.moveTo(last?.x??x,last?.y??y);ctx.lineTo(x+.001,y+.001);ctx.stroke();last={x,y};paint()
  }
  view.onpointerdown=e=>{if(!images||e.button!==0)return;view.setPointerCapture(e.pointerId);mark();stroke(e)};
  view.onpointermove=e=>{if(last&&view.hasPointerCapture(e.pointerId))stroke(e)};
  view.onlostpointercapture=view.onpointerup=()=>{if(last)history.finish();last=null};
  view.onpointercancel=()=>{if(last)history.cancel();last=null};
  view.oncontextmenu=e=>e.preventDefault();
  zoomLevel.oninput=()=>view.style.width=(100*+zoomLevel.value)+'%';
  strip.onchange=()=>ui.run(()=>load(+strip.value));strip.oninput=()=>marker.textContent=time(+strip.value);
  base.onchange=diff.onchange=overlay.onchange=paint;
  interp.onchange=()=>{interp.checked=!interp.checked;mark();interp.checked=!interp.checked;history.finish();note(tr('기준 프레임 저장'))};
  async function save(remove){
   if(!data)return;
   const upload=async x=>{
    const file=await new Promise(resolve=>x.toBlob(resolve,'image/png'));
    return (await api('attach?kind=ref&suffix=png',file)).key
   };
   const r=await call('anchor',{frame:frameNo,remove,interpolate:interp.checked,...(remove?{}:{edit:await upload(edit),protect:await upload(protect)})});
   await commit(r);c=r.review.tasks.find(x=>x.id===t.id).candidates.find(x=>x.id===c.id);
   dirtyMask=false;history.reset();await load(frameNo)
  }
  const check=btn('구간 검사',async()=>{
   if(dirtyMask)return note(tr('기준 프레임 저장'),true);
   note(tr('구간 검사')+'…');const r=await call('inspect');await commit(r);c.audit=r.audit;
   warnings();note(tr('저장됨'))
  });
  const apply=btn('선택 영역 승인',async()=>{
   if(dirtyMask||apply.disabled)return;
   if(!await ask(tr('선택 영역 승인')+' · '+scope.a+'–'+scope.b+' f\n'+tr('보호 영역과 음원은 유지합니다.')))return;
   const r=await call('patch',{confirm:true,reason});await commit(r);ui.applied(r.result)
  },'primary');
  apply.disabled=true;apply.id='fnApply';apply.title=tr('구간 검사');
  const saveBtn=btn('기준 프레임 저장',()=>save(false));saveBtn.id='fnAnchor';
  body.append(row(tool,label('펜 굵기',brush),label('확대',zoomLevel),base),
   row(label('겹치기',overlay),label('실제 변경',diff),tag('small',['🟢 '+tr('수정 영역'),'🟠 '+tr('보호'),'🔴 '+tr('보호 영역 침범'),'🟣 '+tr('영역 밖')].join(' · '))),
   wrap,row(btn('‹',()=>load(frameNo-1)),strip,btn('›',()=>load(frameNo+1)),marker),info,
   row(...history.buttons,
    btn('초기화',()=>{mark();const ctx=edit.getContext('2d');ctx.fillStyle='black';ctx.fillRect(0,0,w,h);history.finish();paint()}),
    label('앞뒤 기준점 사이 보간',interp),saveBtn,btn('기준점 삭제',()=>save(true))),report);
  actions.append(btn('결과 비교',async()=>{if(await ui.leave())ui.back()}),check,apply);
  await load(frameNo)
 }
 return {navigation,folder,tools,media,mask,violation,pending,rejection}
})();
