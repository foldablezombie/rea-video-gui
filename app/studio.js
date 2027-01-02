'use strict';
const $=id=>document.getElementById(id),all=q=>Array.from(document.querySelectorAll(q));
const clone=o=>JSON.parse(JSON.stringify(o)),num=n=>String(n).padStart(2,'0'),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const tag=(type,txt,cls)=>{let e=document.createElement(type);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
const button=(text,fn,cls)=>{const e=tag('button',text,cls);e.onclick=fn;return e};
const optionList=(el,options,value)=>{el.replaceChildren();for(let [k,t] of Object.entries(options))el.add(new Option(t,k));el.value=value};
const url=(k,type='ref')=>'media?key='+encodeURIComponent(k)+'&type='+type;
const icons={
 cut:'M9 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M8 10l13 10 M8 15L21 4',
 undo:'M9 5 3 11l6 6M4 11h10q7 0 7 8',redo:'M15 5l6 6-6 6m5-6H10q-7 0-7 8',add:'M5 12h14M12 5v14',minus:'M4 12h16',
 trash:'M3 6h18M6 6l1 15h10l1-15M10 10v7m4 0v-7M9 6V3h6v3',copy:'M9 9h12v12H9zM6 15H3V3h12v3',
 save:'M4 3h12l5 5v13H4zM8 3v6h8V3M8 21v-8h9v8',keyboard:'M2 5h20v14H2zM6 9h.1m4 0h.1m4 0h.1m4 0h.1M6 12h.1m4 0h.1m4 0h.1m4 0h.1M8 15h8',
 play:'M7 4v16l13-8z',pause:'M7 5h3v14H7zm7 0h3v14h-3z',prev:'M5 5v14M19 5 8 12l11 7z',next:'M19 5v14M5 5l11 7-11 7z',first:'M3 5v14m9-13-7 6 7 6zm9 0-7 6 7 6z',
 magnet:'M4 4v10a8 8 0 0 0 16 0V4h-5v10a3 3 0 0 1-6 0V4zM4 9h5m6 0h5',loop:'M19 9l3-3-3-3M22 6H8q-5 0-5 6M5 15l-3 3 3 3m-3-3h14q5 0 5-6',
 speaker:'M3 9h4l6-5v16l-6-5H3zM16 9q3 3 0 6m3-9q6 6 0 12',muted:'M3 9h4l6-5v16l-6-5H3zM17 10l5 5m0-5-5 5',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',unlock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0',
 eye:'M2 12Q12-3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',hidden:'M2 12Q12-3 22 12Q12 27 2 12M3 3l18 18',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6'
};
function icon(el,key){
 el.querySelector('svg')?.remove();
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill',['play','pause'].includes(key)?'currentColor':'none');
 for(const [k,v] of Object.entries({stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round'}))svg.setAttribute(k,v);
 let path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',icons[key]);svg.append(path);el.prepend(svg);
 if(el.title)el.setAttribute('aria-label',el.title);return el
}
all('[data-icon]').forEach(e=>icon(e,e.dataset.icon));
const lanes={
 rea:['R',tr('REA 원본'),'#a7b9ce'],unit:['G',tr('생성 단위'),'#7ce0c4'],sketch:['D',tr('스케치'),'#edaa71'],video:['V1',tr('편집 영상'),'#60aef6'],cast:['C1',tr('배역'),'#bc99f8'],prop:['P1',tr('소품'),'#f6b967'],
 action:['M1',tr('동작'),'#f38dad'],key:['K1',tr('키프레임'),'#e4d579'],voice:['T1',tr('대사'),'#9fd4e7'],sound:['S1',tr('효과음'),'#82b9a4'],audio:['A1',tr('음원'),'#64d4b5']
};
const phases=['수정 요청','키프레임 대기','키프레임 확인','생성 대기','제작 완료','재작업'];
const laneFor=k=>({source:'action',why:'action',prompt:'action',picture:'key',endRef:'key',ref:'key',status:'key',clip:'video',gain:'audio',music:'audio'}[k]||k);
let D,P,version='',dirty=false,saved='',timer,rev=0,redo=[],past=[],last='',lastGroup='',lastAt=0;
let fps,N,head=0,R={a:0,b:1},selected='',active='video',bin='shots',tab='partial',snap=true,mode='out';
let px=1,wide=1,indent=148,drag=null,rate=0,runner,interval,playStart,started,muted=false,loop=false,stillTimer,requestId=0;
const board=$('board'),view=$('scroll'),v=$('video'),src=$('source'),sound=$('audio');
const uid=()=>crypto.randomUUID(),T=()=>P.timeline,items=()=>T().items,itemsIn=l=>items().filter(x=>x.l===l).sort((x,y)=>x.a-y.a);
const row=id=>items().find(x=>x.id===id),at=(l,f)=>items().find(x=>x.l===l&&x.a<=f&&f<x.b),blocked=l=>l==='rea'||l==='unit'||l==='sketch'||T().locks.includes(l),off=l=>T().off.includes(l);
const frame=s=>clamp(Math.round(s*fps),0,N),secs=f=>+(f/fps).toFixed(6);
// Round presentation only. Project and handoff boundaries stay in frames.
function rangeLabel({a,b}){
 if(Prefs.get('clock')==='frames'||b===a+1)return (b===a+1?a:a+'–'+(b-1))+' f';
 return secs(a).toFixed(2)+'–'+secs(b).toFixed(2)+' s'
}
function time(f,short=false){
 if(Prefs.get('clock')==='frames')return String(f);
 if(Prefs.get('clock')==='seconds')return (f/fps).toFixed(short?1:3)+'s';
 const base=Math.round(fps),sec=Math.floor(f/base),sub=f%base;return num(Math.floor(sec/60))+':'+num(sec%60)+(short?'':':'+num(sub))}
function shotAt(f){return D.shots.find(s=>s.a<=f&&s.b>f)||D.shots.at(-1)}
const crosses=(x,y)=>x.a<y.b&&y.a<x.b;
const snapshot=()=>JSON.stringify(P);
const clip=(l,a,b,extra={})=>({id:uid(),l,a,b,...(l==='key'?{approved:false,status:phases[0]}:{}),...(l==='audio'?{gain:100}:{}),...extra});
function piece(x,a,b){const r={...x,id:uid(),a,b};if('offset'in x)r.offset+=a-x.a;return r}
function erase(l,a,b){
 T().items=items().flatMap(x=>x.l!==l||x.b<=a||x.a>=b?[x]:[...(x.a<a?[piece(x,x.a,a)]:[]),...(x.b>b?[piece(x,b,x.b,b)]:[])])
}
function put(x){erase(x.l,x.a,x.b);items().push(x);return x}
function migrate(){
 if(P.timeline)return;
 P.timeline={version:1,items:[],off:[],locks:[],library:[]};
 for(let s of D.shots)items().push(clip('video',s.a,s.b,{offset:s.a}));
 items().push(clip('audio',0,N,{offset:0}));
 for(let c of P.cuts){
  const a=frame(c.start),b=frame(c.end);
  for(let k of ['cast','action','prop','voice','sound','source','why','picture','prompt','ref','endRef']){
   if(!c[k])continue;
   const l=laneFor(k);let x=at(l,a);if(!x)x=put(clip(l,a,b));x[k]=c[k];
   if(l==='key'){x.approved=c.approved;x.status=c.approved?phases[2]:phases[1]}
  }
  if(c.clip)put(clip('video',a,b,{clip:c.clip,offset:0,name:c.clipName}));
  if(c.music||c.gain!==100)put(clip('audio',a,b,{gain:c.gain,offset:c.music?0:a,music:c.music,name:c.musicName}))
 }
}
function syncSaveLabel(omissions){
 const unsaved=dirty||Sketch.hasDraft(),{missing,skipped}=omissions;
 const omitted=missing.length+skipped.length;
 $('status').textContent=($('save').dataset.transfer?tr($('save').dataset.transfer):$('save').dataset.saving?tr('처리 중'):unsaved?tr('● 저장 전'):version?tr('저장됨'):tr('로컬 작업'))+
  (omitted?' · '+tr('요청 제외')+' '+omitted:'');
 $('status').classList.toggle('dirty',unsaved)
}
function syncStatus(){
 Review.badge();
 Sketch.remix.delivery();
 syncSaveLabel(Sketch.remix.omissions());
 Workspace.history();$('undo').disabled=!past.length;$('redo').disabled=!redo.length;
 $('saveInfo').textContent=version?tr('최근 저장 ')+version.slice(9,11)+':'+version.slice(11,13):tr('로컬 프로젝트');
 $('foot').textContent=D.shots.length+tr('컷   ·   지시 ')+items().filter(x=>!['audio','video'].includes(x.l)).length+tr('개   ·   확인 ')+items().filter(x=>x.approved).length+tr('개')
}
function invalidate(r){for(let x of itemsIn('key'))if(!r||crosses(r,x)){x.approved=false;if(phases.slice(2,5).includes(x.status))x.status=phases[1]}}
function change(global=false,group=''){
 if(global)invalidate();
 const now=performance.now(),state=snapshot();
 if(state!==last){
  if(!group||group!==lastGroup||now-lastAt>850){
   past.push({value:last,order:++commandOrder,context:tab,name:group?tr(lanes[active]?.[1]||'장면'):tr('프로젝트')});
   Sketch.clearRedo()
  }
  if(past.length>70)past.shift();last=state;lastGroup=group;lastAt=now;redo=[];rev++
 }
 dirty=last!==saved;Sketch.updated();syncStatus();draw();library();syncMedia(true);promptView()
}
function restore(back){
 const from=back?past:redo,to=back?redo:past;if(!from.length)return;
 stop();const step=from.pop(),{resume,...entry}=step;
 to.push({...entry,value:last,...(back&&resume?{resume}:{})});last=step.value;P=JSON.parse(last);lastGroup='';dirty=last!==saved;
 if(Sketch.active()){
  inspectTab(step.context);general();cast();library();inspect();draw();syncStatus();Sketch.resumeHistory();return
 }
 const x=row(selected);if(x)R={a:x.a,b:x.b};else selected='';
 refresh();Sketch.updated();
 if(!back&&resume)return Sketch.resumeRedo(resume).catch(error)
}
function refresh(){
 optionList($('base'),D.bases,P.base);general();cast();library();inspect();draw();syncStatus();seek(head)
}
function loadState(p,initial=false){
 stop();Sketch.remix.reset();P=clone(p);P.sketches??=[];P.production??=clone(D.settings);migrate();P.cuts=[];T().library??=[];
 const first=D.shots[0];
 const edited=items().find(x=>x.l!=='video'&&x.l!=='audio');
 const sketch=P.sketches[0],focus=sketch||edited||first;
 head=sketch?.at??Math.floor((focus.a+focus.b)/2);R={a:focus.a,b:focus.b};
 active=sketch?'sketch':edited?.l||'video';selected=sketch?'':edited?.id||at('video',head)?.id||'';
 inspectTab('partial');
 if(initial)last=saved=snapshot();else{change();$('pages').close()}
 refresh();reveal()
}
$('undo').onclick=()=>runCommand(true);$('redo').onclick=()=>runCommand(false);
$('base').onchange=e=>{stop();P.base=e.target.value;change(true);inspect()};
// Menus and inspector tabs do not replace the working document.
all('nav button').forEach(b=>b.onclick=()=>{
 Sketch.pauseView();stop();
 all('#pages>section').forEach(e=>e.hidden=e.id!==b.dataset.page);
 if(b.dataset.page==='production')openProduction();
 if(!$('pages').open)$('pages').showModal();
 $('pages').scrollTop=0
});
$('closePages').onclick=()=>$('pages').close();
function setRange(a,b,l=active,id='',scroll=false){
 if(b<=a||a<0||b>N)return;
 selected=id;R={a,b};active=l;lastGroup='';
 inspect();draw();markLibrary(scroll)
}
function selectShot(s){
 if(Sketch.active())return Sketch.remix.navigate(Math.floor((s.a+s.b)/2));
 stop();if(tab!=='partial')inspectTab('edit');setRange(s.a,s.b,'video',at('video',s.a)?.a===s.a&&at('video',s.a)?.b===s.b?at('video',s.a).id:'',true);
 seek(Math.floor((s.a+s.b)/2));reveal()
}
function selectItem(x,jump=false){
 if(!x)return;
 setRange(x.a,x.b,x.l,x.id);
 if(jump){seek(Math.floor((x.a+x.b)/2));reveal()}
}
function canEdit(l){if(blocked(l)){notify(tr('잠긴 트랙입니다. 먼저 자물쇠를 해제하세요.'));return false}return true}
function applyRange(a,b,offset){
 if(!Number.isInteger(a)||!Number.isInteger(b))return inspect();
 let x=row(selected);
 if(b<=a||a<0||b>N){notify(tr('구간은 한 프레임 이상이어야 합니다.'));inspect();return}
 if(tab==='partial'){
  setRange(a,b,'video');if(head<a||head>=b)seek(a);reveal();return
 }
 if(!x){setRange(a,b);return}
 if(!canEdit(x.l))return inspect();
 if(itemsIn(x.l).some(y=>y.id!==x.id&&crosses(y,{a,b}))){notify(tr('같은 트랙의 다른 클립과 겹칩니다.'));return inspect()}
 if('offset'in x){
  const pos=offset??x.offset+a-x.a;
  if(pos<0||(!x.clip&&!x.music&&pos+b-a>N)){notify(tr('원본의 길이를 벗어납니다.'));return inspect()}
  x.offset=pos
 }
 invalidate(x);x.a=a;x.b=b;invalidate(x);selectItem(x);change()
}
function point(which){
 stop();
 const f=which==='a'?head:Math.min(N,head+1);
 const a=which==='a'?f:Math.min(R.a,f-1),b=which==='a'?Math.max(R.b,f+1):f;
 setRange(a,b,active)
}
$('start').onchange=e=>applyRange(frame(+e.target.value),R.b);
$('end').onchange=e=>applyRange(R.a,frame(+e.target.value));
$('inpoint').onclick=()=>point('a');$('outpoint').onclick=()=>point('b');
$('newRange').onclick=()=>selectShot(shotAt(head));
function target(){return row(selected)||at(active,head)}
function split(){
 let x=at(active,head)||target();if(!x||head<=x.a||head>=x.b)return notify(tr('분할할 클립 안에 재생 헤드를 놓으세요.'));
 if(!canEdit(x.l))return;stop();
 const r=piece(x,head,x.b);x.b=head;items().push(r);selectItem(r);change()
}
async function duplicate(){
 let x=target();if(!x||!canEdit(x.l))return;
 stop();let size=x.b-x.a,start=x.b;
 for(let other of itemsIn(x.l))if(other.b>start&&other.a<start+size)start=other.b;
 if(start+size>N){
  start=x.b;
  if(start+size>N)return notify(tr('뒤쪽에 복제할 공간이 없습니다.'));
  if(!await ask(tr('바로 뒤의 같은 트랙을 복제한 클립으로 덮어쓸까요?')))return
 }
 const y=put({...x,id:uid(),a:start,b:start+size});invalidate(y);selectItem(y,true);change()
}
function remove(){
 if(!timelineSelection())return;
 const x=row(selected);
 if(!x)return notify(tr('삭제할 블록을 먼저 선택하세요.'));
 if(!canEdit(x.l))return;
 T().items=items().filter(y=>y.id!==x.id);selected='';invalidate(x);change();inspect()
}
$('split').onclick=split;$('duplicate').onclick=duplicate;$('remove').onclick=remove;
const fields=['cast','prop','action','voice','sound'];
for(const k of fields){
 let label=tag('label'),dot=tag('i',undefined,'dot');dot.style.setProperty('--tone',lanes[k][2]);label.append(dot,lanes[k][1]);
 let input=tag(k==='action'?'textarea':'input');input.dataset.f=k;input.placeholder={cast:tr('배역 변경 또는 자료함에서 드래그'),prop:tr('바꿀 소품을 적어 주세요'),action:tr('동작과 표정, 움직임의 순서'),voice:tr('대사 변경'),sound:tr('효과음과 배경음 지시')}[k];label.append(input);$('fields').append(label)
}
const fieldNodes=all('[data-f]');
function inspectTab(name){
 $('inspectorTitle').textContent=tr(name==='partial'?'부분수정':'인스펙터');
 tab=name;Workspace.context(name);if(P)$('remove').disabled=!timelineSelection()||blocked(active);
 all('.pane').forEach(p=>p.hidden=p.id!==name);all('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===name));$('inspect').scrollTop=0
}
all('[data-tab]').forEach(b=>b.onclick=()=>{
 if(b.dataset.tab!==tab)Sketch.pauseView();
 inspectTab(b.dataset.tab)
});
function linked(l){return itemsIn(l).find(x=>crosses(x,R))}
function val(k){return linked(laneFor(k))?.[k]??''}
async function editField(k,value,castRef){
 const l=laneFor(k);if(!canEdit(l))return inspect();
 let x=linked(l);
 if(!x||x.a!==R.a||x.b!==R.b){
  if(itemsIn(l).filter(y=>crosses(y,R)).length>1&&!await ask(tr('선택한 {track} 블록을 하나로 합칠까요?').replace('{track}',lanes[l][1])))return inspect();
  x=put(x?{...x,id:uid(),...R}:clip(l,R.a,R.b))
 }
 x[k]=value;
 if(k==='cast'&&castRef)x.castRef=castRef;
 if(l==='key'&&k==='status')x.approved=phases.slice(2,5).includes(value)&&!!(x.ref||x.endRef);
 else if(!['voice','sound'].includes(l))invalidate(R);
 if(!x[l]&&!x.ref&&!x.endRef&&!x.picture&&!x.why&&!x.source&&!x.prompt&&(l!=='key'||k==='ref'||k==='endRef')){T().items=items().filter(y=>x!==y);selected=''}
 else selected=x.id;
 active=l;change(false,k+x.id);$('phase').value=val('status')||phases[0];return true
}
fieldNodes.forEach(el=>el.oninput=()=>editField(el.dataset.f,el.value));
function isCastPair(x){return Boolean(x.from.trim()&&x.to.trim())}
function promptView(){
 const points=D.rules.map(k=>tr(k)+' '+tr(P.rules[k].mode)+(P.rules[k].mode==='변경'?' '+P.rules[k].text:''));
 $('promptView').textContent=[D.bases[P.base]+' · '+secs(R.a)+'~'+secs(R.b)+tr('초'),points.join(' / '),...P.swaps.filter(isCastPair).map(x=>x.from+' → '+x.to),P.memo,...P.sketches.filter(x=>crosses(x,R)).map(x=>tr('스케치')+' '+x.at+'f · '+x.note),...Object.values(P.recipe?.sections||{}),
 ...items().filter(x=>!off(x.l)&&crosses(x,R)&&!['audio','video'].includes(x.l)).map(x=>[secs(Math.max(x.a,R.a))+'~'+secs(Math.min(x.b,R.b))+tr('초'),lanes[x.l][1],x[x.l],x.picture,x.prompt,x.why].filter(Boolean).join(' · '))].filter(Boolean).join('\n')
}
function inspect(){
 const shots=D.shots.filter(s=>crosses(s,R));
 $('shotid').textContent='CUT '+num(shots[0]?.id||1)+(shots.length>1?' – '+num(shots.at(-1).id):'');
 $('title').textContent=shots.length===1?shots[0].title:shots.length+tr('개 컷 선택');$('length').textContent=secs(R.b-R.a).toFixed(3)+' s';
 $('start').value=+secs(R.a).toFixed(3);$('end').value=+secs(R.b).toFixed(3);
 for(const el of fieldNodes){const k=el.dataset.f;el.value=val(k);el.disabled=blocked(laneFor(k))}
 $('analysis').textContent=shots.map(s=>num(s.id)+' · '+s.title+'\n'+s.seen+'\n'+s.camera).join('\n\n');
 renderDetails(shots);
 $('prior').replaceChildren();
 for(const x of D.adapt)if(x.at!=null&&frame(x.at)>=R.a&&frame(x.at)<R.b){
  $('prior').append(tag('p',x.at+tr('초 · ')+x.now),button(tr('동작 지시 불러오기'),async()=>{if(!await editField('action',x.now))return;await editField('source',x.source||'');await editField('why',x.why||'');inspect();inspectTab('edit')}))
 }
 $('gain').value=val('gain')===''?0:val('gain');$('gainLabel').textContent=$('gain').value+'%';
 for(const [l,k] of [['video','clip'],['audio','music']]){
  let x=linked(l);
  $(k+'Note').textContent=!x?tr('빈 구간'):x[k]?x.name||x[k].slice(0,8):D.bases[P.base]
 }
 Sketch.list();Workspace.outline();$('phase').value=val('status')||phases[0];gallery();promptView()
}
optionList($('phase'),Object.fromEntries(phases.map(x=>[x,tr(x)])),phases[0]);
$('phase').onchange=e=>{
 if(phases.slice(2,5).includes(e.target.value)&&!val('ref')&&!val('endRef')){notify(tr('이 상태에는 참조 이미지가 필요합니다.'));return inspect()}
 editField('status',e.target.value)
};
$('copy').onclick=()=>copy($('promptView').textContent);
function assets(){
 const map=new Map(Object.entries(D.refs).map(([key,name])=>[key,{key,name,type:'ref'}]));
 for(const s of P.swaps)if(s.ref&&!map.has(s.ref))map.set(s.ref,{key:s.ref,name:s.to.trim()||s.from.trim()||tr('배역 참조 이미지'),type:'ref'});
 for(let r of T().library)map.set(r.key,r);
 for(let x of items())for(let type of ['ref','endRef','clip','music'])if(x[type]&&!map.has(x[type]))map.set(x[type],{type:type==='endRef'?'ref':type,key:x[type],name:x.name||lanes[x.l][1]});
 return [...map.values()]
}
let frameSlot='ref';
function gallery(){
 const ref=val(frameSlot);updatePair();
 $('gallery').replaceChildren(...assets().filter(r=>r.type==='ref').map(r=>{
  const b=button('',()=>useAsset(r,'key'),r.key===ref?'on':'');const im=tag('img');im.src=url(r.key);im.alt=r.name;b.append(im,tag('span',r.name.slice(0,11)));return b
 }));
 $('viewRef').disabled=$('clearRef').disabled=!ref;
 if(mode==='ref')showStill()
}
async function useAsset(r,l){
 if(!canEdit(l))return;
 if(Sketch.active()&&!await Sketch.settle())return;
 if(l==='cast'){
  const swap=P.swaps.find(x=>x.ref===r.key&&isCastPair(x));await editField('cast',swap?swap.from+' → '+swap.to:r.name,r.key);
  inspectTab('edit')
 }else if(l==='key'){
  if(!await editField(frameSlot,r.key))return;await editField('status',phases[1]);inspectTab('key')
 }else{
  const x=put(clip(l,R.a,R.b,{offset:0,[r.type]:r.key,name:r.name}));selectItem(x);change();inspectTab('io')
 }
 inspect()
}
function importFile(type,apply=false){
 const project=P,start=R.a,end=R.b;
 attach(type,(key,name)=>{
  if(P!==project)return;
  const r={type,key,name};if(!T().library.some(x=>x.key===key))T().library.push(r);
  change();if(apply&&R.a===start&&R.b===end)useAsset(r,{clip:'video',music:'audio',ref:'key'}[type]);
  else{libraryTab('assets');gallery();notify(tr('자료함에 추가했습니다.'))}
 })
}
$('selectRef').onclick=()=>importFile('ref',true);
$('viewRef').onclick=()=>zoom(url(val(frameSlot)),tr('참조 이미지'));
$('clearRef').onclick=async()=>{await editField(frameSlot,'');inspect()};
for(let [l,k] of [['video','clip'],['audio','music']]){
 $(k).onclick=()=>importFile(k,true);
 $(k==='clip'?'deleteClip':'deleteMusic').onclick=()=>{
  if(!canEdit(l))return;
  const x=put(clip(l,R.a,R.b,{offset:R.a}));selectItem(x);change()
 }
}
$('gain').oninput=e=>{
 if(!canEdit('audio'))return inspect();
 const gain=+e.target.value;let x=linked('audio');
 if(!x||x.a!==R.a||x.b!==R.b){
  if(x&&(x.a>R.a||x.b<R.b)){notify(tr('한 음원 클립 안에서 구간을 정하세요.'));return inspect()}
  x=put(x?piece(x,R.a,R.b):clip('audio',R.a,R.b,{offset:R.a}))
 }
 x.gain=gain;active='audio';selected=x.id;$('gainLabel').textContent=gain+'%';change(false,'gain'+x.id)
};
async function render(part){
 stop();$('renderStatus').textContent=tr('조립 및 검수 중…');$('assemble').disabled=$('cut').disabled=true;
 try{
 const r=await api('render',{state:P,span:part?[secs(R.a),secs(R.b)]:null});
 renderSignals(r.signals);
 $('renderStatus').textContent=(r.signals?.status==='pass'?tr('검수 통과 · '):tr('검토 필요')+' · ')+r.frames+tr('프레임 · renders/')+r.file;
 zoom('preview?key='+encodeURIComponent(r.file),r.file,true);return r
 }catch(e){$('renderStatus').textContent=tr('처리 중단');error(e)}finally{$('assemble').disabled=$('cut').disabled=false}
}
$('cut').onclick=()=>render(true);$('assemble').onclick=()=>render(false);
function markLibrary(scroll){
 all('#library [data-shot]').forEach(el=>el.classList.toggle('active',crosses(D.shots[el.dataset.shot-1],R)));
 if(scroll)$('library').querySelector('.active')?.scrollIntoView({block:'nearest'})
}
function shortName(x){
 return x.name||x[x.l]||x.prompt||x.picture||tr(x.status)||(x.l==='video'?shotAt(x.offset).title:x.l==='audio'?D.bases[P.base]+' · '+x.gain+'%':lanes[x.l][1])
}
function library(){
 const box=$('library'),query=$('search').value.toLowerCase(),nodes=[];
 function entry(name,note,src,fn){
  if(!(name+' '+note).toLowerCase().includes(query))return;
  const b=button('',fn);b.title=name;
  if(src){let im=tag('img');im.src=src;im.loading='lazy';im.draggable=false;im.alt='';b.append(im)}
  const text=tag('div',name);text.append(tag('time',note));b.append(text);nodes.push(b);return b
 }
 if(bin==='shots'){
  for(const s of D.shots){
   const b=entry(s.title,num(s.id)+'  '+time(s.a,true),url('s'+s.id),async()=>{if(await Sketch.settle()){selectShot(s);inspectTab('edit')}});
   if(!b)continue;b.dataset.shot=s.id;b.id='shot-'+s.id;
   const hit=items().find(x=>crosses(s,x)&&!['video','audio'].includes(x.l));
   if(hit){let d=tag('i',undefined,'dot');d.style.setProperty('--tone',lanes[hit.l][2]);b.append(d)}
  }
 }else if(bin==='assets'){
  for(const r of assets()){
   const b=entry(r.name,{ref:tr('참조 이미지'),clip:tr('영상'),music:tr('음원')}[r.type],r.type==='ref'?url(r.key):'',()=>useAsset(r,{ref:'key',clip:'video',music:'audio'}[r.type]));
   if(b&&window.__REA_DESKTOP__)assetDrag(b,r);
   else if(b){b.draggable=true;b.ondragstart=e=>e.dataTransfer.setData('text/plain',r.key)}
  }
 }else{
  for(const x of [...items()].sort((x,y)=>x.a-y.a)){
   if((x.l==='audio'||x.l==='video')&&!x.music&&!x.clip&&x.offset===x.a&&(x.gain??100)===100)continue;
   entry(shortName(x),lanes[x.l][1]+' · '+time(x.a),x.ref?url(x.ref):'',async()=>{if(await Sketch.settle()){selectItem(x,true);inspectTab(tabFor(x.l))}})
  }
 }
 $('counter').textContent=nodes.length;
 box.replaceChildren(...(nodes.length?nodes:[tag('small',bin==='edits'?tr('추가된 수정 지시가 없습니다.'):tr('표시할 항목이 없습니다.'))]));markLibrary(false)
}
function libraryTab(k){bin=k;$('search').value='';$('search').placeholder=k==='shots'?tr('컷 이름 또는 번호 검색'):tr('이름 검색');all('[data-bin]').forEach(b=>b.classList.toggle('on',b.dataset.bin===bin));library()}
all('[data-bin]').forEach(b=>b.onclick=()=>libraryTab(b.dataset.bin));$('search').oninput=library;
function showStill(){
 let k=val(frameSlot)||val('ref')||val('endRef')||assets().find(r=>r.type==='ref')?.key;
 if(k){$('refPic').src=url(k);$('still').querySelector('span').textContent=val(frameSlot)?tr('선택한 참조 이미지'):tr('자료함 미리보기')}
 else $('refPic').removeAttribute('src')
}
function monitorMode(k){
 if(k==='ref'&&!assets().some(r=>r.type==='ref'))return notify(tr('자료함에 참조 이미지를 추가하세요.'));
 mode=k;$('stage').dataset.mode=k;$('mix').hidden=!['wipe','mix'].includes(k);$('still').hidden=k!=='ref';
 $('videoView').value=k;if(k==='ref')showStill();
 syncMedia(true)
}
$('videoView').onchange=e=>{monitorMode(e.target.value);$('videoView').value=mode;e.target.blur()};
$('mix').oninput=e=>$('stage').style.setProperty('--mix',e.target.value+'%');
$('fullscreen').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('monitor').requestFullscreen?.();
let audioContext, volumeNode;
function enableGain(){
 if(!window.AudioContext)return;
 try{
  if(!audioContext){
   audioContext=new AudioContext();
   volumeNode=audioContext.createGain();
   audioContext.createMediaElementSource(sound).connect(volumeNode).connect(audioContext.destination)
  }
  if(audioContext.state==='suspended')audioContext.resume()
 }catch{volumeNode=null}
}
function stop(){
 rate=0;cancelAnimationFrame(runner);
 for(const el of [src,v,sound])el.pause();
 icon($('play'),'play')
}
function position(el,key,timeSec,force){
 if(el.dataset.key!==key){
  el.dataset.key=key;el.src=key;el.load();force=true
 }
 el._target=timeSec;
 if(el.readyState===0)return;
 const t=Math.min(timeSec,Math.max(0,el.duration-.01));
 if(force||rate<=0||Math.abs(el.currentTime-t)>.095){
  if(Math.abs(el.currentTime-t)>.0002)el.currentTime=t
 }
 if(rate>0&&timeSec<el.duration){
  el.playbackRate=rate;
  if(el.paused&&!el.ended)el.play().catch(()=>{})
 }else if(!el.paused)el.pause()
}
for(const el of [v,src,sound])el.onloadedmetadata=()=>position(el,el.dataset.key,el._target,true);
src.onerror=()=>{src.hidden=true;$('fallback').hidden=false;syncMedia(true)};
v.onerror=()=>notify(tr('편집 영상 코덱을 이 브라우저에서 재생할 수 없습니다.'));
function syncMedia(force=false){
 const picture=off('video')?null:at('video',head),audio=off('audio')?null:at('audio',head);
 const t=secs(head+.25);
 if(!src.hidden)position(src,url('original'),t,force);
 else if(force||head%10===0){clearTimeout(stillTimer);stillTimer=setTimeout(()=>$('fallback').src='frame?t='+t,65)}
 v.style.visibility=picture?'visible':'hidden';
 if(picture)position(v,picture.clip?url(picture.clip,'clip'):url(P.base),secs(picture.offset+head-picture.a+.25),force);
 else v.pause();
 if(audio&&!muted&&rate>=0&&audio.gain){
  if(volumeNode){sound.volume=1;volumeNode.gain.value=audio.gain/100}else sound.volume=Math.min(1,audio.gain/100);position(sound,audio.music?url(audio.music,'music'):url(P.base),secs(audio.offset+head-audio.a),force)
 }else sound.pause();
 $('videoLabel').textContent=picture?(picture.name||D.bases[P.base]):tr('빈 화면');
 $('clock').textContent=time(head);placeNeedle();
 if(!Sketch.active()){
  $('rmPrev').disabled=!P.sketches.some(s=>s.at<head);
  $('rmNext').disabled=!P.sketches.some(s=>s.at>head)
 }
}
function seek(f){stop();head=clamp(Math.round(f),0,N-1);syncMedia(true)}
function play(speed=1,range=false){
 stop();enableGain();interval=(range||loop)?{...R}:{a:0,b:N};
 if(head<interval.a||head>=interval.b||(speed>0&&head===interval.b-1)||(speed<0&&head===interval.a))head=speed<0?interval.b-1:interval.a;
 playStart=head;rate=speed;started=performance.now();icon($('play'),'pause');syncMedia(true);
 function tick(now){
  if(!rate)return;
  let f=playStart+Math.trunc((now-started)*fps*rate/1000);
  if(f>=interval.b||f<interval.a){
   if(!loop){seek(rate>0?interval.b-1:interval.a);return}
   f=playStart=rate>0?interval.a:interval.b-1;started=now
  }
  if(head!==f){head=f;syncMedia();reveal(false)}
  runner=requestAnimationFrame(tick)
 }
 runner=requestAnimationFrame(tick)
}
$('play').onclick=()=>rate?stop():play();$('rangePlay').onclick=()=>{seek(R.a);play(1,true)};
$('prev').onclick=()=>{seek(head-1);reveal()};$('next').onclick=()=>{seek(head+1);reveal()};
$('home').onclick=()=>{seek(0);reveal()};
$('mute').onclick=()=>{muted=!muted;icon($('mute'),muted?'muted':'speaker');syncMedia(true)};
$('loop').onclick=()=>{$('loop').classList.toggle('on',loop=!loop)};
const waves=new Map();
function waveform(el,x){
 const key=x.music||P.base;
 if(!waves.has(key))waves.set(key,api('wave?key='+encodeURIComponent(key)).catch(()=>null));
 waves.get(key).then(data=>{
  if(!el.isConnected||!data?.samples?.length)return;
  const canvas=tag('canvas');el.prepend(canvas);
  const ctx=canvas.getContext('2d'),w=canvas.width=Math.min(Math.ceil(el.clientWidth*1.5),15000),h=canvas.height=64;
  ctx.fillStyle='#80e7bf';
  for(let i=0;i<w;i+=2){
   const pos=secs(x.offset+i/w*(x.b-x.a));
   const level=data.samples[Math.floor(pos/data.duration*data.samples.length)]||0;
   const amplitude=clamp(level*.44*x.gain/100,1,31);
   ctx.fillRect(i,32-amplitude,1.6,amplitude*2)
  }
 })
}
function geom(el,a,b){el.style.left=(a*px)+'px';el.style.width=Math.max(1,(b-a)*px)+'px'}
function placeNeedle(){
 const e=$('needle');if(!e)return;
 e.style.left=indent+px*head+'px';e.hidden=head*px<view.scrollLeft-.5
}
function reveal(center=true){
 const w=view.clientWidth-indent,x=head*px-view.scrollLeft;
 if(x<0||x>w-1)view.scrollLeft=head*px-w*(center?.5:.1)
}
function draw(){
 if(!P)return;
 indent=parseFloat(getComputedStyle(document.body).getPropertyValue('--head'));
 wide=Math.max(1,view.clientWidth-indent-1)*2**Number($('scale').value);
 px=wide/N;board.style.width=wide+indent+'px';
 const rails=[];
 function lane(l,name,cls=''){
  const e=tag('div',undefined,'lane '+cls),h=tag('div',undefined,'laneHead'),r=tag('div',undefined,'rail');
  h.textContent=name;r.dataset.l=l;if(l!=='remix')r.id='track-'+l;e.append(h,r);rails.push(e);return [e,h,r]
 }
 const [ruler,legend,scale]=lane('ruler',tr('타임라인'),'ruler');legend.id='rulerTime';scale.title=tr('클릭으로 프레임 선택 · 드래그로 구간 지정 · Shift로 탐색');legend.textContent=tr('구간 드래그');
 const step=[1,2,5,10,15].concat([1,2,5,10,15,30,60,120,300,600,1200,3600].map(n=>Math.round(n*fps))).find(n=>n*px>69)||Math.ceil(N/8);
 board.style.setProperty('--tick',step*px+'px');
 for(let f=0;f<N;f+=step){
  const t=tag('span',time(f,step>=Math.round(fps)),'tick');t.style.left=f*px+'px';scale.append(t)
 }
 const rem=Sketch.active()?Sketch.remix:null;
 const span=rem?rem.range():R;
 const mark=tag('div',undefined,'mark');geom(mark,span.a,span.b);scale.append(mark);
 if(rem&&rem.focused())rem.handles(mark);
 for(const [l,[code,name,tone]] of Object.entries(lanes)){
  // The filmstrip uses the same frame transform and scroll position as the full timeline.
  if(Sketch.remix.focused()&&l!=='rea')continue;
  if(rem&&l==='sketch'){rem.tracks(lane);continue}
  if(l!=='rea'&&folded&&l!==active&&!blocked(l)&&!off(l)&&!itemsIn(l).length)continue;
  if(folded&&l==='unit'&&!D.units.length)continue;
  if(!rem&&folded&&l==='sketch'&&!P.sketches.length&&l!==active)continue;
  const [e,h,r]=lane(l,'',l==='audio'?'wave':['rea','video'].includes(l)?'big':'');
  if(Sketch.remix.focused()&&l==='rea')e.classList.add('rmStrip');
  e.style.setProperty('--tone',tone);
  e.classList.toggle('locked',blocked(l));e.classList.toggle('disabled',off(l));e.classList.toggle('chosen',active===l);
  const trackLabel=tag('span',name,'grow');trackLabel.title=name;
  h.append(tag('span',code,'code'),trackLabel);
  if(l==='sketch'){Sketch.lane(e,h,r);continue}
  if(l==='unit'){
   h.append(icon(tag('span'),'lock'));
   for(const u of D.units){
    const b=tag('div',u.id,'block unitBlock');geom(b,u.a,u.b);b.dataset.unit=u.id;b.id='unit-'+u.id;
    b.title=unitTitle(u);b.classList.toggle('related',crosses(u,R));r.append(b)
   }
   continue
  }
  if(l==='rea'){h.append(icon(tag('span'),'lock'))}
  else{
   for(const [k,label,glyph] of [['locks',tr('잠금'),blocked(l)?'lock':'unlock'],['off',l==='audio'?tr('음소거'):tr('적용 제외'),l==='audio'?(off(l)?'muted':'speaker'):(off(l)?'hidden':'eye')]]){
    const b=button('',()=>{const a=T()[k];if(a.includes(l))a.splice(a.indexOf(l),1);else a.push(l);change();inspect()},T()[k].includes(l)?'on':'');b.title=name+' '+label;b.dataset.toggle=k;h.append(icon(b,glyph))
   }
  }
  for(const x of (l==='rea'?D.shots:itemsIn(l))){
   const el=tag('div',undefined,'block');geom(el,x.a,x.b);el.dataset.id=x.id;el.id='block-'+l+'-'+x.id;
   const title=l==='rea'?num(x.id)+' '+x.title:shortName(x);
   el.title=title+' · '+time(x.a)+' – '+time(x.b);
   if(Prefs.get('thumbs')&&(l==='rea'&&(x.b-x.a)*px>15||x.ref||x.endRef||x.castRef)){
    let img=tag('img');img.src=url(x.ref||x.endRef||x.castRef||'s'+x.id);img.draggable=false;img.loading='lazy';img.alt='';el.append(img)
   }
   if(l==='video'&&!x.clip){
    const s=shotAt(x.offset);
    el.append(tag('span',num(s.id)+'  '+s.title))
   }else el.append(tag('span',title));
   if(l==='audio'&&Prefs.get('wave'))waveform(el,x);
   if(l!=='rea'){
    if(selected===x.id)el.classList.add('sel');
    if(!blocked(l))el.append(tag('i',undefined,'edge left'),tag('i',undefined,'edge right'))
   }
   r.append(el)
  }
 }
 if(!rem&&Sketch.remix.focused())Sketch.markers(scale);
 if(rem)for(const lane of rails)if(!lane.matches('.rmLane,.ruler'))lane.querySelector('.laneHead').inert=true;
 const n=tag('div');n.id='needle';n.append(tag('i'));
 const band=tag('div');band.id='band';geom(band,span.a,span.b);band.style.left=indent+span.a*px+'px';
 board.replaceChildren(...rails,band,n);placeNeedle();
 $('focusText').textContent=(rem?tr('부분수정'):lanes[active][1])+'   ·   '+time(span.a)+' – '+time(span.b);
 $('remove').disabled=!timelineSelection()||blocked(active)
}
const windowDraw=draw;
let folded=false;
$('foldTracks').onclick=()=>{
 folded=!folded;foldLabel();draw()
};
function foldLabel(){
 const b=$('foldTracks');b.classList.toggle('on',folded);b.setAttribute('aria-pressed',String(folded));
 b.textContent=tr(folded?'빈 트랙 펼치기':'빈 트랙 접기')
};
function magnify(value){
 const rel=px*head-view.scrollLeft;
 $('scale').value=clamp(+value,0,7);draw();
 view.scrollLeft=px*head-clamp(rel,0,view.clientWidth-indent);reveal()
}
$('scale').oninput=e=>magnify(e.target.value);$('more').onclick=()=>magnify(+$('scale').value+.5);$('less').onclick=()=>magnify(+$('scale').value-.5);$('fit').onclick=()=>magnify(0);
$('snap').onclick=()=>$('snap').classList.toggle('on',snap=!snap);
view.onscroll=placeNeedle;
view.onwheel=e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();magnify(+$('scale').value-e.deltaY*.008*(Prefs.get('reverse')?-1:1))}};
new ResizeObserver(()=>{if(P&&!drag)draw()}).observe(view);
$('divider').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);e.target.onpointermove=ev=>document.body.style.setProperty('--tl',clamp(innerHeight-ev.clientY,150,Math.max(160,innerHeight-305))+'px');e.target.onlostpointercapture=()=>e.target.onpointermove=null};
// Use the drawn ruler as the coordinate system. Keep the transform stable
// across focus changes, WebKit scroll anchoring and a rail being redrawn.
function timeAxis(){
 const rect=board.querySelector('.ruler .rail').getBoundingClientRect();
 return {left:rect.left,width:rect.width||wide}
}
function pointer(e,axis=timeAxis()){
 return clamp(Math.round((e.clientX-axis.left)*N/axis.width),0,N)
}
function dragSpan(d,e){
 const f=pointer(e,d.axis);
 if(Math.abs(e.clientX-d.client)<3&&!d.next)return;
 const a=Math.min(d.origin,f,N-1),b=Math.max(a+1,d.origin,f);
 d.next=[a,b];geom(d.ghost,a,b);
 $('focusText').textContent=secs(a).toFixed(3)+' – '+secs(b).toFixed(3)+' s'
}
function rulerGesture(e,rail){
 const axis=timeAxis(),origin=pointer(e,axis),ghost=tag('div',undefined,'ghost');
 rail.append(ghost);
 return {axis,origin,client:e.clientX,ghost,type:'span'}
}

function aligned(n,exclude,disable){
 if(!snap||disable)return n;
 let best=n,d=Prefs.get('tolerance')/px;
 const candidates=[head,...D.shots.flatMap(x=>[x.a,x.b]),...items().filter(y=>y.id!==exclude).flatMap(y=>[y.a,y.b])];
 for(const f of candidates)if(Math.abs(f-n)<d){d=Math.abs(f-n);best=f}
 return best
}
function tabFor(l){return ({key:'key',video:'io',audio:'io',rea:'rea'})[l]||'edit'}
function editTrack(l){
 if(!canEdit(l))return;
 active=l;inspectTab(tabFor(l));draw();
 const input=document.querySelector('[data-f="'+l+'"]');
 if(input)input.focus({preventScroll:true})
}
board.onpointerdown=e=>{
 if(Sketch.active())return Sketch.remix.pointerDown(e);
 if(e.button!==0)return;
 const rail=e.target.closest('.rail');if(!rail)return;
 stop();e.preventDefault();document.activeElement?.blur();
 const l=rail.dataset.l,f=Math.min(N-1,pointer(e)),el=e.target.closest('.block');
 if(e.target.dataset.ref){zoom(url(e.target.dataset.ref),e.target.title);return}
 if(l==='sketch'){Sketch.open(e.target.closest('[data-sketch]')?.dataset.sketch,f);return}
 if(l==='unit'){const u=D.units.find(x=>x.a<=f&&f<x.b);if(u)selectUnit(u);return}
 if(e.target.dataset.sketch){Sketch.open(e.target.dataset.sketch);return}
 if(l==='ruler'||l==='rea'&&Sketch.remix.focused()){
  drag=e.shiftKey?{type:'seek',axis:timeAxis()}:rulerGesture(e,rail);
  if(e.shiftKey)seek(f);
  board.setPointerCapture(e.pointerId);return
 }
 const x=el&&l!=='rea'?row(el.dataset.id):null;
 const type=l==='rea'||blocked(l)?'read':!x?'range':e.target.classList.contains('left')?'left':e.target.classList.contains('right')?'right':'move';
 drag={type,l,rail,x,axis:timeAxis(),origin:f,client:e.clientX,el,ghost:tag('div',undefined,'ghost')};
 board.setPointerCapture(e.pointerId)
};
board.onpointermove=e=>{
 const d=drag;if(!d)return;
 if(d.type==='span'){dragSpan(d,e);return}
 const f=pointer(e,d.axis);
 if(d.type==='seek'){seek(Math.min(N-1,f));return}
 if(d.type==='read'||!d.moved&&Math.abs(e.clientX-d.client)<4)return;
 d.moved=true;const x=d.x;
 const near=n=>aligned(n,x?.id,e.altKey);
 let a=x?.a,b=x?.b;
 if(d.type==='range'){
  a=near(Math.min(f,d.origin));b=near(Math.max(f,d.origin));if(a>=b){a=Math.min(a,N-1);b=a+1}
 }else if(d.type==='left')a=clamp(near(f),0,b-1);
 else if(d.type==='right')b=clamp(near(f),a+1,N);
 else{
  let delta=f-d.origin;const size=b-a;
  let left=near(a+delta),right=near(b+delta);
  if(left===a+delta&&right!==b+delta)left=right-size;
  a=clamp(left,0,N-size);b=a+size
 }
 d.a=a;d.b=b;geom(d.ghost,a,b);d.rail.append(d.ghost);
 $('focusText').textContent=time(a)+' – '+time(b)+' · '+(b-a)+'f'
};
board.onpointercancel=()=>{drag=null;draw()};
board.onpointerup=e=>{
 const d=drag;drag=null;if(!d||d.type==='seek')return;
 if(d.type==='span'){
  dragSpan(d,e);d.ghost.remove();
  if(!d.next){
   seek(d.origin);
   if(tab==='partial'&&(head<R.a||head>=R.b)){const x=shotAt(head);setRange(x.a,x.b,'video')}
   return
  }
  const [a,b]=d.next;
  setRange(a,b,'video');seek(head>=a&&head<b?head:Math.floor((a+b-1)/2));return
 }
 const {x,l,a,b,origin}=d;
 d.ghost?.remove();
 if(d.moved){
  if(!x){setRange(a,b,l);seek(a);editTrack(l)}
  else{active=l;selected=x.id;R={a:x.a,b:x.b};applyRange(a,b,d.type==='move'?x.offset:undefined);draw();seek(d.type==='right'?R.b-1:R.a)}
  return
 }
 seek(origin);
 if(l==='rea'){const s=shotAt(origin);setRange(s.a,s.b,'rea','',true);if(tab!=='partial')inspectTab('rea')}
 else if(x){selectItem(x);inspectTab(l==='video'?'edit':tabFor(l))}
 else{const s=shotAt(origin);setRange(s.a,s.b,l);editTrack(l)}
};
board.ondblclick=e=>{if(Sketch.active())return;const l=e.target.closest('.rail')?.dataset.l;if(l&&l!=='ruler'&&l!=='rea'&&l!=='unit'&&l!=='sketch')editTrack(l)};
function menuAt(x,y,entries){
 const menu=$('menu');menu.hidden=false;
 menu.replaceChildren(...entries.map(([name,fn])=>button(name,()=>{menu.hidden=true;fn()})));
 menu.style.left=clamp(x,4,innerWidth-menu.offsetWidth-6)+'px';menu.style.top=clamp(y,4,innerHeight-menu.offsetHeight-6)+'px'
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#menu'))$('menu').hidden=true});
board.oncontextmenu=e=>{
 if(Sketch.active()){e.preventDefault();return}
 const r=e.target.closest('.rail');if(!r)return;e.preventDefault();stop();
 const f=Math.min(pointer(e),N-1),l=r.dataset.l;
 const x=at(l,f);
 if(x&&e.target.closest('.block'))selectItem(x);
 else if(f<R.a||f>=R.b){let s=shotAt(f);setRange(s.a,s.b,'video')}
 seek(f);
 menuAt(e.clientX,e.clientY,[...['cast','prop','action','key','voice','sound','audio'].map(k=>[lanes[k][1]+tr(' 편집'),()=>editTrack(k)]),...(x? [[tr('분할   ⌘B'),split],[tr('복제   ⌘D'),duplicate],[tr('삭제   ⌫'),remove]]:[])])
};
$('importMedia').onclick=e=>menuAt(e.clientX,e.clientY,[[tr('참조 이미지'),()=>importFile('ref')],[tr('대체 영상'),()=>importFile('clip')],[tr('오디오'),()=>importFile('music')]]);
// The native file handler can consume HTML drag events. Keep timeline
// drags inside the WebView using the same pointer model as clip trimming.
function assetDrag(el,asset){
 let start,ghost;
 const click=el.onclick;
 el.onpointerdown=e=>{
  if(e.button!==0)return;
  start=e;el.setPointerCapture(e.pointerId)
 };
 el.onpointermove=e=>{
  if(!start)return;
  if(!ghost){
   if(Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)<5)return;
   ghost=tag('div',asset.name,'assetGhost');document.body.append(ghost)
  }
  ghost.style.transform='translate('+(e.clientX+12)+'px,'+(e.clientY+10)+'px)'
 };
 el.onpointerup=e=>{
  if(!ghost){start=null;return}
  const rail=document.elementFromPoint(e.clientX,e.clientY)?.closest('.rail');
  el.onclick=null;
  setTimeout(()=>el.onclick=click,0);
  el.onpointercancel();
  if(rail)dropAsset(e,rail.dataset.l,asset)
 };
 el.onpointercancel=el.onlostpointercapture=()=>{ghost?.remove();ghost=null;start=null}
}
board.ondragover=e=>e.preventDefault();
board.ondrop=e=>{
 e.preventDefault();
 const r=assets().find(x=>x.key===e.dataTransfer.getData('text/plain'));
 if(r)dropAsset(e,e.target.closest('.rail')?.dataset.l,r)
};
function dropAsset(e,l,r){
 if(Sketch.active())return;
 if(!({ref:['key','cast'],clip:['video'],music:['audio']})[r.type].includes(l))return notify(tr('이미지는 배역·키프레임, 영상은 편집 영상, 음원은 음원 트랙에 놓으세요.'));
 const f=pointer(e);if(f<R.a||f>=R.b){const s=shotAt(f);setRange(s.a,s.b,l)}
 useAsset(r,l)
};
const hotkeys=[['D',tr('펜')],['Enter',tr('지시 작성')],['[ ] · '+(isMac?'⌥':'Alt')+' ↕',tr('펜 굵기')],['Space',tr('재생 / 정지')],['←  →',tr('이전 / 다음 프레임')],['J  K  L',tr('역방향 / 정지 / 정방향')],[tr('J·L 반복'),tr('최대 4배속')],['I  O',tr('구간 시작 / 마지막 프레임')],['/',tr('선택 구간 재생')],['⌘ B',tr('재생 헤드에서 분할')],['⌘ D',tr('선택 블록 복제')],['Delete / ⌫',tr('선택 블록 삭제')],['⌘ Z',tr('실행 취소')],['⇧ ⌘ Z',tr('다시 실행')],['⌘ S',tr('버전 저장')],['+  −',tr('타임라인 확대 / 축소')],['0',tr('타임라인 전체 보기')],['S',tr('경계에 맞추기')],[tr('⌥ 드래그'),tr('맞추기 일시 해제')]];
$('help').onclick=()=>{
 stop();$('modalTitle').textContent=tr('편집 단축키');const grid=tag('div',undefined,'keys');
 for(const [k,label] of Object.keys(Prefs.get('keys')).length?[...Prefs.bindings(),hotkeys[2],hotkeys[6],hotkeys.at(-1)]:hotkeys){let row=tag('div',undefined,'row');row.append(tag('kbd',tr(k)),tag('span',label));grid.append(row)}
 const hint=tag('p',tr('빈 줄을 드래그해 적용 범위를 선택합니다. 블록의 가운데를 끌면 이동하고 양끝을 끌면 길이를 바꿉니다. 같은 줄에서는 겹칠 수 없습니다. 눈을 끄면 해당 트랙은 저장 지시와 조립에서 제외됩니다.'),'notice');
 hint.style.marginTop='15px';$('media').replaceChildren(grid,hint);$('dialog').showModal()
};
function timelineSelection(){
 return !Sketch.active()&&!Sketch.remix.focused()&&tab!=='partial'&&!!selected&&!!row(selected)
}
function timelineKey(e,raw){
 const k=e.code,cmd=e.metaKey||e.ctrlKey;
 const actions=cmd?{KeyB:split,KeyD:duplicate,KeyZ:()=>restore(!e.shiftKey),KeyY:()=>restore(false)}:{
  Space:()=>$('play').click(),ArrowLeft:()=>$('prev').click(),ArrowRight:()=>$('next').click(),
  KeyD:()=>Sketch.pen(),KeyK:stop,KeyJ:()=>play(rate<0?Math.max(-4,rate*2):-1),KeyL:()=>play(rate>0?Math.min(4,rate*2):1),
  KeyI:()=>point('a'),KeyO:()=>point('b'),KeyS:()=>$('snap').click(),Delete:remove,Backspace:remove,
  Equal:()=>$('more').click(),NumpadAdd:()=>$('more').click(),Minus:()=>$('less').click(),NumpadSubtract:()=>$('less').click(),
  Digit0:()=>$('fit').click(),Home:()=>$('home').click(),Slash:()=>$(e.shiftKey?'help':'rangePlay').click()
 };
 if(actions[k]){e.preventDefault();if(!e.repeat||['ArrowLeft','ArrowRight','Equal','Minus'].includes(k))actions[k]()}
 else if(!cmd&&!raw.metaKey&&!raw.ctrlKey&&!raw.repeat){
  // Timeline bindings have priority. Only use unused keys to start a drawing.
  const key=Prefs.key(raw,'draw');
  if(!key.ctrlKey&&!key.metaKey&&Sketch.remix.startTool(key.code,key.shiftKey))raw.preventDefault()
 }
}
async function init(){
 if(location.protocol==='file:'){notify(tr('rea-video-gui 실행 파일을 여세요.'),true);return}
 D=await api('data');
 if(D.empty){document.body.classList.add('empty');$('status').textContent=tr('폴더 선택 대기');$('openFolder').click();folderMessage(D.reason);return}
 RecipeShelf.warm(D.state.base);
 version=D.version;fps=D.fps;N=Math.round(D.duration*fps);
 for(const s of [...D.shots,...D.units]){s.a=frame(s.start);s.b=frame(s.end)}
 $('projectName').textContent=D.name+' · '+tr(D.kind);$('projectName').title=D.root;document.title=D.name+' · rea-video-gui 0.4.10';
 $('resolution').textContent=D.size.join(' × ')+'   ·   '+Number(fps.toFixed(3))+' fps';
 
 $('stage').tabIndex=-1;$('duration').textContent=time(N);$('scale').value=Prefs.get('zoom');
 Sketch.idleBrush();Sketch.remix.layout(Prefs.get('focus'));loadState(D.state,true);records(D);$('save').disabled=false;
 markLibrary(true);reveal();if(Prefs.mapped('edit','Shift+Slash')==='Shift+Slash')$('help').title=tr('편집 단축키 (?)');await Sketch.recover();
 if(Prefs.get('position')&&Number.isInteger(D.lastFrame)&&!Sketch.active()){const at=D.lastFrame,s=P.sketches.find(x=>x.a<=at&&at<x.b)||shotAt(at);
  setRange(s.a,s.b,'video');seek(at);reveal()}
 await Prefs.session(true)
}
