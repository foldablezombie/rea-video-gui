'use strict';
// Named, local editor actions only. No script execution, arbitrary DOM clicks,
// filesystem operations, render jobs or external generation through this channel.
const AgentControl=(()=>{
 const ui=name=>$('agent'+name),panel=ui('Panel');
 let session=null,paused=false,generation=0,running=false,revision=0;
 let history=[],tape=[],log=[],last=null;
 const valid=(ok,reason)=>{if(!ok)throw Error(reason)};
 const number=v=>typeof v==='number'&&Number.isFinite(v);
 const unit=v=>number(v)&&v>=0&&v<=1;
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const blockedUI=()=>document.body.inert||$('save').dataset.saving||document.querySelector('dialog[open]:not(.deskDock):not(#agentPanel)');
 const key=()=>({project:D.name,source:P.source,fps,size:D.size});
 const delay=()=>new Promise(resolve=>setTimeout(resolve,30));
 const noReplay=['apply','save','copySelected'];
 const permitted=['seek','setRange','openSketch','setBase','selectTool','newLayer','selectLayer','include','setBrushSize','addStroke','setInstruction',...noReplay];
 const record=()=>({schema:'rea.control/1',...key(),commands:tape});
 function show(){
  const on=!!session,label=on?(paused?'일시정지':'제어 중'):'꺼짐';
  ui('Toggle').dataset.state=on?(paused?'paused':'active'):'off';
  ui('Toggle').title=tr('로컬 제어')+' · '+tr(label);
  ui('Toggle').setAttribute('aria-label',ui('Toggle').title);
  ui('Status').textContent=tr(label);
  ui('Enable').hidden=on;ui('Pause').hidden=ui('Disable').hidden=ui('Details').hidden=!on;
  ui('Pause').textContent=tr(paused?'계속':'일시정지');
  ui('Session').textContent=session?.session||'';
  ui('Replay').disabled=!!(paused||running||!tape.length);ui('Export').disabled=!tape.length;
  ui('Clear').disabled=running;
  ui('Log').replaceChildren(...log.slice(-16).map(x=>tag('li',x)));
  ui('Log').scrollTop=ui('Log').scrollHeight
 }
 function snapshot(){
  const draft=Sketch.agentState(),clip=off('video')?null:at('video',head);
  const base=draft?.base??(mode==='src'||!clip?'source':clip.clip||P.base);
  const offset=draft?.offset??(mode==='src'||!clip?0:clip.offset-clip.a);
  const s={app:'0.4.10',project:D.name,fps,size:D.size,frames:N,version,mode:draft?'sketch':mode,
   track:active,selected,editRevision:rev,paused,time:secs(head),frame:head,range:draft?.range||[secs(R.a),secs(R.b)],base,offset,
   shot:shotAt(head)?.id??null,units:D.units.filter(u=>crosses(u,draft?{a:frame(draft.range[0]),b:frame(draft.range[1])}:R)).map(u=>u.id),
   dirty:dirty||!!draft?.changed,playing:!!rate,modal:!!blockedUI(),activeSketch:draft?.id??null,
   draft,selectedEdits:Sketch.remix.selectionIds().length,recorded:tape.length};
  if(!equal(last,s)){
   last=s;history.push([++revision,s]);if(history.length>48)history.shift()
  }
  return s
 }
 // Return only the changed keys. Replace arrays atomically so deletions survive.
 function diff(old,s){
  const patch={};
  for(const [k,v] of Object.entries(s)){
   if(equal(old[k],v))continue;
   patch[k]=v&&old[k]&&typeof v==='object'&&!Array.isArray(v)?diff(old[k],v):v
  }
  return patch
 }
 function baseOptions(){
  const map={...D.bases};
  for(const x of assets())if(x.type==='clip')map[x.key]=x.name;
  if(Sketch.active())for(const opt of $('skBase').options)map[opt.value]=opt.textContent;
  return map
 }
 async function frameImage(c){
  const current=snapshot(),t=c.time??current.time;
  valid(number(t)&&t>=0&&t<secs(N),'invalid_time');
  const timeline=frame(t);
  const clip=mode==='src'||off('video')?null:at('video',timeline);
  const base=c.base??current.draft?.base??(clip?clip.clip||P.base:'source');
  valid(typeof base==='string'&&Object.hasOwn(baseOptions(),base),'unknown_base');
  // Explicit base keys address the media directly. Otherwise follow the
  // selected sketch or the timeline clip at the requested time.
  const n=timeline+(c.base!==undefined?0:current.draft?.offset??(clip?clip.offset-clip.a:0));
  valid(timeline<N&&n>=0,'invalid_frame');
  const crop=c.crop??[0,0,1,1],limit=c.width??640;
  valid(Array.isArray(crop)&&crop.length===4&&crop.every(unit),'invalid_crop');
  const [x,y,w,h]=crop;
  valid(w>0&&h>0&&x+w<=1.00000001&&y+h<=1.00000001,'invalid_crop');
  valid(Number.isInteger(limit)&&limit>=16&&limit<=960,'invalid_width');
  const img=new Image();img.src='sketch-frame?key='+encodeURIComponent(base)+'&n='+n;
  try{await img.decode()}catch{throw Error('frame_unavailable')}
  const out=tag('canvas'),sw=w*img.width,sh=h*img.height;
  const scale=Math.min(1,limit/sw,960/sh);
  out.width=Math.max(1,Math.round(sw*scale));out.height=Math.max(1,Math.round(sh*scale));
  out.getContext('2d').drawImage(img,x*img.width,y*img.height,sw,sh,0,0,out.width,out.height);
  return {base,frame:timeline,mediaFrame:n,time:secs(timeline),crop,width:out.width,height:out.height,
          jpeg:out.toDataURL('image/jpeg',.82).split(',')[1]}
 }
 function check(c){
  valid(c&&permitted.includes(c.op),'unknown_command');
  if(c.op==='setRange')valid(number(c.start)&&number(c.end)&&c.start>=0&&c.end<=Math.max(secs(N),D.duration)&&frame(c.start)<frame(c.end),'invalid_range');
  if(c.op==='seek')valid(number(c.time)&&c.time>=0&&c.time<secs(N)&&frame(c.time)<N,'invalid_time');
  if(c.op==='selectTool'||c.op==='newLayer')valid(['replace','protect','add','remove','ink','motion'].includes(c.tool),'invalid_tool');
  if(c.op==='setBrushSize')valid(Number.isInteger(c.width)&&c.width>=1&&c.width<=150,'invalid_width');
  if(c.op==='setInstruction')valid((c.replacement===undefined||typeof c.replacement==='string'&&c.replacement.length<=300)&&(c.meaning===undefined||['mask','pointer','shape'].includes(c.meaning))&&typeof c.text==='string'&&c.text.length<=2000&&(c.target===undefined||typeof c.target==='string'&&c.target.length<=150),'invalid_instruction');
  if(c.op==='include')valid(typeof c.value==='boolean','invalid_selection');
  if(c.op==='addStroke')valid(Array.isArray(c.points)&&c.points.length>0&&c.points.length<=4096&&c.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(unit)),'invalid_points')
 }
 async function execute(c,allowed){
  check(c);valid(!blockedUI(),'close_dialog_first');
  const draft=Sketch.agentState();
  switch(c.op){
   case 'setRange':{
    valid(!draft,'finish_sketch_first');
    const a=frame(c.start),b=frame(c.end);stop();setRange(a,b,'video');seek(head>=a&&head<b?head:Math.floor((a+b-1)/2));reveal(false);break
   }
   case 'seek':
    if(draft)return Sketch.agentEdit(c,allowed);
    seek(frame(c.time));reveal(false);break;
   case 'openSketch':
    valid(!draft,'sketch_already_open');
    if(c.id!==undefined)valid(typeof c.id==='string'&&P.sketches.some(s=>s.id===c.id),'unknown_sketch');
    await Sketch.open(c.id||'',head,null,false,'',!!c.id);valid(Sketch.agentState()?.ready,'frame_not_ready');break;
   case 'save':
    valid(!draft,'apply_first');valid(await $('save').onclick(),'save_failed');return {version};
   default:{
    if(['include','selectLayer'].includes(c.op)&&c.index!==undefined){
     valid(Number.isInteger(c.index)&&draft?.layers[c.index],'unknown_layer');
     c={...c,id:draft.layers[c.index].id}
    }
    return Sketch.agentEdit(c,allowed)
   }
  }
 }
 function remember(c){
  if(noReplay.includes(c.op))return;
  if(['include','selectLayer'].includes(c.op)&&c.index===undefined){
   const index=Sketch.agentState().layers.findIndex(l=>l.id===c.id);
   c={...c,index};delete c.id
  }
  tape.push(c)
 }
 async function run(q){
  const replay=q.op==='replay',r=q.recording;
  if(replay)valid(r?.schema==='rea.control/1'&&Object.entries(key()).every(([k,v])=>equal(r[k],v)),'wrong_project');
  const commands=replay?r.commands:q.commands;
  valid(Array.isArray(commands)&&commands.length&&commands.length<=128,'invalid_batch');
  valid(!paused&&!running&&session,'paused_or_busy');
  if(!replay)valid(tape.length+commands.filter(c=>!noReplay.includes(c?.op)).length<=128&&
    new Blob([JSON.stringify(tape),JSON.stringify(commands)]).size<460000,'export_and_clear_recording');
  const before=snapshot();
  valid(q.expect===undefined||q.expect===revision,'stale_revision');
  const results=[],start=generation,deadline=Date.now()+50000;
  const allowed=()=>start===generation&&!paused&&!!session&&Date.now()<deadline;
  running=true;show();
  try{
   let failure='';
   for(const [index,c] of commands.entries()){
    const op=typeof c?.op==='string'?c.op.slice(0,48):'?';
    if(failure){results.push({index,op,ok:false,skipped:true});continue}
    try{
     valid(allowed(),'paused_or_expired');
     valid(!replay||!noReplay.includes(op),'not_replayable');
     const value=await execute(c,allowed);
     if(!replay&&session)remember(c);
     results.push({index,op,ok:true,...value});log.push('✓ '+op);
     snapshot();await delay()
    }catch(e){
     failure=e.message||'failed';
     results.push({index,op,ok:false,error:failure});log.push('× '+op+' · '+failure)
    }
   }
   const after=snapshot();
   return {ok:!failure,results,revision,changes:diff(before,after)}
  }finally{running=false;log=log.slice(-64);show()}
 }
 async function handle(q){
  const s=snapshot();
  if(q.op==='state')return {ok:true,revision,state:s};
  if(q.op==='changes'){
   const baseline=history.find(([n])=>n===q.since);
   valid(baseline,'revision_unavailable');
   return {ok:true,revision,changes:diff(baseline[1],s)}
  }
  if(q.op==='targets')return {ok:true,bases:baseOptions(),sketches:P.sketches.map(x=>({id:x.id,frame:x.at})),
   ids:all('[id]').filter(el=>el.id&&el.getClientRects().length&&(el.matches('button,select,input,textarea,canvas,.rail,.block,.rmRow,[data-shot]')||el.id==='stage')).map(el=>el.id)};
  if(q.op==='frame')return {ok:true,...await frameImage(q)};
  if(q.op==='recording')return {ok:true,...record()};
  return run(q)
 }
 function reset(){
  generation++;session=null;paused=false;revision=0;last=null;history=[];tape=[];log=[];show()
 }
 async function disconnect(){
  if(!session)return;
  const {channel}=session;reset();
  try{await api('control-disable',{channel})}catch(e){error(e)}
 }
 async function loop(owner){
  const {channel}=owner;
  try{
   while(session===owner){
    const job=await api('control-wait',{channel});
    if(session!==owner)return;
    if(job.closed){reset();return}
    if(!job.id)continue;
    let answer;
    try{answer=await handle(job.request)}
    catch(e){answer={ok:false,error:e.message,revision}}
    if(session===owner)await api('control-answer',{channel,id:job.id,answer})
   }
  }catch(e){if(session===owner){await disconnect();error(e)}}
 }
 function pause(){
  if(!session||paused)return;
  generation++;paused=true;show()
 }
 function mount(){
  if(!P)return;
  ui('Toggle').disabled=false;show();
  ui('Toggle').onclick=()=>{if(running)pause();show();panel.showModal()};
  ui('Close').onclick=()=>panel.close();
  ui('Enable').onclick=async()=>{
   if(session||running)return;
   ui('Enable').disabled=true;
   try{
    const owner=await api('control-enable',{});session=owner;show();loop(owner)
   }catch(e){ui('Status').textContent=e.message}
   finally{ui('Enable').disabled=false}
  };
  ui('Disable').onclick=disconnect;
  ui('Pause').onclick=()=>{if(paused){paused=false;generation++;show();panel.close()}else pause()};
  ui('Copy').onclick=()=>copy(session.session);
  ui('Export').onclick=()=>copy(JSON.stringify(record(),null,2));
  ui('Clear').onclick=()=>{tape=[];log=[];show()};
  ui('Replay').onclick=async()=>{
   panel.close();
   try{const answer=await run({op:'replay',recording:record()});if(!answer.ok)notify(answer.results.find(r=>r.error)?.error)}
   catch(e){error(e)}
  };
  for(const event of ['pointerdown','keydown','wheel','input','drop','touchstart']){
   document.addEventListener(event,e=>{
    if((!e.isTrusted&&event!=='pointerdown')||panel.contains(e.target)||ui('Toggle').contains(e.target))return;
    pause()
   },true)
  }
  window.addEventListener('pagehide',()=>{
   if(!session)return;
   const body=JSON.stringify({channel:session.channel});reset();
   fetch('control-disable',{method:'POST',headers:{'X-REA':'local'},body,keepalive:true}).catch(()=>{})
  });
 }
 return {mount,pause}
})();
