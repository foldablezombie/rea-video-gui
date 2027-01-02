'use strict';
const Sketch=(()=>{
 const el=k=>$('sk'+k),canvas=el('Canvas'),ctx=canvas.getContext('2d');
 const kinds={
  replace:['교체','#e5b05e'],ink:['스케치','#ffc590'],add:['추가','#45ea8a'],remove:['삭제','#ff5b63'],protect:['보호','#94aaa6'],
  motion:['동작','#51a2ff'],path:['경로','#4399ff'],pose:['포즈','#efac76'],gaze:['시선','#58eaff'],
  contact:['접촉','#ff9541'],camera:['카메라 구도','#bf82ff'],light:['조명','#ffffff'],color:['색감','#ed81dc'],
  fx:['효과','#ffde39'],sound:['효과음','#74e1bb'],background:['배경','#9fb8d8'],expression:['표정','#f5a3b8'],transition:['전환','#bcabff']
 };
 const tools={
  hand:['✥','화면 이동'],lasso:['◌','자유 선택'],polygon:['⬡','다각형 선택'],pen:['✎','펜'],erase:['◇','지우개'],move:['✥','이동'],arrow:['↗','화살표'],line:['╱','선'],box:['□','사각형'],ellipse:['○','원'],
  text:['T','텍스트'],stamp:['▧','이미지 선택'],fill:['◩','영역 선택'],brush:['◉','모션 브러시'],path:['⤳','경로'],
  rig:['⚝','포즈'],start:['⊞','카메라 시작'],end:['⊟','카메라 종료']
 };
 const hints={move:'대상이나 관절을 끌어 이동하세요.',fill:'비슷한 색으로 이어진 영역을 선택합니다.',rig:'드래그로 포즈를 놓고 이동 도구로 관절을 조절하세요.',stamp:'이미지를 고르고 화면에서 드래그하세요.'};

 function layer(kind='ink',s=draft){
  const l={id:uid(),kind,name:'',opacity:1,visible:true,locked:false,commands:[]};
  if(s&&!s.rangeLocked&&kind!=='protect'){
   if(Prefs.get('scope')==='frame')Object.assign(l,{a:s.at,b:s.at+1});
   if(Prefs.get('scope')==='shot'){
    const shot=shotAt(s.at);Object.assign(l,{a:Math.max(s.a,shot.a),b:Math.min(s.b,shot.b)})
   }
  }
  return l
 }
 const backing=()=>{const b=tag('canvas');b.width=canvas.width;b.height=canvas.height;return b};
 const message=t=>el('Hint').textContent=t||'';
 const img=src=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error(tr('파일이나 입력값을 확인하세요.')));im.src=src});
 const frames=new Map(),images=new Map(),external=Object.create(null);
 function frameImg(n){
  const {key,offset}=draft.reference,frame=n+offset,cache=key+':'+frame;
  if(pinned&&pinned.key===key&&pinned.frame===frame)return getRef(pinned.png);
  if(!frames.has(cache)){
   if(frames.size>=8)frames.delete(frames.keys().next().value);
   frames.set(cache,img('sketch-frame?key='+encodeURIComponent(key)+'&n='+frame).catch(e=>{frames.delete(cache);throw e}))
  }
  return frames.get(cache)
 }
 async function getRef(key){
  if(!images.has(key))images.set(key,await img(url(key)));
  return images.get(key)
 }
 let draft,index,tool='pen',before=[],after=[],pointerState,guide,neighbors=[],revision=0,busy=false,baseline='';
 const current=()=>draft.layers[index];
 const snap=()=>JSON.stringify(draft);
 const persisted=()=>!!draft&&P.sketches.some(s=>s.id===draft.id);
 const hasDraft=()=>!!draft&&(art.pending()||editorHasDraft(draft,baseline,persisted()));
 // Leave the live canvas and its history mounted for non-destructive navigation.
 function pauseView(){
  if(!draft)return;
  remix.pauseView();
  if(hasDraft())schedule()
 }
 const art=artboard({canvas,el,draw,point,current,mark,message});
 const remix=remakeWorkspace({el,canvas,kinds,tools,retime,wipe:art.wipe,current,referenceOffset,guide:()=>guide,paintPreview:(g,l)=>{
  paintLayer(l,scratch);g.globalAlpha=l.opacity;g.drawImage(scratch,0,0);g.globalAlpha=1
 },mark,schedule,syncLayer,choose,apply,open,switchSketch,close,loadFrame,frameImg,add,drop,clearStroke,
  state:()=>draft,textDraft,tool:()=>tool,index:()=>index,gate,empty,beginFields,restoreFields,select:i=>{
   const next=draft.layers[i];
   const switching=next!==current();
   if(switching&&empty(current()))prune(next);
   index=draft.layers.indexOf(next);
   if(switching&&!neutral&&tool!=='move'&&tool!=='hand'){
    choose(layerTool(next));
    const last=next.commands.findLast(c=>c.tool===tool&&c.width>0);
    if(last){el('Width').value=last.width;el('Px').textContent=el('Width').value;remix.brushSize()}
   }
   else if(neutral)choose('move');else syncLayer()
  },ready:()=>!!guide&&!busy&&!pointerState,
  changed:hasDraft,refresh:()=>{timing();syncLayer();schedule()},redraw:draw,message});
 let pinned,backupTimer,queue=Promise.resolve(),pendingState=false;
 // Drain writes made against the old version. During a commit keep changes
 // in memory and snapshot the current editor only after the server responds.
 async function saveVersion(commit){
  const button=$('save');
  if(button.dataset.saving||button.dataset.transfer)throw Error(tr('처리 중'));
  button.dataset.saving='1';clearTimeout(backupTimer);
  try{
   gate();remix.counts();
   await queue;
   return await commit()
  }finally{
   delete button.dataset.saving;
   gate();remix.counts();
   if(hasDraft()||pendingState)await backup(true)
  }
 }
 function backup(strict=false){
  if($('save').dataset.saving)return;
  clearTimeout(backupTimer);
  if(!draft&&!pendingState&&!strict)return;
  if(pointerState){schedule();if(strict)throw Error(tr('스케치'));return}
  const value={state:clone(P),draft:editorHasDraft(draft,baseline,persisted())?clone(draft):null,slot:el('Slot').value,version};
  if(!value.draft&&!pendingState&&(!dirty||!strict&&timedState===null))value.clear=true;
  if(value.draft){
   value.draft.reference.frame=value.draft.at+value.draft.reference.offset;
   value.choices=remix.choices();
   value.editor={layer:current().id,brush:tool}
  }
  const revisionAtSave=revision;
  const operation=queue.then(()=>api('sketch-draft',value)).then(()=>{
   if(draft&&revisionAtSave===revision)el('Saved').textContent=value.draft?tr('임시 저장'):''
  });
  queue=operation.catch(e=>{if(draft)message(e.message);else error(e)});
  return strict?operation:queue
 }
 // The same validation drives the buttons, keyboard save and request preparation.
 function canRemoveLast(){
  return persisted()&&draft.layers.every(empty)
 }
 function textDraft(){
  if(!draft||persisted()||art.pending()||draft.layers.length!==1)return '';
  const l=current();
  return !l.commands.length&&!l.ref&&!l.replacement&&!l.name&&!l.locked&&!draft.titles?.[l.id]?l.instruction?.trim()||'':''
 }
 async function finishText(id,text){
  if(id&&draft?.id===id&&textDraft()===text&&text){
   close();el('Instruction').value='';if(!$('save').dataset.saving)await discardRecovery()
  }
 }
 function working(value){
  busy=value;el('Layout').inert=value;gate();remix.counts()
 }
 function gate(){
  const save=$('save'),hint=$('rmGate');
  const active=!!draft;
  const visible=l=>l.visible&&l.opacity>0&&l.commands.some(c=>c.tool!=='erase'&&c.alpha!==0);
  const removal=active&&canRemoveLast();
  const drawable=active&&draft.layers.some(visible);
  const reason=busy?tr('처리 중'):active&&!removal&&!drawable&&!art.pending()?(textDraft()?tr('글로 요청'):tr('저장하려면 영상에 표시를 그려 주세요.')):'';
  const blocked=active&&(!guide||!!reason);
  // An unused tool should not prevent a save of unrelated project edits.
  const blockSave=busy||!!save.dataset.transfer||blocked&&(!dirty||!guide);
  el('Apply').disabled=!active||blocked||!!save.dataset.saving||!!save.dataset.transfer;
  el('Apply').textContent=tr(removal?'삭제 적용':'적용 후 계속 편집');
  el('Copy').disabled=!active||!drawable||draft.at>=N-1||!guide;
  el('Drop').disabled=!active||current().locked||draft.layers.length===1&&empty(current());
  save.disabled=!P||!!save.dataset.saving||blockSave;
  hint.textContent=removal?tr('마지막 수정을 삭제하고 적용할까요?'):reason;
  hint.hidden=!hint.textContent;
  for(const b of [save,el('Apply')]){
   const why=b.disabled?(save.dataset.transfer||save.dataset.saving?tr('처리 중'):reason||(!guide&&active?tr('처리 중'):'')):'';
   if(why&&hint.textContent===why)b.setAttribute('aria-describedby','rmGate');else b.removeAttribute('aria-describedby');
   if(b!==save)b.title=why||b.textContent
  }
  Workspace.notices();return reason
 }
 function beginFields(){
  return {snap:snap(),index,before:before.slice(),after:after.slice(),items:new Map([...itemHistory].map(([id,h])=>[id,{...h}])),tool}
 }
 function restoreFields(saved){
  if(!draft)return;
  if(saved.snap===snap()&&saved.index===index)return;
  draft=JSON.parse(saved.snap);index=saved.index;before=saved.before;after=saved.after;
  itemHistory.clear();for(const [k,v] of saved.items)itemHistory.set(k,v);
  for(const k of ['Name','Instruction','Replacement'])delete el(k).dataset.changed;
  clearStroke();sync();choose(saved.tool);schedule();message('')
 }
 let publishPending=false;
 function schedule(){
  clearTimeout(backupTimer);
  if(!draft&&!pendingState)return;
  // mark() captures the pre-edit snapshot. Publish after the input handler
  // has actually changed the layer, including its first and last character.
  if(!publishPending){
   publishPending=true;
   queueMicrotask(()=>{publishPending=false;if(draft){syncStatus();itemButtons()}})
  }
  el('Saved').textContent='…';if(!$('save').dataset.saving)backupTimer=setTimeout(backup,400)
 }
 let timedState=null;
 async function autosave(){
  if(!P)return;
  if($('save').dataset.saving||!draft&&timedState===last)return queue;
  const marker=last;
  await backup(true);timedState=marker
 }
 async function discardRecovery(){
  clearTimeout(backupTimer);await queue;
  await api('sketch-draft',{clear:true,version});pendingState=false;timedState=null
 }
 async function recover(){
  const saved=await api('sketch-draft');
  if(!saved.state||saved.version!==version||saved.source!==D.initial.source)return;
  if(!await ask(tr(saved.draft?'임시 스케치를 복구할까요?':'임시 편집본을 복구할까요?'))){
   await api('sketch-draft',{clear:true,version});return
  }
  if(JSON.stringify(saved.state)!==snapshot()){
   loadState(saved.state);pendingState=true
  }
  if(saved.draft)await open('',saved.draft.at,saved)
 }
 function history(){
  for(const [k,steps] of [['Undo',before],['Redo',after]]){
   const label=[tr('스케치'),tr(k==='Undo'?'실행 취소':'다시 실행'),steps.at(-1)?.[2]].filter(Boolean).join(' · ');
   el(k).disabled=!steps.length;el(k).title=label;el(k).setAttribute('aria-label',label)
  }
  const h=el('History');
  h.replaceChildren(...[...before.map(r=>r[2]),tr('현재'),...after.slice().reverse().map(r=>r[2])]
   .map((name,i)=>new Option((i+1)+' · '+name,i)));
  h.selectedIndex=before.length
 }
 let picked=null,noticeTimer,barrier=0;
 function clearStroke(){picked=null}
 function notice(name){
  const toast=$('rmUndoNotice');
  toast.querySelector('span').textContent=tr(name);toast.hidden=false;
  clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>toast.hidden=true,6500)
 }
 $('rmRestore').onclick=()=>{if(!busy&&!pointerState&&draft)undo(true)};
 // Local history projects document snapshots onto one layer. A local restore
 // itself remains one regular, reversible document operation.
 const itemHistory=new Map();
 function projection(s,id){
  const layer=s.layers.find(l=>l.id===id);
  return layer&&JSON.stringify({layer,pin:s.pins?.[id],title:s.titles?.[id]})
 }
 // Project only the selected layer. Cache history lookups per snapshot so
 // typing into one field does not parse the entire document on each key.
 const projected=new WeakMap();
 function* itemVersions(id){
  for(let n=before.length-1;n>=0;n--){
   const entry=before[n];
   if(!projected.has(entry))projected.set(entry,new Map());
   const cache=projected.get(entry);
   if(!cache.has(id)){
    const s=JSON.parse(entry[0]);
    cache.set(id,s.id===draft.id?projection(s,id):undefined)
   }
   const value=cache.get(id);
   if(!value)break;
   yield value
  }
 }
 function itemButtons(){
  if(!draft)return;
  const l=current(),id=l.id,h=itemHistory.get(id);
  const blocked=$('rmProps').hidden||l.locked||art.pending()||remix.previewing();
  let canUndo=!!h?.versions[h.pos+1];
  if(!h&&!blocked&&before.length){
   const now=projection(draft,id);
   for(const value of itemVersions(id))if(value!==now){canUndo=true;break}
  }
  $('rmUndoItem').disabled=blocked||!canUndo;
  $('rmRedoItem').disabled=blocked||!h?.pos
 }
 function itemStep(direction){
  if(!draft||busy||pointerState||art.pending()||remix.previewing()||current().locked||$('rmProps').hidden)return;
  const id=current().id,now=projection(draft,id);
  if(!itemHistory.has(id)){
   const versions=[now];
   for(const value of itemVersions(id))if(value!==versions.at(-1))versions.push(value)
   itemHistory.set(id,{versions,pos:0})
  }
  const h=itemHistory.get(id),next=h.pos+direction;
  if(!h.versions[next])return itemButtons();
  const {layer,pin,title}=JSON.parse(h.versions[next]);
  if(layer.a!=null&&(layer.a<draft.a||layer.b>draft.b))return message(tr('구간 충돌'));
  mark(direction>0?'수정별 실행 취소':'수정별 다시 실행',true);
  h.pos=next;clearStroke();draft.layers[index]=layer;
  forget(layer);
  if(pin)(draft.pins??={})[id]=pin;
  if(title)(draft.titles??={})[id]=title;
  syncLayer();schedule()
 }
 $('rmUndoItem').onclick=()=>itemStep(1);
 $('rmRedoItem').onclick=()=>itemStep(-1);
 function mark(name=tools[tool]?.[1]||'스케치',local=false){
  if(!local)itemHistory.clear();
  if(el('Hint').textContent.startsWith(tr('복사했습니다.')))message('');
  $('rmUndoNotice').hidden=true;
  lastGroup='';redo=[];before.push([snap(),index,tr(name),tool,el('Slot').value,++commandOrder]);if(before.length>48)before.shift();after=[];schedule();history()
 }
 function undo(back,count=1){
  if(busy||pointerState)return;
  itemHistory.clear();art.cancel();clearStroke();$('rmUndoNotice').hidden=true;
  const source=back?before:after;
  if(!source.length)return;
  let brush=tool;
  while(count-->0&&source.length){
   const [s,i,label,t,slot,order]=source.pop();
   (back?after:before).push([snap(),index,label,brush,el('Slot').value,order]);
   draft=JSON.parse(s);index=i;brush=t||brush;el('Slot').value=slot||'guide'
  }
  sync();if(tool!==brush)choose(brush);schedule();loadFrame()
 }
 el('History').onchange=()=>{const n=before.length-el('History').selectedIndex;undo(n>0,Math.abs(n))};
 el('Undo').onclick=()=>undo(true);el('Redo').onclick=()=>undo(false);
 function point(e){
  const bounds=canvas.getBoundingClientRect();
  return [Math.round(clamp((e.clientX-bounds.left)/bounds.width,0,1)*canvas.width),
          Math.round(clamp((e.clientY-bounds.top)/bounds.height,0,1)*canvas.height)]
 }
 function stroke(g,c){
  const ps=c.points,[x,y]=ps[0],[u,v]=ps.at(-1),w=u-x,h=v-y,t=c.tool;
  if(t==='region')return art.region(g,c);
  g.save();g.globalAlpha=c.alpha??1;g.lineWidth=c.width;g.strokeStyle=g.fillStyle=c.color;g.lineJoin=g.lineCap='round';
  if(t==='erase')g.globalCompositeOperation='destination-out';
  if(t==='brush')g.globalAlpha*=.52;
  if(t==='text'){
   g.font='bold '+Math.max(16,c.width*3)+'px sans-serif';g.fillText(c.text,x,y)
  }else if(t==='fill'||t==='stamp'){
   const im=images.get(c.asset);
   if(im){
    if(t==='fill')g.drawImage(im,x,y,canvas.width,canvas.height);
    else{
     const a=Math.abs(w)>4?Math.abs(w):canvas.width*.25;
     g.drawImage(im,Math.min(x,u),Math.min(y,v),a,Math.abs(h)>4?Math.abs(h):a*im.naturalHeight/im.naturalWidth)
    }
   }
  }else if(t==='rig'){
   for(const [a,b] of [[0,1],[1,2],[2,3],[1,4],[4,5],[1,6],[6,7],[7,8],[6,9],[9,10]]){
    g.beginPath();g.moveTo(...ps[a]);g.lineTo(...ps[b]);g.stroke()
   }
   for(const p of ps){g.beginPath();g.arc(...p,c.width*.75+4,0,Math.PI*2);g.fill();g.save();g.strokeStyle='#352f33';g.lineWidth=2;g.stroke();g.restore()}
  }else if(['box','start','end'].includes(t)){
   if(t==='end')g.setLineDash([16,8]);
   g.strokeRect(x,y,w,h);
   if(t!=='box'){g.font='bold 21px sans-serif';g.fillText(t.toUpperCase(),x+6,y+25)}
  }else if(t==='ellipse'){
   g.beginPath();g.ellipse(x+w/2,y+h/2,Math.abs(w/2),Math.abs(h/2),0,0,2*Math.PI);g.stroke()
  }else{
   g.beginPath();g.moveTo(x,y);for(const p of ps.slice(1))g.lineTo(...p);g.stroke();
   if(ps.length===1){g.beginPath();g.arc(x,y,c.width/2,0,2*Math.PI);g.fill()}
   if(t==='arrow'||t==='path'){
    const p=ps.slice().reverse().find(([a,b])=>Math.hypot(u-a,v-b)>8)||ps[0];
    const r=Math.atan2(v-p[1],u-p[0]),len=Math.max(c.width*3,18);
    g.beginPath();for(const d of [-.55,.55]){g.moveTo(u,v);g.lineTo(u-len*Math.cos(r+d),v-len*Math.sin(r+d))}g.stroke()
   }
  }
  g.restore()
 }
 function paintLayer(l,b){
  const g=b.getContext('2d');g.clearRect(0,0,b.width,b.height);
  for(const c of l.commands)stroke(g,c)
 }
 let scratch;
 function draw(){
  if(!draft||remix.previewing())return;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(guide){ctx.globalAlpha=el('Opacity').value/100;ctx.drawImage(guide,0,0,canvas.width,canvas.height)}
  ctx.globalAlpha=Prefs.get('onion')/100;for(const im of neighbors)ctx.drawImage(im,0,0,canvas.width,canvas.height);
  for(const l of draft.layers){
   if(!l.visible||!l.opacity)continue;
   paintLayer(l,scratch);art.paint(l,scratch.getContext('2d'));ctx.globalAlpha=l.opacity*(remix.dim()&&l!==current()&&current().visible&&current().commands.length ? .32:1);ctx.drawImage(scratch,0,0)
  }
  ctx.globalAlpha=1;art.overlay(guide,draft.layers);
  remix.paintMask(ctx);
  const showHandles=picked&&current().commands.includes(picked)&&tool==='move'&&current().visible;
  $('stage').classList.toggle('resizeShape',!!showHandles&&resizable(picked));
  if(showHandles){
   const pts=picked.points,x=pts.map(p=>p[0]+(picked.dx||0)),y=pts.map(p=>p[1]+(picked.dy||0)),pad=4+picked.width/2;
   ctx.save();ctx.strokeStyle='#61ffe0';ctx.shadowColor='#000';ctx.shadowBlur=4;ctx.lineWidth=3;ctx.setLineDash([8,4]);
   ctx.strokeRect(Math.min(...x)-pad,Math.min(...y)-pad,Math.max(...x)-Math.min(...x)+pad*2,Math.max(...y)-Math.min(...y)+pad*2);
   ctx.setLineDash([]);ctx.fillStyle='#1e1d2d';
   if(resizable(picked))for(const [a,b] of pts){
    ctx.beginPath();ctx.arc(a,b,handleSize(),0,Math.PI*2);ctx.fill();ctx.stroke()
   }
   ctx.restore()
  }
  remix.overlay();el('Undo').disabled=!before.length;el('Redo').disabled=!after.length
 }
 async function loadFrame(){
  art.stop();const id=++revision,f=draft.at;
  guide=null;neighbors=[];draw();gate();
  try{
   const src=await frameImg(f);if(id!==revision)return;
   guide=src;draw();remix.compare();remix.cards();remix.counts();
   if(el('Onion').checked){
    const n=step(),list=[f-n,f+n].filter(x=>x>=0&&x<N).map(frameImg);
    for(const side of [-1,1]){
     const s=P.sketches.filter(s=>(s.reference?.key||'source')===draft.reference.key&&(s.at-f)*side>0).sort((x,y)=>Math.abs(x.at-f)-Math.abs(y.at-f))[0];
     if(s)list.push(getRef(s.sketch))
    }
    const all=await Promise.all(list);if(id===revision){neighbors=all;draw()}
   }
  }catch(e){if(id===revision)message(e.message)}
 }
 // D arms a pen without creating a document or changing the playhead.
 let armed='replace',neutral=false;
 function idleBrush(kind='replace'){
  if(draft)return;
  armed=kind;
  const width=Prefs.get('width'),prefs=Prefs.get('remember')&&Prefs.get('brushes')[kind]||{};
  el('Width').value=prefs.width||(kind==='replace'&&width===7?26:width);
  el('Color').value=prefs.color||defaultColor({kind});
  el('Flow').value=prefs.flow||Prefs.get('flow');
  el('FlowValue').textContent=el('Flow').value+'%';el('Px').textContent=el('Width').value;
  for(const k of ['Nib','Brush','Color','Width','Px'])el(k).hidden=false;
  $('rmTool').replaceChildren(...['pen','line','ellipse','box','arrow','text'].map(k=>new Option(tr(tools[k][1]),k)));
  for(const b of all('#rmQuick button'))b.classList.toggle('on',b.dataset.kind===kind);
  for(const b of all('#rmDrawing button,#rmGestures button,#skTools button')){
   b.classList.toggle('on',kind==='replace'?b.id==='rm-mask':b.dataset.tool==='pen')
  }
 }
 function pen(){
  if(busy||pointerState)return;
  if(draft)return remix.commands.brush('pen');
  stop();idleBrush('ink');
  $('stage').classList.remove('neutral');$('stage').focus({preventScroll:true})
 }
 function release(){
  if(busy||pointerState)return;
  clearStroke();armed='';neutral=true;remix.manual();el('Paper').classList.remove('hand');
  for(const b of all('#skTools button,#rmDrawing button,#rmGestures button'))b.classList.remove('on');
  $('stage').classList.add('neutral');canvas.style.cursor='default';
  if(draft){art.cancel();draw()}
 }
 function layerTool(l){
  const last=l.commands.at(-1)?.tool;
  if(l.kind==='motion')return ['arrow','brush','path'].includes(last)?last:'arrow';
  if(l.kind==='path')return 'path';
  if(l.kind==='pose')return 'rig';
  if(l.kind==='camera')return last==='end'?'end':'start';
  return last&&last!=='erase'&&Object.hasOwn(tools,last)?last:'pen'
 }
 function choose(t){
  clearStroke();neutral=false;$('stage').classList.remove('neutral');
  art.cancel();tool=t;
  el('Paper').classList.toggle('hand',tool==='hand');
  el('Transform').hidden=!['lasso','polygon'].includes(t);
  el('Text').hidden=t!=='text';
  if(t==='polygon')message(tr('선택 완료')+' · Enter');

  if(t==='brush'&&+el('Width').value<20)el('Width').value=45;
  if(t==='erase'&&+el('Width').value<16)el('Width').value=32;
  if(t==='pen'&&+el('Width').value>20&&!remix.quick())el('Width').value=7;
  if(Prefs.get('remember')||Prefs.get('width')!==7||Prefs.get('flow')!==100)brushDefaults();
  if(t!=='polygon')message(tr(hints[t]||''));
  canvas.style.cursor=t==='move'?'move':'crosshair';
  if(t==='stamp'&&el('Asset').value)getRef(el('Asset').value).catch(e=>message(e.message));
  for(const b of all('#skTools button,#rmDrawing button'))b.classList.toggle('on',b.dataset.tool===t);
  el('Image').hidden=t!=='stamp';el('Motion').hidden=!['arrow','brush','path','start','end','rig'].includes(t);
  syncLayer()
 }
 for(const [t,[glyph,name]] of Object.entries(tools)){
  const keys={hand:'H',pen:'B',erase:'E',move:'V',lasso:'L',polygon:'P',text:'T',brush:'M',path:'R',arrow:'A'};
  const basic=['move','pen','erase','hand'];
  const label=tr(t==='move'?'선택':name),b=button('',()=>remix.commands.brush(t));
  b.title=label+(keys[t]?' · '+keys[t]:'');b.setAttribute('aria-label',label);
  if(keys[t])b.dataset.drawkey='Key'+keys[t];
  const glyphs={pen:'✎',move:'↖',erase:'◩',hand:'✥',box:'□',ellipse:'○',arrow:'↗',text:'T'};
  b.append(tag('b',glyphs[t]||glyph),tag('span',label));b.dataset.tool=t;b.id='tool-'+t;
  if(basic.includes(t))$('rmDrawing').append(b);else el('Tools').append(b)
 }
 for(const t of ['move','pen','erase','hand']){
  $('rmDrawing').append($('tool-'+t))
 }
 for(const [k,[name]] of Object.entries(kinds))el('Kind').add(new Option(tr(k==='ink'?'메모':name),k));
 function add(k){
  if(draft.layers.length>=48)return;
  mark('수정 추가');clearStroke();
  if(empty(current())){forget(current());draft.layers[index]=layer(k)}
  else index=draft.layers.push(layer(k))-1;
  syncLayer()
 }
 const brushName=()=>draft?(remix.quick()||tool):armed||'pen';
 const remembered=()=>Prefs.get('remember')&&Prefs.get('brushes')[brushName()]||{};
 function brushDefaults(){
  const b=remembered();
  if(b.width||Prefs.get('width')!==7||Prefs.get('remember')){
   const fallback=({brush:45,erase:32,replace:26,add:26,remove:26,protect:26,motion:6})[brushName()]||7;
   el('Width').value=b.width||(Prefs.get('width')===7?fallback:Prefs.get('width'))
  }
  el('Flow').value=b.flow||Prefs.get('flow');el('FlowValue').textContent=el('Flow').value+'%'
 }
 function defaultColor(l){
  return (Prefs.get('remember')&&remembered().color)||l.color||(l.kind==='ink'||Prefs.get('color')!=='#ffc590'?Prefs.get('color'):kinds[l.kind][1])
 }
 function preferences(prev){
  remix.preferences(prev);
  if(!draft){idleBrush(armed||'replace');return}
  if(['width','flow','color','remember','brushes'].some(k=>JSON.stringify(Prefs.get(k))!==JSON.stringify(prev[k]))){
   el('Width').value=Prefs.get('width');brushDefaults();el('Color').value=defaultColor(current());el('Px').textContent=el('Width').value
  }
  draw();remix.live();windowDraw()
 }
 function syncLayer(){
  art.cancel();
  const l=current();el('Group').value=l.group||'';el('Instruction').value=l.instruction||'';
  const names=[...new Set(draft.layers.map(x=>x.group).filter(Boolean))];
  el('Groups').replaceChildren(...names.map(k=>new Option(k,k)));
  el('MeaningField').hidden=!['add','remove','replace'].includes(l.kind);
  el('Meaning').value=l.meaning||'mask';
  const replacing=l.kind==='replace';
  el('Replacement').hidden=!replacing;
  el('Replacement').value=replacing?l.replacement||'':'';
  el('Name').placeholder=tr(replacing?'교체 전':'대상');
  el('Name').setAttribute('aria-label',el('Name').placeholder);
  el('Kind').value=l.kind;el('Name').value=l.name;el('Color').value=defaultColor(l);
  el('Alpha').value=l.opacity*100;el('Px').textContent=el('Width').value;

  for(const k of ['Name','Replacement','Alpha','Kind','Drop','Color','Group','Instruction','Meaning'])el(k).disabled=l.locked;
  remix.sync();itemButtons();draw()
 }
 function reorder(d){mark('순서 변경');const l=current();draft.layers.splice(index,1);index+=d;draft.layers.splice(index,0,l);syncLayer()}
 el('Up').onclick=()=>reorder(-1);el('Down').onclick=()=>reorder(1);

 function empty(l){
  return !l.commands.length&&!l.name?.trim()&&!l.instruction?.trim()&&!l.replacement?.trim()&&!l.group&&!l.ref&&!l.locked&&l.visible&&l.opacity===1&&!draft.titles?.[l.id]
 }
 function forget(l){
  if(draft.pins)delete draft.pins[l.id];
  if(draft.titles)delete draft.titles[l.id]
 }
 function prune(keep){
  draft.layers=draft.layers.filter(l=>{
   if(l===keep||!empty(l))return true;
   forget(l);return false
  });
  if(!draft.layers.length)draft.layers.push(layer());
  index=Math.max(0,draft.layers.indexOf(keep))
 }
 function drop(i=index,strokeOnly=false){
  if(!draft||busy||pointerState||art.pending()||remix.previewing())return;
  const l=draft.layers[i];if(!l||l.locked)return;
  const strokeIndex=strokeOnly&&picked?l.commands.indexOf(picked):-1;
  if(strokeOnly&&strokeIndex<0){clearStroke();draw();return}
  if(strokeIndex<0&&empty(l)&&draft.layers.length===1)return message(tr('선택한 수정 없음'));
  const action=strokeIndex<0?'수정 삭제':'획 삭제';
  mark(action);
  if(strokeIndex>=0){
   l.commands.splice(strokeIndex,1);
   if(!l.commands.some(c=>c.tool!=='erase'))l.commands=[];
   if(!l.commands.length&&draft.pins)delete draft.pins[l.id]
  }
  if(strokeIndex<0){
   const active=current();forget(l);draft.layers.splice(i,1);
   if(!draft.layers.length)draft.layers.push(layer());
   index=active===l?Math.min(i,draft.layers.length-1):draft.layers.indexOf(active)
  }
  clearStroke();syncLayer();schedule();notice(action);el('Layout').focus({preventScroll:true})
 }
 el('Drop').onclick=()=>drop();
 el('Color').oninput=e=>{if(draft)current().color=e.target.value;Prefs.remember(brushName(),{color:e.target.value});schedule()};
 el('Alpha').oninput=e=>{current().opacity=e.target.value/100;remix.counts();draw();remix.cards()};
 el('Replacement').oninput=e=>{current().replacement=e.target.value;remix.rename()};
 el('Name').oninput=e=>{current().name=e.target.value;remix.rename()};
 el('Width').oninput=e=>{el('Px').textContent=e.target.value;Prefs.remember(brushName(),{width:+e.target.value});if(draft)remix.brushSize()};
 el('Note').oninput=e=>draft.note=e.target.value;
 el('Duplicate').onclick=()=>{
  if(draft.layers.length>=48)return;
  clearStroke();mark('레이어 복제');const l=clone(current());l.id=uid();l.locked=false;
  (draft.titles??={})[l.id]=((draft.titles[current().id]||l.name||tr(kinds[l.kind][0]))+' · 2').slice(0,80);draft.layers.splice(++index,0,l);syncLayer()
 };
 el('Slot').onchange=schedule;
 el('Flow').oninput=()=>{Prefs.remember(brushName(),{flow:+el('Flow').value});el('FlowValue').textContent=el('Flow').value+'%'};
 el('Group').oninput=e=>current().group=e.target.value;
 el('Group').onchange=syncLayer;
 el('Meaning').onchange=e=>{
  const l=current(),value=e.target.value;
  if(!l||l.locked||el('MeaningField').hidden||(l.meaning||'mask')===value)return;
  mark('스케치 의미');l.meaning=value;remix.rename();remix.live();remix.properties();draw();schedule()
 };
 el('Instruction').oninput=e=>{
  if(remix.previewing()||current().locked){e.target.value=current().instruction||'';return}
  current().instruction=e.target.value;remix.rename()
 };
 for(const k of ['Note','Group','Instruction','Name','Replacement','Color','Alpha']){
  const target=el(k);
  target.addEventListener('input',()=>{if(!target.dataset.changed){mark(({Instruction:'지시 작성',Name:'대상',Replacement:'교체 후',Alpha:'레이어 불투명도',Group:'그룹',Color:'색감',Note:'연출'})[k]);target.dataset.changed='1'}schedule()},true);
  target.addEventListener('change',()=>delete target.dataset.changed)
 }
 const keepLabels={cast:'등장인물',style:'그림체',background:'배경',audio:'음원',camera:'카메라 구도',rhythm:'편집 리듬'};
 for(const [key,label] of Object.entries(keepLabels)){
  const b=tag('input'),wrap=tag('label');b.type='checkbox';b.value=key;
  b.onchange=()=>{mark('유지할 요소');draft.keep=all('#skKeep input:checked').map(x=>x.value);remix.live();draw()};
  wrap.append(b,tr(label));el('Keep').append(wrap)
 }
 el('Opacity').oninput=draw;el('Onion').onchange=el('Step').onchange=()=>{if(draft)loadFrame()};
 function step(){return clamp(Math.round(Number(el('Step').value)||1),1,300)}
 function timing(){
  draft.reference.frame=draft.at+draft.reference.offset;
  $('clock').textContent=time(draft.at);
  el('In').value=+secs(draft.a).toFixed(3);el('Out').value=+secs(draft.b).toFixed(3);
  el('Unit').textContent=(D.units.find(u=>u.a<=draft.at&&draft.at<u.b)?.id||'—')+' · '+draft.at+'f'
 }
 function sync(){
  history();bases();for(const b of all('#skKeep input'))b.checked=draft.keep.includes(b.value);
  el('Note').value=draft.note;el('Remove').disabled=!P.sketches.some(s=>s.id===draft.id);
  timing();syncLayer()
 }
 function retime(f){
  if(busy)return;
  if(f<draft.a||f>=draft.b)return remix.peek(f);
  remix.stop();draft.at=clamp(Math.round(f),Math.max(0,-draft.reference.offset),N-1);
  timing();schedule();remix.position();remix.live();return loadFrame()
 }

 // Transport and range fields are shared with the video underneath the drawing.
 for(const [key,delta] of [['prev',-1],['next',1],['home',0]]){
  const normal=$(key).onclick;
  $(key).onclick=()=>draft?remix.navigate(delta?head+delta:draft.a):normal()
 }
 for(const k of ['In','Out'])el(k).onchange=()=>{
  if(!draft){
   const a=frame(+el('In').value),b=frame(+el('Out').value);
   if(a>=b)return inspect();
   setRange(a,b,'video');if(head<a||head>=b)seek(a);reveal();return
  }
  const a=frame(+el('In').value),b=frame(+el('Out').value);
  if(a<b&&!remix.locked()){
   if(draft.layers.some(l=>l.a!=null&&(l.a<a||l.b>b))){message(tr('구간 충돌'));timing();return}
   mark('선택 구간');draft.a=a;draft.b=b;retime(clamp(draft.at,a,b-1));remix.sync()
  }else timing()
 };
 el('Copy').onclick=async()=>{
  if(!draft||draft.at>=N-1||busy||pointerState||el('Copy').disabled)return;
  // Preserve the source frame in the working project before branching.
  if(hasDraft()&&!await apply(true))return;
  if(!draft)return;
  remix.stop();
  const next=Math.min(N-1,draft.at+step()),width=draft.b-draft.a;
  mark('다음 프레임에 복제');clearStroke();
  const nextId=uid();remix.copyFrame(nextId);
  draft.id=nextId;el('Slot').value='guide';
  const shift=Math.min(N-width-draft.a,next-draft.at);
  for(const l of draft.layers)if(l.a!=null){l.a+=shift;l.b+=shift}
  draft.a+=shift;draft.b=draft.a+width;const loaded=retime(next);sync();await loaded
 };
 function bases(){
  const map={...D.bases,...external};
  for(const s of P.sketches)if(s.reference)map[s.reference.key]=s.reference.name;
  for(const v of assets().filter(x=>x.type==='clip'))map[v.key]=v.name;
  map[draft.reference.key]=draft.reference.name;
  optionList(el('Base'),map,draft.reference.key)
 }
 function referenceOffset(key){
  const clip=at('video',draft.at);
  if(key!=='source'&&clip&&(clip.clip||P.base)===key)return clip.offset-clip.a;
  return D.bases[key]?0:-draft.at
 }
 function useBase(key,name){
  mark('기준 영상');
  const offset=referenceOffset(key);
  if(!D.bases[key]&&!T().library.some(x=>x.key===key)&&!itemsIn('video').some(x=>x.clip===key)){
   // Keep imports local to this drawing until Apply.
   external[key]=name
  }
  draft.reference={key,name,offset,frame:draft.at+offset};
  bases();message('');remix.sync();return loadFrame()
 }
 el('Base').onchange=e=>useBase(e.target.value,e.target.selectedOptions[0].textContent);
 el('ImportClip').onclick=async()=>{
  if(!draft)await open();
  if(draft)attach('clip',(key,name)=>{if(draft)useBase(key,name)})
 };

 function refs(extra){
  const map=Object.fromEntries(assets().filter(x=>x.type==='ref').map(x=>[x.key,x.name]));
  if(extra)map[extra.key]=extra.name;
  optionList(el('Asset'),map,extra?.key||Object.keys(map)[0])
 }
 el('Import').onclick=()=>attach('ref',(key,name)=>{refs({key,name});getRef(key).catch(e=>message(e.message))});
 el('Asset').onchange=e=>getRef(e.target.value).catch(x=>message(x.message));
 function rig(p,end){
  const w=end[0]-p[0],h=end[1]-p[1];
  return [[.5,.05],[.5,.25],[.22,.4],[0,.56],[.78,.4],[1,.56],[.5,.6],[.3,.8],[.2,1],[.7,.8],[.8,1]].map(([x,y])=>[p[0]+Math.round(w*x),p[1]+Math.round(h*y)])
 }
 // Raster hit testing follows the rendered path (including the middle of lines,
 // the outline of a shape and later eraser strokes). Never sample the video.
 const probe=tag('canvas');probe.width=probe.height=13;
 const resizable=c=>c?.points.length===2&&['line','arrow','box','ellipse','start','end'].includes(c.tool);
 const handleSize=()=>Math.max(4,5*canvas.width/Math.max(canvas.clientWidth,1));
 function movable(pt){
  if(resizable(picked)&&current().commands.includes(picked)&&current().visible&&!current().locked){
   const edge=picked.points.findIndex(([x,y])=>Math.hypot(x-pt[0],y-pt[1])<=handleSize()*1.6);
   if(edge>=0)return {c:picked,layer:index,edge,original:clone(picked.points)}
  }
  const g=probe.getContext('2d',{willReadFrequently:true});
  const ids=draft.layers.map((_,i)=>i).reverse().sort((i,j)=>(j===index)-(i===index));
  for(const i of ids){
   const l=draft.layers[i];if(!l.visible||!l.opacity)continue;
   const erased=[];
   for(const c of [...l.commands].reverse()){
    if(c.tool==='erase'){erased.push(c);continue}
    if(c.tool==='region'){
     const path=new Path2D();
     for(const [x,y] of c.polygon)path.lineTo(x,y);
     const [a,b]=c.center,dx=pt[0]-a-c.dx,dy=pt[1]-b-c.dy;
     if(g.isPointInPath(path,a+(dx*Math.cos(c.angle)+dy*Math.sin(c.angle))/c.scale,b+(dy*Math.cos(c.angle)-dx*Math.sin(c.angle))/c.scale))return {c,layer:i,dx:c.dx,dy:c.dy};
     continue
    }
    g.clearRect(0,0,13,13);g.save();g.translate(6-pt[0],6-pt[1]);
    stroke(g,c);for(const cut of erased)stroke(g,cut);g.restore();
    if(!g.getImageData(0,0,13,13).data.some((v,n)=>n%4===3&&v))continue;
    const dist=([x,y])=>Math.hypot(x-pt[0],y-pt[1]);
    const joint=c.tool==='rig'?c.points.reduce((m,p,k)=>dist(p)<dist(c.points[m])?k:m,0):0;
    return {c,layer:i,i:joint,original:clone(c.points),seed:c.seed?.slice()}
   }
  }
 }
 function putPNG(b){
  return new Promise((resolve,reject)=>b.toBlob(async blob=>{
   try{if(!blob)throw Error('PNG');resolve((await api('attach?kind=ref&suffix=png',blob)).key)}catch(e){reject(e)}
  },'image/png'))
 }
 // Flood fill on the source image only. A local color threshold keeps edges editable.
 async function fill(c){
  const b=backing(),g=b.getContext('2d'),w=b.width,h=b.height;
  g.drawImage(guide,0,0,w,h);
  const pixels=g.getImageData(0,0,w,h).data,mask=g.createImageData(w,h);
  const [x,y]=c.points[0],seed=Math.min(h-1,y)*w+Math.min(w-1,x);
  const queue=new Int32Array(w*h),seen=new Uint8Array(w*h);
  const color=c.color.slice(1).match(/../g).map(x=>parseInt(x,16));
  let tail=0;
  function add(i){if(i>=0&&i<seen.length&&!seen[i]){queue[tail++]=i;seen[i]=1}}
  add(seed);
  for(let k=0;k<tail;k++){
   const n=queue[k],i=n*4;
   if(Math.max(...[0,1,2].map(j=>Math.abs(pixels[i+j]-pixels[seed*4+j])))>c.width)continue;
   mask.data.set([...color,165],i);
   if(n%w)add(n-1);if(n%w!==w-1)add(n+1);add(n-w);add(n+w)
  }
  g.putImageData(mask,0,0);c.seed=c.points[0];c.points=[[0,0]];c.asset=await putPNG(b);await getRef(c.asset)
 }
 function startStroke(l,c){mark(tools[c.tool][1]);l.commands.push(c)}
 canvas.oncontextmenu=e=>{
  if(!draft||!guide||pointerState||busy||art.pending()||remix.previewing())return;
  const hit=movable(point(e));
  if(hit)remix.context(e,hit.layer)
 };
 canvas.onpointerdown=async e=>{
  if(busy||pointerState||!guide||e.button!==0||remix.previewing())return;
  if(neutral||remix.begin(e))return;
  if(tab!=='partial')inspectTab('partial');
  // Drawing must take keyboard focus back from the last tool or input.
  el('Layout').focus({preventScroll:true});
  let hit;
  if(tool==='move'){
   hit=movable(point(e));clearStroke();
   if(!hit){draw();return}
   if(index!==hit.layer)remix.selectLayer(hit.layer);
   if(!current().locked)picked=hit.c;
   draw()
  }
  const l=current();if(l.locked||!l.visible)return message(tr('잠긴 트랙입니다. 먼저 자물쇠를 해제하세요.'));
  e.preventDefault();if(art.down(e,tool)){pointerState={selection:true};return}
  if(tool==='erase'&&!l.commands.length)return;
  const p=point(e);
  const c={tool,points:[p],alpha:+el('Flow').value/100,color:el('Color').value,width:+el('Width').value,text:el('Text').value};
  if(tool!=='text')c.text='';
  if(tool==='text'&&!c.text){el('Text').focus();return}
  if(tool==='move'){
   pointerState={...hit,p,move:true}
  }else{
   if(!el('Motion').hidden)Object.assign(c,{seconds:clamp(+el('Seconds').value,.01,7200),repeat:clamp(Math.round(+el('Repeat').value),1,99),ease:el('Ease').value,movement:el('Movement').value});
   if(tool==='stamp'){
    c.asset=el('Asset').value;if(!c.asset){el('Import').click();return}
    if(!images.has(c.asset)){getRef(c.asset).then(draw).catch(e=>message(e.message))}
   }
   if(tool==='fill'){
    working(true);
    try{await fill(c);mark();l.commands.push(c);schedule();draw();remix.finish(e,c)}catch(e){message(e.message)}finally{working(false)}return
   }
   if(tool==='rig')c.points=rig(p,[p[0]+120,p[1]+180]);
   startStroke(l,c);pointerState={p,c}
  }
  canvas.setPointerCapture(e.pointerId);draw()
 };
 canvas.onpointermove=e=>{
  const d=pointerState;if(!d)return;
  if(d.selection)return art.move(e,tool);
  const p=point(e),{c}=d;
  if(d.move){
   if(!d.moved&&p.every((v,k)=>v===d.p[k]))return;
   if(!d.moved){mark('이동');d.moved=true}
   if(c.tool==='region'){c.dx=d.dx+p[0]-d.p[0];c.dy=d.dy+p[1]-d.p[1];draw();return}
   if(d.seed)c.seed=d.seed.map((v,k)=>v+p[k]-d.p[k]);
   c.points=d.original.map((a,i)=>(c.tool==='rig'&&i!==d.i||d.edge!=null&&i!==d.edge)?a:[a[0]+p[0]-d.p[0],a[1]+p[1]-d.p[1]])
  }else if(c.tool==='rig')c.points=rig(d.p,p);
  else if(['pen','erase','brush','path'].includes(c.tool)){
   const last=c.points.at(-1);if(Math.hypot(last[0]-p[0],last[1]-p[1])>=1.5)c.points.push(p)
  }else if(c.tool!=='text')c.points=[d.p,p];
  draw()
 };
 canvas.onpointerup=e=>{if(pointerState?.selection)art.move(e,tool,true);else if(pointerState){canvas.onpointermove(e);
   if(!pointerState.move||pointerState.moved){schedule();remix.finish(pointerState.move?null:e,pointerState.c)}
   if(pointerState.move)remix.cards()
  }
  releasePointer()
 };
 function releasePointer(){
  if(!pointerState)return;
  pointerState=null;
  // Re-evaluate request readiness after the stroke has actually ended.
  if(draft)remix.counts()
 }
 canvas.onpointercancel=canvas.onlostpointercapture=releasePointer;
 // Match a small texture patch near the selected drawing on the next source frame.
 // The result is a new, editable draft. A weak match never replaces the current frame.
 el('Track').onclick=async()=>{
  if(!guide||busy||current().locked||draft.at>=N-1)return;
  remix.stop();
  const l=current(),points=l.commands.filter(c=>c.tool!=='erase').flatMap(c=>c.seed?[c.seed]:c.points);
  if(!points.length)return message(tr('스케치를 먼저 그려 주세요.'));
  working(true);
  try{
   const n=Math.min(N-1,draft.at+step()),next=await frameImg(n);
   const b=tag('canvas'),w=b.width=320,h=b.height=Math.max(28,Math.round(w*canvas.height/canvas.width));
   const g=b.getContext('2d'),sample=im=>{g.drawImage(im,0,0,w,h);return g.getImageData(0,0,w,h).data};
   const a=sample(guide),z=sample(next);
   const center=(k,size,max)=>clamp(Math.round(points.reduce((v,p)=>v+p[k],0)/points.length*size/max),10,size-11);
   const x=center(0,w,canvas.width),y=center(1,h,canvas.height);
   let best=Infinity,tx=0,ty=0,second=Infinity;
   for(let dy=-24;dy<=24;dy++)for(let dx=-24;dx<=24;dx++){
    if(x+dx<10||x+dx>=w-10||y+dy<10||y+dy>=h-10)continue;
    let score=0;
    for(let j=-10;j<=10;j+=2)for(let i=-10;i<=10;i+=2){
     const u=4*((y+j)*w+x+i),v=u+4*(dy*w+dx);
     for(let k=0;k<3;k++)score+=Math.abs(a[u+k]-z[v+k])
    }
    if(score<best){second=best;best=score;tx=dx;ty=dy}else second=Math.min(second,score)
   }
   if(best>363*38||second-best<45)return message(tr('추적 실패'));
   const shift=[Math.round(tx*canvas.width/w),Math.round(ty*canvas.height/h)];
   if(draft.rangeLocked&&n>=draft.b)throw Error(tr('구간 충돌'));
   draft.id=uid();before=[];after=[];el('Slot').value='guide';
   for(const c of l.commands){
    c.points=c.points.map(([x,y])=>[x+shift[0],y+shift[1]]);
    if(c.tool==='region'){c.polygon=c.points;c.center=c.center.map((v,k)=>v+shift[k])}
    if(c.seed)c.seed=c.seed.map((v,k)=>v+shift[k])
   }
   draft.at=n;draft.b=Math.max(n+1,draft.b);sync();schedule();await loadFrame();message(tr('검토 필요')+' · Δ '+shift.join(', ')+' px')
  }catch(e){message(e.message)}finally{working(false)}
 };
 // Finish a layer transaction. The stage, inspector, tools and player stay mounted.
 function close(discard=false){
  clearStroke();$('rmUndoNotice').hidden=true;remix.leave(discard);art.reset();clearTimeout(backupTimer);revision++;pointerState=null;
  images.clear();guide=null;neighbors=[];draft=null;armed='replace';neutral=false;Workflow.progress();
  $('stage').classList.remove('neutral');el('Paper').classList.remove('hand');
  ctx.clearRect(0,0,canvas.width,canvas.height);message('');el('Saved').textContent='';
  $('stage').classList.remove('resizeShape');idleBrush();list();windowDraw();syncMedia(true);syncStatus();gate()
 }
 // Explicit replacement of the sketch is different from viewing a menu.
 async function settle(){
  if(!draft)return true;
  if(busy||!guide||pointerState)return false;
  if(!hasDraft()){close();return true}
  if(!await apply(false)){if(draft)inspectTab('partial');return false}
  return true
 }
 async function finish(replace=true){
  if(!draft)return true;
  if(busy||pointerState||!guide)return false;
  if(!replace)return !hasDraft()||!!await apply(true);
  return settle()
 }
 // Only a confirmed project replacement can discard a local draft and its
 // recovery file together. Viewing history must never enter this branch.
 async function replaceProject(prompt,always=false){
  if(busy||pointerState||$('save').dataset.saving)return false;
  if((always||dirty||hasDraft())&&!await ask(tr(prompt)))return false;
  if(draft)close(true);
  await discardRecovery();
  return true
 }
 async function cancel(){
  if(!draft)return true;
  if(busy||pointerState)return false;
  if(hasDraft()&&!await ask(tr('스케치 변경 사항을 버릴까요?'),tr('변경 버리기')))return false;
  close(hasDraft());
  if(pendingState||dirty)await backup(true);
  else await discardRecovery();
  return true
 }
 el('Close').onclick=cancel;
 el('Remove').onclick=async()=>{
  if(busy||!await ask(tr('스케치를 삭제할까요?'),tr('스케치 전체 삭제')))return;
  P.sketches=P.sketches.filter(x=>x.id!==draft.id);invalidate(draft);close();change();pendingState=true;await backup();inspect()
 };
 let closingSave=null,openSequence=0;
 async function apply(keepEditing=false){
  if(busy||!draft||!guide||pointerState)return;
  if(keepEditing&&snap()===baseline&&!art.pending()&&el('Slot').value==='guide'&&P.sketches.some(s=>s.id===draft.id))return draft.id;
  remix.stop();
  art.commit();art.stop();const slot=el('Slot').value;
  const issue=gate();if(issue){message(issue);return}
  if(slot!=='guide'&&(blocked('key')||itemsIn('key').filter(x=>crosses(x,draft)).length>1)){
   message(tr('키프레임 검토 필요'));return
  }
  if(canRemoveLast()){
   const id=draft.id;
   if(!await ask(tr('마지막 수정을 삭제하고 적용할까요?'),tr('삭제 적용')))return;
   P.sketches=P.sketches.filter(s=>s.id!==id);invalidate(draft);close();change();pendingState=true;await backup();inspect();return id
  }
  working(true);message('…');
  let rendering=-1;
  try{
   prune(current());const s=clone(draft);
   s.layers=s.layers.filter(l=>!empty(l));
   const b=backing(),g=b.getContext('2d'),overlay=backing(),o=overlay.getContext('2d');
   for(const [i,l] of s.layers.entries()){
    rendering=i;delete l.png;
    if(!l.commands.length)continue;
    for(const c of l.commands)if(c.asset)await getRef(c.asset);
    paintLayer(l,b);
    if(!l.visible||!l.opacity)continue;
    l.png=await putPNG(b);
    o.globalAlpha=l.opacity;o.drawImage(b,0,0)
   }
   rendering=-1;
   if(!s.layers.some(l=>l.png))throw Error(tr('스케치를 먼저 그려 주세요.'));
   s.sketch=await putPNG(overlay);g.clearRect(0,0,b.width,b.height);g.drawImage(guide,0,0,b.width,b.height);
   s.original=await putPNG(b);
   g.drawImage(overlay,0,0);s.composite=await putPNG(b);
   const old=P.sketches.find(x=>x.id===s.id);
   if(old)invalidate(old);
   invalidate(s);
   // Replace in place so stable sort preserves the order of equal frames.
   if(old)P.sketches[P.sketches.indexOf(old)]=s;else P.sketches.push(s);
   P.sketches.sort((a,b)=>a.at-b.at);
   if(slot!=='guide'){
    const oldKey=itemsIn('key').find(x=>crosses(x,s));
    put({...clip('key',s.a,s.b),...oldKey,id:uid(),a:s.a,b:s.b,[slot]:s.composite,approved:false,status:phases[1]});
    frameSlot=slot
   }
   if(keepEditing){
    // Commit a snapshot, retaining the live layer, zoom, selection, brush and undo history.
    baseline=snap();el('Slot').value='guide';el('Remove').disabled=false;
    remix.checkpoint();change();barrier=commandOrder;Workspace.history();pendingState=true;setRange(s.a,s.b,'sketch');remix.position(s.at);
    await backup();message('');return s.id
   }
   close();change();pendingState=true;
   closingSave=backup();
   try{await closingSave}finally{closingSave=null}
   setRange(s.a,s.b,'sketch');seek(s.at);inspectTab('partial');reveal();return s.id
  }catch(e){
   const prefix=rendering<0?'':tr('수정 사항')+' #'+(rendering+1)+' · '+tr('표시한 영역을 확인한 뒤 다시 저장하세요.')+' · ';
   message(prefix+e.message)
  }finally{working(false)}
 }
 el('Apply').onclick=()=>$('save').dataset.saving?false:apply(true);
 function keydown(e,raw){
  if(!draft||busy||pointerState)return;
  if(remix.previewing()&&!['Escape','ArrowLeft','ArrowRight','Slash'].includes(e.code))return;
  if((e.metaKey||e.ctrlKey)&&e.code==='KeyD'){
   e.preventDefault();if(!raw.repeat&&!empty(current()))el('Duplicate').click();return
  }
  if(!raw.metaKey&&!raw.ctrlKey&&!raw.shiftKey&&Prefs.mapped('edit','KeyD')===raw.code){
   raw.preventDefault();pen();return
  }
  if(!e.ctrlKey&&!e.metaKey&&!e.altKey){
   if(['Delete','Backspace'].includes(e.code)){
    e.preventDefault();if(!e.repeat&&!neutral&&picked&&tool==='move')drop(index,true);return
   }
   if(e.code==='Enter'&&!art.pending()&&!e.target.closest('button,summary')&&remix.write()){e.preventDefault();return}
   if(remix.shortcut(e)){e.preventDefault();return}
   if(e.code==='Escape'&&!art.pending()){e.preventDefault();if(picked){clearStroke();draw()}else release();return}
   if(remix.startTool(e.code,e.shiftKey)){e.preventDefault();return}
   if(e.code==='Space'){e.preventDefault();art.space(true);return}
   if(e.code==='Enter'&&art.pending()){e.preventDefault();art.selected()?art.commit():art.closeShape();return}
   if(e.code==='Escape'&&art.pending()){e.preventDefault();art.cancel();draw();return}
   if(['Equal','Minus','Digit0'].includes(e.code)){
    e.preventDefault();el(({Equal:'Plus',Minus:'Minus',Digit0:'Fit'})[e.code]).click();return
   }
   if(['BracketLeft','BracketRight'].includes(e.code)){
    el('Width').value=+el('Width').value+(e.code==='BracketLeft'?-2:2);el('Width').oninput({target:el('Width')});return
   }
  }
  if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();undo(!e.shiftKey)}
  if(['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();remix.navigate(head+(e.code==='ArrowLeft'?-1:1))}
 }
 window.addEventListener('keyup',e=>{if(e.code==='Space')art.space(false)});
 window.addEventListener('blur',()=>art.space(false));
 // Ask about a different reference before committing or unmounting the current canvas.
 async function switchSketch(target,enter){
  if($('save').dataset.saving)return false;
  // The list is visible before the last draft write completes. Keep the
  // latest click on that list and revalidate its project before opening.
  const ticket=++openSequence;
  if(closingSave){
   const project=P;
   await closingSave;
   if(ticket!==openSequence||project!==P||draft||!P.sketches.includes(target))return false
  }
  if(!target||busy||pointerState||draft&&!guide)return false;
  const previous=draft;
  const decision=Review.differs(target,target)?await remix.resolveBase(target):{};
  if(!decision||draft!==previous||!P.sketches.includes(target)||!await finish())return false;
  const saved=P.sketches.find(s=>s.id===target.id);
  if(!saved)return false;
  enter?.(saved);
  await open(saved.id,saved.at,null,false,'',true,decision);
  return draft?.id===saved.id
 }
 async function open(id='',atFrame=head,recovered=null,sourceOnly=false,edition='',explicitBase=false,decision=null,resume=null){
  if(!P||busy||draft)return;
  if(document.fullscreenElement===$('monitor'))await document.exitFullscreen();
  stop();const old=recovered?.draft||P.sketches.find(x=>x.id===id);
  if(old&&!recovered&&!explicitBase&&Review.differs(old,old)){
   decision=await remix.resolveBase(old);
   if(!decision||draft||busy||!P.sketches.includes(old))return
  }
  const bounds=R.a<=atFrame&&atFrame<R.b?R:shotAt(atFrame),ratio=Math.min(1,1440/Math.max(...D.size));
  draft=old?clone(old):{id:uid(),width:Math.round(D.size[0]*ratio),height:Math.round(D.size[1]*ratio),at:atFrame,
   a:bounds.a,b:bounds.b,note:'',layers:[]};
  if(!old)draft.layers.push(layer());
  else if(!recovered)prune(null);
  const video=at('video',atFrame);
  const key=edition||(old||sourceOnly?'source':(video?.clip||P.base));
  draft.reference??={key,name:D.bases[key]||video?.name||key,offset:edition||sourceOnly||!video?0:video.offset-video.a,frame:draft.at};
  draft.reference.offset??=0;
  // Legacy saved requests numbered only visible layers. A hidden layer
  // must not displace that numbering when the sketch is opened again.
  const visible=draft.layers.filter(l=>l.visible&&l.opacity&&l.commands.length);
  for(const [i,l] of visible.entries())l.id??=String(i);
  for(const l of draft.layers)l.id??=uid();
  draft.keep??=[];
  if(!old)draft.keep=Object.entries(keepLabels).filter(([,key])=>P.rules[key]?.mode==='유지').map(([k])=>k);
  for(const k of ['Note','Group','Instruction','Name','Replacement','Color','Alpha'])delete el(k).dataset.changed;
  pinned=old?.original&&!recovered?{key:draft.reference.key,frame:draft.reference.frame,png:old.original}:null;
  canvas.width=draft.width;canvas.height=draft.height;scratch=backing();
  barrier=commandOrder;itemHistory.clear();guide=null;neighbors=[];before=[];after=[];baseline=recovered?'':snap();index=draft.layers.length-1;
  if(resume){
   after=resume.after;
   barrier=resume.barrier
  }
  const recoveredIndex=draft.layers.findIndex(l=>l.id===(resume?.layer??recovered?.editor?.layer));
  if(recoveredIndex>=0)index=recoveredIndex;
  el('Saved').textContent='';el('Flow').value=100;el('FlowValue').textContent='100%';
  el('Text').value='';el('Width').value=Prefs.get('width');el('Slot').value='guide';el('Seconds').value=secs(draft.b-draft.a).toFixed(2);
  remix.enter(recovered);Workflow.progress();el('Layout').focus({preventScroll:true});art.reset();el('Slot').value=recovered?.slot||'guide';refs();sync();
  const lastBrush=layerTool(current());
  const brush=[recovered?.editor?.brush,lastBrush,current().kind==='motion'?'arrow':'pen'].find(k=>Object.hasOwn(tools,k));
  choose(brush);message('');el('Apply').disabled=true;
  try{
   const id=draft.id;
   await Promise.all(draft.layers.flatMap(l=>l.commands.filter(c=>c.asset).map(c=>getRef(c.asset))));
   if(draft?.id===id){await loadFrame();if(draft?.id===id){
    if(decision?.key)await useBase(decision.key,decision.name);
    remix.initial(!old);
    syncStatus();itemButtons();
    if(Prefs.get('remember')){brushDefaults();el('Color').value=defaultColor(current());el('Px').textContent=el('Width').value}
   }}
  }catch(e){message(e.message)}
 }
 // Capture in normalized source coordinates before changing any layout.
 // Letterboxing and the two halves of Compare have different client bounds.
 const stage=$('stage');
 let trace=null;
 function sample(e){
  const t=trace;
  if(!t||e.pointerId!==t.id)return;
  const x=clamp((e.clientX-t.left)/t.w,0,1),y=clamp((e.clientY-t.top)/t.h,0,1);
  const last=t.points.at(-1);
  if(last&&Math.hypot((last[0]-x)*t.w,(last[1]-y)*t.h)<1)return;
  if(!last)t.g.moveTo(x*t.w,y*t.h);
  else{t.g.lineTo(x*t.w,y*t.h);t.g.stroke();t.g.beginPath();t.g.moveTo(x*t.w,y*t.h)}
  if(t.points.length<4096)t.points.push([x,y])
 }
 stage.addEventListener('pointerdown',e=>{
  const screen=e.target.closest('.screen');
  if(!P||!armed||trace||busy||draft||e.button!==0||!screen||!['out','src','pair'].includes(mode))return;
  if(screen.id==='right'&&(off('video')||!at('video',head)))return;
  const r=screen.getBoundingClientRect(),[width,height]=D.size;
  const scale=Math.min(r.width/width,r.height/height),w=width*scale,h=height*scale;
  const left=r.left+(r.width-w)/2,top=r.top+(r.height-h)/2;
  if(!scale||e.clientX<left||e.clientX>left+w||e.clientY<top||e.clientY>top+h)return;
  stop();e.preventDefault();stage.setPointerCapture(e.pointerId);
  const temp=tag('canvas'),g=temp.getContext('2d');
  temp.width=Math.ceil(w);temp.height=Math.ceil(h);
  temp.style.cssText='position:absolute;pointer-events:none;left:'+(left-r.left)+'px;top:'+(top-r.top)+'px';
  screen.append(temp);g.lineCap='round';g.strokeStyle=el('Color').value;g.globalAlpha=+el('Flow').value/100;
  g.lineWidth=Math.max(1,(+el('Width').value)*w/Math.min(width,1440));
  trace={kind:armed,width:+el('Width').value,color:el('Color').value,alpha:+el('Flow').value/100,id:e.pointerId,points:[],temp,g,left,top,w,h,f:head,source:screen.id==='left'};
  sample(e)
 });
 stage.addEventListener('pointermove',sample);
 function endTrace(e){
  if(!trace||trace.id!==e.pointerId)return;
  const t=trace;trace=null;t.temp.remove();return t
 }
 stage.addEventListener('lostpointercapture',endTrace);
 stage.addEventListener('pointercancel',endTrace);
 stage.addEventListener('pointerup',async e=>{
  sample(e);const t=endTrace(e);if(!t||draft)return;
  const [u,v]=t.points[0];
  if(!t.points.some(([x,y])=>Math.hypot((x-u)*t.w,(y-v)*t.h)>=3))return;
  if(document.fullscreenElement===stage.parentNode)await document.exitFullscreen();
  if(draft)return;
  const loading=open('',t.f,null,t.source),target=draft;
  await loading;
  if(!draft||target!==draft||!guide||busy||current().commands.length)return;
  if(t.kind==='replace')remix.pick('replace');else pen();el('Layout').focus({preventScroll:true});
  const points=t.points.map(([x,y])=>[Math.round(x*canvas.width),Math.round(y*canvas.height)]);
  el('Width').value=t.width;el('Px').textContent=t.width;
  el('Flow').value=t.alpha*100;el('FlowValue').textContent=el('Flow').value+'%';
  current().color=el('Color').value=t.color;
  const c={tool:'pen',points,alpha:t.alpha,color:t.color,width:t.width,text:''};
  mark('펜');current().commands.push(c);draw();schedule();remix.finish(e,c)
 });
 function lane(e,h,r){
  h.append(button('＋',()=>open(),'mini'));
  for(const s of P.sketches){
   const span=tag('div',undefined,'skRange');geom(span,s.a,s.b);span.classList.toggle('sel',crosses(s,R));span.dataset.sketch=s.id;
   r.append(span)
  }
  markers(r)
 }
 function markers(r){
  for(const s of P.sketches){
   const marker=tag('button','◆','skMark');marker.style.left=s.at*px+'px';marker.dataset.sketch=s.id;
   marker.title=time(s.at)+' · '+s.note;
   marker.onclick=ev=>{if(!ev.detail)open(s.id)};
   r.append(marker)
  }
 }
 function list(){
  remix.mainList();
  $('storyCount').textContent=String(P.sketches.length);
 }
 $('storyClose').onclick=()=>$('storyDialog').close();
 $('storyOpen').onclick=async()=>{
  pauseView();stop();const board=$('storyGrid'),dialog=$('storyDialog');
  board.replaceChildren(...P.sketches.slice().sort((a,b)=>a.at-b.at).map(s=>{
   const card=button('',async()=>{if(draft?.id===s.id){dialog.close();inspectTab('partial');return}await switchSketch(s,()=>{dialog.close();seek(s.at)})},'storyCard');
   const pic=tag('img');pic.src=url(s.composite);pic.loading='lazy';
   const notes=[s.note,...s.layers.filter(l=>l.visible&&l.opacity).map(l=>l.instruction||l.name)].filter(Boolean);
   card.append(pic,tag('b',rangeLabel(s)),tag('small',(s.reference?.name||D.bases.source)+' · '+s.at+'f'),tag('span',notes.join(' · ')||tr('스케치')));
   return card
  }));
  board.append(button('＋ '+tr('스케치'),async()=>{if(!await finish())return;dialog.close();open()},'storyNew'));
  dialog.showModal()
 };
 const stages={setup:'전체 설정',sketch:'스케치',keyframes:'키프레임',direction:'연출',media:'미디어',review:'검수'};
 const drafts=new Map();
 function changes(data){
  const ver=$('deltaVersion'),stage=$('deltaStage'),info=$('deltaInfo'),send=$('deltaCopy');
  const box=$('requestText'),preview=$('requestPreview'),status=$('requestStatus');
  const update=delta=>{
   Requests.cancel();
   const paths=delta?.stages||{};
   const keys=Object.keys(stages).filter(k=>paths[k]);
   stage.replaceChildren(...keys.map(k=>new Option(tr(stages[k])+' · '+paths[k].count,k)));
   if(stage.length)stage.add(new Option(tr('변경 내역'),'all'));
   stage.disabled=send.disabled=$('requestEditor').hidden=!stage.length;
   if(!stage.length){info.textContent=tr('변경 없음');return}
   const preset=()=>stage.value==='sketch'?tr('해당 구간의 키프레임 시안을 준비하고 승인을 기다리세요.'):'';
   const path=()=>D.output+'/exports/'+ver.value+'/'+(stage.value==='all'?'changes.json':paths[stage.value].file);
   const compose=(units,destination,lines='')=>{
    const k=stage.value;
    const values={project:D.name,stage:tr(stages[k]||'변경 내역'),units:units.join(', ')||'—',version:ver.value};
    const custom=box.value.trim().replace(/\{(project|stage|units|version)\}/g,(_,key)=>values[key]);
    const request=Prefs.prompt(k,custom);
    const scope=custom && units.length && !box.value.includes('{units}')?tr('생성 단위')+' · '+values.units:'';
    return [request,scope,custom,lines,destination].filter(Boolean).join('\n')
   };
   const refresh=()=>{
    status.textContent='';
    const k=stage.value;
    const units=[...new Set((k==='all'?keys:[k]).flatMap(key=>paths[key].units||[]))].sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
    preview.value=compose(units,path())
   };
   stage.onchange=()=>{
    info.textContent=delta.baseline+' → '+delta.version;
    box.value=drafts.get(stage.value)??D.requests?.[stage.value]??preset();
    box.dataset.edited=drafts.has(stage.value)?'1':'0';
    refresh();Requests.load(ver.value,stage.value,kinds,stages,compose)
   };
   box.oninput=()=>{box.dataset.edited='1';drafts.set(stage.value,box.value);refresh()};
   $('requestTokens').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.id==='requestReset')box.value=preset();
    else{
     if(box.value.length+ b.textContent.length-(box.selectionEnd-box.selectionStart)>box.maxLength)return;
     box.setRangeText(b.textContent,box.selectionStart,box.selectionEnd,'end')
    }
    box.oninput();box.focus()
   };
   stage.onchange();
   send.onclick=async()=>{
    if(dirty)return showText(tr('변경 내역'),tr('먼저 버전 저장을 눌러 주세요.'));
    const key=stage.value,text=box.value.trim(),payload=preview.value;
    send.disabled=ver.disabled=stage.disabled=true;
    try{
     // Clipboard access requires a live user gesture in WebKit.
     try{await navigator.clipboard.writeText(payload);status.textContent=tr('복사했습니다.')}
     catch{showText(tr('텍스트를 복사하세요.'),payload)}
     if(text!==(D.requests?.[key]??preset())){
      await api('request-template',{stage:key,text});
      D.requests[key]=text
     }
    }catch(e){status.textContent=tr('문구 저장 실패');error(e)}
    finally{ver.disabled=false;send.disabled=stage.disabled=!stage.length}
   }
  };
  ver.replaceChildren(...data.versions.map(v=>new Option(v,v)));
  ver.onchange=async()=>{
   Requests.cancel();const target=ver.value;send.disabled=stage.disabled=$('requestEditor').hidden=true;
   info.textContent='…';
   try{const d=await api('changes?id='+target);if(target===ver.value)update(d)}catch(e){if(target===ver.value)info.textContent=e.message}
  };
  update(data.delta)
 }
 // Only named operations can enter the live draft. Every mutation uses the
 // same history, drawing, validation and recovery path as a manual edit.
 function agentState(){
  if(!draft)return null;
  return {id:draft.id,frame:draft.at,base:draft.reference.key,offset:draft.reference.offset,
   range:[secs(draft.a),secs(draft.b)],locked:!!draft.rangeLocked,active:current().id,
   ready:!!guide&&!pointerState&&!busy,tool:neutral?'none':remix.quick()||(tool==='move'?'select':tool),brush:tool,width:+el('Width').value,
   changed:hasDraft(),focus:remix.focused(),layers:draft.layers.map(l=>({
    id:l.id,kind:l.kind,meaning:['add','remove','replace'].includes(l.kind)?l.meaning||'mask':undefined,target:l.name,replacement:l.kind==='replace'?l.replacement||'':undefined,text:l.instruction||'',strokes:l.commands.length,
    range:[secs(l.a??draft.a),secs(l.b??draft.b)],visible:l.visible,locked:!!l.locked,
    checked:remix.included(l)
   }))}
 }
 async function agentEdit(c,allowed){
  const require=(ok,reason)=>{if(!ok)throw Error(reason)};
  require(draft&&!busy&&!pointerState&&!art.pending()&&!remix.previewing(),'sketch_busy');
  const s=draft,l=current();
  if(c.op==='setBase'){
   const opt=Array.from(el('Base').options).find(o=>o.value===c.base);
   require(opt,'unknown_base');await useBase(opt.value,opt.textContent)
  }else if(c.op==='seek'){
   const f=frame(c.time);
   require(f>=s.a&&f<s.b&&f+s.reference.offset>=0,'outside_range');
   await retime(f)
  }else{
   require(guide,'frame_not_ready');
   if(c.op==='selectTool'){
    require(s.layers.length<48||l.kind===c.tool,'layer_limit');
    remix.pick(c.tool);require(remix.quick()===c.tool,'tool_unavailable')
   }else if(c.op==='newLayer'){
    require(s.layers.length<48,'layer_limit');
    const menu=$('rmNew');menu.value=c.tool;menu.dispatchEvent(new Event('change'));
    require(current()!==l&&current().kind===c.tool,'tool_unavailable')
   }else if(c.op==='selectLayer'||c.op==='include'){
    const item=s.layers.find(x=>x.id===c.id);require(item,'unknown_layer');
    if(c.op==='selectLayer'){remix.selectLayer(s.layers.indexOf(item));require(current()===item,'unknown_layer')}
    else{
     require(remix.include(item,c.value),'inactive_layer')
    }
   }else if(c.op==='setBrushSize'){
    el('Width').value=c.width;el('Width').dispatchEvent(new Event('input'))
   }else if(c.op==='addStroke'){
    require(!l.locked&&l.visible&&l.opacity>0,'inactive_layer');
    require(['pen','arrow','brush','path','erase','line','ellipse','box'].includes(tool),'unsupported_brush');
    const points=c.points.map(([x,y])=>[Math.round(x*(canvas.width-1)),Math.round(y*(canvas.height-1))]);
    if(['arrow','ellipse','line','box'].includes(tool))require(points.length===2,'two_points_required');
    const stroke={tool,points,width:+el('Width').value,alpha:+el('Flow').value/100,color:el('Color').value,text:''};
    if(!el('Motion').hidden)Object.assign(stroke,{seconds:clamp(+el('Seconds').value,.01,7200),repeat:clamp(Math.round(+el('Repeat').value),1,99),ease:el('Ease').value,movement:el('Movement').value});
    startStroke(l,stroke);schedule();draw();remix.finish(null,stroke)
   }else if(c.op==='setInstruction'){
    require(!l.locked,'locked_layer');
    if(c.meaning!==undefined)require(['replace','add','remove'].includes(l.kind)&&['mask','pointer','shape'].includes(c.meaning),'invalid_meaning');
    if(c.replacement!==undefined)require(l.kind==='replace','invalid_instruction');
    mark('레이어');if(c.replacement!==undefined)l.replacement=c.replacement;if(c.meaning!==undefined)l.meaning=c.meaning;l.instruction=c.text;if(c.target!==undefined)l.name=c.target;syncLayer();schedule()
   }else if(c.op==='apply'){
    require(el('Slot').value==='guide','keyframe_slot_active');
    require(await apply(),'apply_failed');return
   }else if(c.op==='copySelected'){
    require(el('Slot').value==='guide','keyframe_slot_active');
    return remix.copySelected(allowed)
   }else throw Error('unknown_command')
  }
  require(draft===s&&guide,'frame_not_ready')
 }
 // A document command that replaces this exact sketch cannot be replayed
 // underneath the live canvas. Close only a clean copy in that case.
 function touchesDraft(step){
  const lookup=p=>p.sketches?.find(s=>s.id===draft.id);
  return JSON.stringify(lookup(JSON.parse(step.value)))!==JSON.stringify(lookup(P))
 }
 function canRestore(step){
  return !hasDraft()||!touchesDraft(step)
 }
 function prepareRestore(step,back){
  if(busy||pointerState||!guide||art.pending())return false;
  if(touchesDraft(step)){
   if(hasDraft())return false;
   // Carry only the pending local redo chain on the corresponding project undo.
   // These records are in-memory history, never written to the project.
   if(back&&after.length)step.resume={id:draft.id,layer:current().id,after,barrier};
   close()
  }
  return true
 }
 // Render only included artwork. Selection handles and onion skins are editor chrome.
 function drawSelection(ctx,records){
  for(const {s,l} of records){
   if(!l.visible||!l.opacity)continue;
   const layer=document.createElement('canvas');
   layer.width=s.width||ctx.canvas.width;layer.height=s.height||ctx.canvas.height;
   paintLayer(l,layer);
   if(s===draft)art.paint(l,layer.getContext('2d'));
   ctx.save();ctx.globalAlpha=l.opacity;ctx.drawImage(layer,0,0,ctx.canvas.width,ctx.canvas.height);ctx.restore()
  }
 }
 return {drawSelection,saveVersion,gate,settle,switchSketch,replaceProject,keydown,canRestore,prepareRestore,
  async resumeRedo(item){
   const s=P.sketches.find(x=>x.id===item.id);
   if(!s||draft)return;
   inspectTab('partial');setRange(s.a,s.b,'sketch');seek(s.at);
   await open(s.id,s.at,null,false,'',true,null,item)
  },
  boundary:()=>barrier,stepHistory:undo,
  clearRedo(){if(draft){after=[];history()}},
  step(back){
   const item=(back?before:after).at(-1);
   return item&&{order:item[5],name:item[2],sketch:true}
  },
  resumeHistory(){remix.position();remix.counts();schedule()},
  textDraft,finishText,toolLabel:k=>tr(tools[k]?.[1]||k),kindLabel:k=>tr(kinds[k]?.[0]||k),live:()=>draft,marked:()=>!!draft&&!!current().commands.length,active:()=>!!draft,idleBrush,pen,release,finish,preferences,autosave,discardRecovery,hasDraft,pauseView,agentState,agentEdit,remix,open,lane,markers,list,changes,recover,flush:()=>queue,saved:()=>{pendingState=false;timedState=null;clearTimeout(backupTimer);if(hasDraft())schedule()},updated:()=>{
  if(!dirty&&!draft&&timedState!==null){
   pendingState=false;timedState=null;clearTimeout(backupTimer);
   queue=queue.then(()=>api('sketch-draft',{clear:true,version})).catch(error)
  }else if(pendingState&&!draft)schedule()}}
})();
