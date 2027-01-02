'use strict';
// The editor and sketch workspace share the ruler, zoom, shot thumbnails and unit tracks.
// Pins, the brush cursor and playback are UI overlays, never rasterized into masks.
function remakeWorkspace({el,canvas,kinds,tools,retime,wipe,current,referenceOffset,guide,paintPreview,mark,schedule,syncLayer,choose,apply,open,switchSketch,close,loadFrame,frameImg,add,drop,clearStroke,
 state,textDraft,tool,index,select,ready,changed,refresh,redraw,message,gate,empty,beginFields,restoreFields}){
 const ui=k=>$('rm'+k),paper=el('Paper'),bubble=ui('Bubble');
 // Keep the stage, source bin and timeline mounted throughout an edit.
 const tip=$('tips').textContent;
 const basket=editorSelection();
 const commands=editorCommands({state,ready,open,choose,pick,manual,stop,
  focus:()=>el('Layout').focus({preventScroll:true})});
 const blank=new WeakSet();
 const enabled=l=>basket.live(l)&&!blank.has(l)&&editorLayerContent(l)!=='empty';
 const compatible=({s,l})=>{
  const a=l.a==null?s:l;
  const span={a:Math.max(a.a,R.a),b:Math.min(a.b,R.b)};
  return enabled(l)&&span.a<span.b&&!Review.differs(s,span)
 };
 function bulk(local,items=entries()){
  const all=items.filter(r=>!local||r.s===state());
  return editorBulk(all,compatible,k=>basket.has(k))
 }
 function ordered(list){
  const order=new Map((P?.sketches||[]).map((s,i)=>[s.id,i]));
  return list.sort((a,b)=>a.s.at-b.s.at||(order.get(a.s.id)??Infinity)-(order.get(b.s.id)??Infinity))
 }
 const entries=()=>{
  const items=basket.entries(state(),rows).filter(({l})=>enabled(l));
  return state()&&basket.siblings().length?ordered(items):items
 };
 const selectedEntries=()=>entries().filter(x=>basket.has(x.key));
 // A text-only layer may be saved. It cannot be exported as a painted mask.
 function omissions(){
  const s=state();
  const sketches=s?[s,...P.sketches.filter(x=>x.id!==s.id)]:P.sketches;
  const missing=[],skipped=[];
  for(const sketch of sketches){
   if(sketch!==s&&!crosses(sketch,R))continue;
   for(const l of sketch.layers){
    if(!l.visible||!l.opacity||sketch===s&&textDraft())continue;
    if((!enabled(l))&&(l.commands.length||l.instruction?.trim()||l.name?.trim()||l.replacement?.trim()||l.ref))missing.push({s:sketch,l});
    else if(enabled(l)&&crosses(l.a==null?sketch:l,R)&&basket.excludedChange(sketch,l))skipped.push(title(l,s))
   }
  }
  return {missing,skipped}
 }
 const selectionIds=()=>selectedEntries().map(x=>x.key);
 const selection=()=>selectedEntries().filter(x=>x.s===state()).map(x=>x.l);
 const included=l=>enabled(l)&&basket.has(basket.id(state(),l));
 function selectionLocked(){
  return writing||!!($('save').dataset.saving||$('save').dataset.transfer)
 }
 function include(l,on){
  if(selectionLocked())return false;
  if(!enabled(l)||!state()?.layers.includes(l))return false;
  basket.set(basket.id(state(),l),on);counts();if(changed())schedule();return true
 }
 const parts=[ui('Extra'),el('Header'),el('Inspector'),$('canvasTools'),el('Bottom'),ui('Selected').parentElement,ui('Items'),ui('Manage'),bubble];
 // The secondary palette stays anchored to the drawing rail.
 const toolKeys={KeyV:'move',KeyB:'pen',KeyE:'erase',KeyP:'polygon',KeyM:'brush',KeyT:'text',KeyH:'hand',KeyL:'lasso',KeyR:'path',KeyA:'arrow'};
 const quickBar=tag('div');quickBar.id='rmQuick';
 const scopeBar=ui('ScopeBar');
 const toolLabel=tag('span');toolLabel.id='rmToolLabel';ui('Tool').after(toolLabel);
 const showPicker=()=>ui('Tool').classList.toggle('pickerFocus',document.activeElement===ui('Tool'));
 ui('Tool').addEventListener('focus',showPicker);
 ui('Tool').addEventListener('blur',()=>ui('Tool').classList.remove('pickerFocus'));
 ui('Dock').after(scopeBar);ui('OK').hidden=true;
 const dimButton=button('◐',()=>{isolate=!isolate;dimButton.setAttribute('aria-pressed',String(isolate));redraw()},'rmDim');
 let isolate=true;
 dimButton.id='rmDim';dimButton.title=tr('선택 강조');dimButton.setAttribute('aria-label',dimButton.title);dimButton.setAttribute('aria-pressed','true');
 ui('PinsToggle').before(dimButton);
 const manage=ui('Manage'),menu=ui('Context');
 const options=ui('CopyMenu'),more=ui('More');
 function menusOff(){
  manage.hidden=menu.hidden=options.hidden=true;
  more.setAttribute('aria-expanded','false')
 }
 more.onclick=()=>{
  if(!options.hidden)return menusOff();
  const r=more.getBoundingClientRect();
  menusOff();options.hidden=false;
  showMenu(options,r.right-options.offsetWidth,r.bottom+5);more.setAttribute('aria-expanded','true')
 };
 options.addEventListener('click',menusOff);

 function showMenu(node,x,y){
  menusOff();node.hidden=false;
  node.style.left=clamp(x,6,innerWidth-node.offsetWidth-8)+'px';
  node.style.top=clamp(y,6,innerHeight-node.offsetHeight-8)+'px'
 }
 el('Manage').onclick=()=>{
  if(!manage.hidden)return menusOff();
  const r=el('Manage').getBoundingClientRect();showMenu(manage,r.right-180,r.bottom+5)
 };
 el('Remove').addEventListener('click',menusOff);
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#rmManage,#rmContext,#skManage,#rmCopyMenu,#rmMore'))menusOff()},true);
 document.addEventListener('keydown',e=>{
  if(e.isComposing||document.querySelector('dialog[open]:not(.deskDock)')||menu.hidden&&manage.hidden&&options.hidden)return;
  if(e.code==='Escape'){menusOff();e.preventDefault();e.stopImmediatePropagation()}
 },true);
 window.addEventListener('blur',menusOff);
 window.addEventListener('resize',menusOff);
 // Editing a card, including one in a different cut, never chooses a delivery target.
 const brief=ui('Brief'),technical=tag('details');
 technical.id='rmTechnical';
 $('itemMessage').parentElement.before(technical);
 technical.append(tag('summary',tr('세부 설정')), $('itemContext'), $('itemPrompt').parentElement);
 const spanText=rangeLabel;
 let prepared=null;
 function delivery(label='',count=0){
  gate();
  const area=state()?copyArea():R;
  const ids=selectionIds();
  Workspace.selection();
  const key=JSON.stringify([version,area?.a,area?.b,state()?.id,ids]);
  if(dirty||state()&&changed()||prepared?.key!==key){
   if(prepared&&el('Hint').textContent.startsWith(tr('복사했습니다.')))message('');
   prepared=null
  }
  if(label)prepared={key,label,count};
  ui('Delivery').hidden=!prepared;
  ui('Delivery').textContent=prepared?tr(prepared.label)+' · '+prepared.count:
   dirty||state()&&changed()?tr('저장 전'):version?tr('저장됨'):tr('로컬 작업')
 }
 function frameURL(key,f){return 'sketch-frame?'+new URLSearchParams({key,n:f})}
 function videoAt(s){
  const x=at('video',s.at),key=off('video')?'source':x?.clip||P.base;
  return {key,name:D.bases[key]||x?.name||key,frame:x&&!off('video')?s.at+x.offset-x.a:s.at}
 }
 function compareFrames(s,ask=false,layer=null){
  const dlg=ui('Compare'),pair=ui('Pair'),ref=s.reference,now=videoAt(s);
  if(dlg.open)return Promise.resolve(null);
  const old=ask?{key:ref?.key||'source',frame:s.at+(ref?.offset||0),name:ref?.name||D.bases.source}:
   {key:'source',frame:s.at,name:D.bases.source};
  const addFrame=(source,label,src)=>{
   const box=tag('figure'),img=tag('img');
   img.alt=source.name;img.onerror=()=>{if(!pair.contains(img))return;img.replaceWith(tag('small',tr('프레임을 읽을 수 없습니다.')));if(source===now)ui('Current').disabled=true};
   img.onload=()=>{if(pair.contains(img)&&source===now)ui('Current').disabled=false};
   img.src=src||frameURL(source.key,source.frame);
   box.append(img,tag('figcaption',tr(label)+' · '+source.name));pair.append(box)
  };
  pair.replaceChildren();ui('Choices').hidden=!ask;ui('Current').disabled=true;
  addFrame(old,ask?'기준 영상':'원본',ask&&s.original?url(s.original):'');
  addFrame(now,'편집본');
  ui('CompareTitle').textContent=[tr(ask?'기준 영상 불일치':'결과 비교'),layer&&title(layer,s),time(s.at)].filter(Boolean).join(' · ');
  ui('CompareNote').textContent=ask?tr('스케치 전체의 기준 영상을 변경합니다. 표시 위치를 확인하세요.'):layer?.instruction||'';
  return new Promise(resolve=>{
   let answer=null;
   ui('CompareClose').onclick=()=>dlg.close();
   ui('Old').onclick=()=>{answer={};dlg.close()};
   ui('Current').onclick=()=>{answer=now;dlg.close()};
   dlg.onclose=()=>{pair.replaceChildren();resolve(answer)};
   dlg.showModal()
  })
 }
 const resolveBase=s=>compareFrames(s,true);
 const actionButton=(label,glyph,fn)=>{
  const b=button(glyph,fn,'rmAction');b.title=tr(label);b.setAttribute('aria-label',b.title);return b
 };
 const editTitle=tag('input');
 editTitle.id='rmEditTitle';editTitle.maxLength=80;editTitle.setAttribute('aria-label',tr('이름 변경'));
 editTitle.title=tr('목록 이름만 변경합니다. 수정 지시는 그대로 유지됩니다.');
 ui('Number').after(editTitle);
 editTitle.setAttribute('aria-label',tr('레이어 이름'));
 editTitle.onfocus=()=>{if(!editTitle.disabled)message(editTitle.title)};
 editTitle.oninput=()=>{
  const s=state(),l=current();if(!s||l.locked)return;
  if(!editTitle.dataset.changed){mark('이름 변경');editTitle.dataset.changed='1'}
  const v=editTitle.value.trim();
  if(v)(s.titles??={})[l.id]=v;else if(s.titles)delete s.titles[l.id];
  rename();schedule()
 };
 editTitle.onblur=()=>{delete editTitle.dataset.changed;if(el('Hint').textContent===editTitle.title)message('')};
 editTitle.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)write()};
 el('Open').onclick=()=>commands.edit(()=>{
  if(current().instruction)write();else el('Layout').focus({preventScroll:true})
 });
 ui('FirstText').onkeydown=e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey))el('Open').click()};
 // Common gestures are distinct from the editing tool used to draw a mark.
 let firstNote=null;
 const gestures=[['pointer','◎','대상 지정'],['mask','▨','영역 칠하기'],['motion','↗','동작']];
 for(const [key,glyph,label] of gestures){
  const b=actionButton(label,'',()=>commands.edit(()=>{
   if(key==='motion')pick('motion');
   else{
    const l=current();
    if(!['replace','add','remove'].includes(l.kind)||l.locked||!l.visible||
       l.commands.length&&(l.meaning||'mask')!==key){
     if(state().layers.length>=48)return message('48 / 48');
     if(l.kind==='replace'&&l.commands.length&&l.visible&&!l.locked)add('replace');
     pick('replace')
    }
    if((current().meaning||'mask')!==key){
     el('Meaning').value=key;el('Meaning').dispatchEvent(new Event('change'))
    }
    manual();choose('pen');
    if(key==='mask'&&+el('Width').value<20)el('Px').textContent=el('Width').value=26
   }
   el('Layout').focus({preventScroll:true})
  }));
  b.id='rm-'+key;b.append(tag('b',glyph),tag('span',tr(label)));ui('Gestures').append(b)
 }
 let hovered='',maskMode=false;
 const maskButton=actionButton('선택 영역 미리보기','◩',()=>{
  maskMode=!maskMode;maskButton.setAttribute('aria-pressed',String(maskMode));redraw()
 });
 maskButton.id='rmMask';ui('PinsToggle').before(maskButton);
 const maskBuffer=tag('canvas'),protection=tag('canvas');
 function paintMask(ctx){
  if(!state()||preview!=null||(!hovered&&!maskMode))return;
  const l=hovered?state().layers.find(x=>x.id===hovered):current();
  if(!l||!enabled(l)||!hovered&&maskButton.hidden)return;
  const w=canvas.width,h=canvas.height;
  if(maskBuffer.width!==w||maskBuffer.height!==h){maskBuffer.width=w;maskBuffer.height=h}
  const g=maskBuffer.getContext('2d',{willReadFrequently:true});
  g.clearRect(0,0,w,h);paintPreview(g,{...l,opacity:1});
  // Match the exporter's per-layer alpha threshold. Protected pixels have priority.
  const pixels=g.getImageData(0,0,w,h),data=pixels.data;
  if(l.kind!=='protect'&&(l.meaning||'mask')==='mask'){
   for(const keep of state().layers.filter(x=>enabled(x)&&x.kind==='protect')){
    if(protection.width!==w||protection.height!==h){protection.width=w;protection.height=h}
    const p=protection.getContext('2d',{willReadFrequently:true});
    p.clearRect(0,0,w,h);paintPreview(p,{...keep,opacity:1});
    const alpha=p.getImageData(0,0,w,h).data;
    for(let i=3;i<data.length;i+=4)if(alpha[i]>5)data[i]=0
   }
  }
  const protect=l.kind==='protect';
  for(let i=0;i<data.length;i+=4){
   data[i]=protect?255:66;data[i+1]=protect?129:255;data[i+2]=protect?114:218;data[i+3]=data[i+3]>5?235:0
  }
  g.putImageData(pixels,0,0);
  ctx.save();ctx.fillStyle='rgba(0,0,0,.43)';ctx.fillRect(0,0,w,h);ctx.drawImage(maskBuffer,0,0);ctx.restore()
 }
 function highlight(id){
  if(hovered===id)return;
  hovered=id;
  for(const row of all('#rmList .rmRow,.rmLane'))row.classList.toggle('rmHot',!!id&&row.dataset.layer===id);
  const l=state()?.layers.find(x=>x.id===id);
  const ruler=board.querySelector('.ruler .rail');
  $('rmHoverRange')?.remove();
  if(l&&ruler){
   const bar=tag('span');bar.id='rmHoverRange';geom(bar,range(l).a,range(l).b);ruler.append(bar)
  }
  for(const shot of D.shots)$('block-rea-'+shot.id)?.classList.toggle('rmHot',!!l&&crosses(range(l),shot));
  if(state()&&preview==null)redraw()
 }
 function linkRow(row,l){
  row.dataset.layer=l.id;
  row.onpointerenter=()=>{if(!lineDrag)highlight(l.id)};
  row.onpointerleave=()=>highlight('')
 }
 function handles(mark){
  const l=current();
  if(!l||l.locked||state().rangeLocked||l.kind==='protect')return;
  for(const side of ['left','right']){
   const grip=tag('i',undefined,'rmGrip '+side);
   grip.title=tr('수정 적용 구간')+' · '+(side==='left'?'In':'Out');
   mark.append(grip)
  }
 }
 function uncovered(s,l,area,records){
  if(!['replace','add','remove'].includes(l.kind)||(l.meaning||'mask')!=='mask')return [];
  const hasMask=x=>enabled(x)&&
   (x.meaning||'mask')==='mask'&&x.commands.some(c=>c.tool!=='erase'&&c.alpha!==0);
  return D.shots.filter(x=>crosses(area,x)&&!(x.a<=s.at&&s.at<x.b&&hasMask(l))&&
   !records.some(({s:y,l:z})=>y.id!==s.id&&y.at>=x.a&&y.at<x.b&&y.reference?.key===s.reference.key&&
    hasMask(z)&&z.kind===l.kind&&z.name===l.name&&crosses(z.a==null?y:z,x)))
 }
 const coverageLabel=shots=>tr('참고')+' · '+tr('마스크 미지정 컷')+' · '+shots.length+'  ('+
  shots.slice(0,8).map(x=>'#'+x.id).join(', ')+(shots.length>8?' …':'')+')';
 function missingShots(s,l){
  const list=ui('Missing'),area=range(l);
  if(textDraft()||!['replace','add','remove'].includes(l.kind)){list.hidden=true;list.open=false;return}
  const missing=uncovered(s,l,area,P.sketches.filter(y=>y.id!==s.id&&y.at>=area.a&&y.at<area.b).flatMap(y=>y.layers.map(z=>({s:y,l:z}))));
  list.hidden=!missing.length;
  const key=JSON.stringify([s.id,l.id,area.a,area.b,missing.map(x=>x.id)]);
  if(list.dataset.key===key)return;
  list.dataset.key=key;
  list.firstElementChild.textContent=tr('마스크 미지정 컷')+' · '+missing.length;
  list.lastElementChild.replaceChildren(...missing.map(x=>{
   const b=button('',()=>peek(Math.max(area.a,x.a))),img=tag('img');
   img.src=url('s'+x.id);img.loading='lazy';img.alt=x.title||'';
   b.append(img,tag('span','#'+x.id));b.title=x.title||time(x.a);return b
  }))
 }

 function renameItem(){
  if(!ready()||current().locked)return;
  const input=ui('TitleInput'),dialog=ui('Naming');
  input.value=state().titles?.[current().id]||'';input.placeholder=autoTitle(current());
  dialog.showModal();input.select()
 }
 ui('Rename').onclick=renameItem;
 ui('NameCancel').onclick=()=>ui('Naming').close();
 ui('Naming').querySelector('form').onsubmit=e=>{
  e.preventDefault();const val=ui('TitleInput').value.trim(),s=state(),l=current();
  ui('Naming').close();if(!s||l.locked||(s.titles?.[l.id]||'')===val)return;
  mark('이름 변경');if(val)(s.titles??={})[l.id]=val;else delete s.titles[l.id];
  syncLayer();schedule()
 };
 function context(e,i){
  e.preventDefault();e.stopPropagation();if(!ready())return;
  selectLayer(i);i=index();const l=current(),s=state();
  const action=(label,fn,disabled=false)=>{
   const b=button(tr(label),()=>{menusOff();if(s===state()&&current()===l)fn()});
   b.disabled=disabled;return b
  };
  menu.replaceChildren(action('이름 변경',renameItem,l.locked),
    action('수정 복제',()=>el('Duplicate').click(),s.layers.length>=48),
    action(l.locked?'잠금 해제':'잠금',()=>toggleLayers([l],'locked')),
    action(l.visible?'숨기기':'표시',()=>toggleLayers([l],'visible')),
    action('수정 삭제',()=>drop(i),l.locked),
    action('결과 비교',()=>compareFrames(s,false,l)));
  showMenu(menu,e.clientX,e.clientY)
 }
 function toggleLayers(members,key){
  const on=members.every(l=>l[key]);
  mark(key==='locked'?(on?'잠금 해제':'잠금'):(on?'숨기기':'표시'));
  for(const l of members)l[key]=!on;
  clearStroke();syncLayer()
 }
 function trash(l,fn){
  const b=button('',fn,'rmTrash');icon(b,'trash');b.disabled=!!l.locked;
  b.title=tr('수정 삭제')+' · '+title(l);b.setAttribute('aria-label',b.title);return b
 }
 const focused=()=>document.body.classList.contains('rmFocus');
 let savedScroll=0;
 function layout(on){
  document.body.classList.toggle('rmFocus',on);
  ui('Layout').textContent=tr(on?'멀티트랙':'집중 모드');
  ui('Layout').setAttribute('aria-pressed',String(!on))
 }
 ui('Layout').onclick=()=>{
  if(lineDrag)return;
  if(!state()){
   if(!focused())savedScroll=view.scrollTop;
   layout(!focused());windowDraw();view.scrollTop=focused()?0:savedScroll;
   reveal(false);ui('Layout').blur();return
  }
  hide();if(!focused())savedScroll=view.scrollTop;
  layout(!focused());windowDraw();view.scrollTop=focused()?0:savedScroll;
  position(preview??state().at);ui('Layout').blur()
 };
 // Thumbnail choices are built only when requested. Do not decode every
 // video on every seek. Imported clips share the same alignment as useBase.
 const sources=ui('Sources');
 ui('Browse').onclick=()=>{
  stop();hide();
  const s=state(),picker=s?el('Base'):$('base'),grid=ui('SourceGrid');
  grid.replaceChildren();
  for(const opt of picker.options){
   const key=opt.value,active=key===picker.value;
   const offset=!s?0:active?s.reference.offset:referenceOffset(key);
   const card=button('',()=>{
    sources.close();
    if(!active){picker.value=key;picker.dispatchEvent(new Event('change'))}
   },active?'on':'');
   const img=tag('img'),label=key==='source'?'원본':D.bases[key]?'리메이크':'결과 영상';
   img.alt=opt.textContent;img.loading=active||!grid.childElementCount?'eager':'lazy';img.onerror=()=>img.replaceWith(tag('small',tr('프레임을 읽을 수 없습니다.')));
   img.src='sketch-frame?key='+encodeURIComponent(key)+'&n='+Math.max(0,(s?.at??head)+offset);
   card.setAttribute('aria-pressed',String(active));
   card.append(img,tag('strong',(active?'✓ ':'')+tr(label)),tag('small',opt.textContent));grid.append(card)
  }
  sources.showModal()
 };
 ui('SourcesClose').onclick=()=>sources.close();
 sources.onclose=()=>ui('SourceGrid').replaceChildren();
 const details=tag('details');
 details.id='rmDetails';
 details.append(tag('summary',tr('레이어 설정')),el('Group').parentElement,el('Note').parentElement,el('Slot'),quickBar);
 ui('Extra').prepend(el('Tools'));
 ui('Extra').prepend(ui('ExtraClose').parentElement);
 el('Inspector').append(details);
 details.append(el('Alpha').parentElement,el('History').parentElement);
 const toolCaption=ui('Extra').querySelector('b.grow');
 const toolHelp=tag('small');toolHelp.id='rmToolHelp';el('Tools').after(toolHelp);
 const tips={
  lasso:'드래그해서 윤곽을 그리세요.',polygon:'꼭짓점을 클릭한 뒤 Enter를 누르세요.',
  arrow:'시작점에서 끝점까지 드래그하세요.',line:'시작점에서 끝점까지 드래그하세요.',
  box:'드래그해서 범위를 정하세요.',ellipse:'드래그해서 범위를 정하세요.',text:'글을 입력하고 영상에 배치하세요.',
  stamp:'이미지를 고르고 화면에서 드래그하세요.',fill:'비슷한 색으로 이어진 영역을 선택합니다.',
  brush:'움직일 방향으로 그리세요.',path:'움직일 방향으로 그리세요.',rig:'드래그로 포즈를 놓으세요.',
  start:'드래그해서 범위를 정하세요.',end:'드래그해서 범위를 정하세요.'
 };
 let hoverTool=null;
 function labelTool(e){
  const b=e?.target?.closest('button[data-tool]')||hoverTool||
   (el('Tools').contains(document.activeElement)?document.activeElement.closest('button[data-tool]'):null);
  const active=b||el('Tools').querySelector('[data-tool="'+tool()+'"]');
  toolCaption.textContent=active?.title||tr('고급 도구');
  toolHelp.textContent=tr(tips[active?.dataset.tool]||'');
  toolHelp.hidden=!toolHelp.textContent;
  toolCaption.title=toolCaption.textContent
 }
 el('Tools').addEventListener('pointerover',e=>{hoverTool=e.target.closest('button[data-tool]');labelTool(e)});
 el('Tools').addEventListener('pointerleave',()=>{hoverTool=null;labelTool()});
 el('Tools').addEventListener('focusin',labelTool);
 el('Tools').addEventListener('focusout',()=>queueMicrotask(()=>labelTool()));
 const toolsPref=tag('details');
 ui('ExtraClose').before(ui('PinTools').parentElement);
 toolsPref.append(tag('summary',tr('도구 설정')),ui('Onion'),ui('Instant').parentElement);
 ui('Extra').append(toolsPref);
 // Keep secondary controls reachable without pushing the instruction out of view.
 const disclosure=[details,toolsPref,ui('Track'),ui('Live'),el('Preserve')];
 for(const d of disclosure)d.addEventListener('toggle',()=>{
  if(!d.open)return;
  for(const other of disclosure)if(other!==d)other.open=false;
  if(!d.getClientRects().length)return;
  d.querySelector('summary').scrollIntoView({block:'nearest'})
 });
 ui('Missing').after(ui('Warnings'));
 ui('Items').after(ui('Fields'),scopeBar,ui('Props'));
 ui('Dock').append(ui('Writing'),$('deskTarget'),el('Instruction'));
 parts.push(ui('Dock'));
 $('inspect').before(ui('Dock'));
 ui('Selected').title=tr('요청 검토');
 el('Manage').title=tr('스케치 관리');
 ui('FirstText').oninput=()=>el('Open').classList.toggle('primary',!!ui('FirstText').value.trim());
 new MutationObserver(()=>{
  for(const part of [...parts,ui('Rail'),ui('Bar')])part.inert=el('Layout').inert
 }).observe(el('Layout'),{attributes:true,attributeFilter:['inert']});
 

 const actions={
  select:['V','↖','선택','move'],replace:['X','⇄','교체','pen'],add:['B','＋','추가','pen'],
  remove:['E','−','삭제','pen'],protect:['P','◇','보호','pen'],motion:['M','↗','동작','arrow'],ink:['T','✎','메모','pen']
 };
 let quick='',advanced=false,hiddenPins=!Prefs.get('pins'),writing=false;
 if(!Prefs.get('continuous'))ui('Instant').checked=true;
 if(hiddenPins)ui('PinsToggle').classList.remove('on');
 let preview=null,playId=0,compareId=0,prefsQueue=Promise.resolve(),lineDrag=null;
 const range=(l=current())=>l?.a==null?state():l;
 function autoTitle(l){
  const target=(l.name||'').trim(),after=(l.replacement||'').trim();
  const content=(l.instruction||'').trim().split(/[.。!?\n]/)[0].slice(0,48);
  if(l.kind==='replace'&&after)return (target||tr('교체 전'))+' → '+after;
  return target||content||tr(kinds[l.kind][0])
 }
 const title=(l,s=state())=>s?.titles?.[l.id]||autoTitle(l);

 function tooltip(l,s=state()){
  return [...new Set([title(l,s),l.instruction?.trim(),s.note?.trim(),time(s.at)].filter(Boolean))].join(' · ')
 }
 const editable=()=>!!state()&&preview==null&&!writing&&!current().locked;
 // A single form follows the selected item between the inspector and its pin.
 let fieldStart=null;
 function cancelText(){
  const saved=fieldStart;
  hide();
  if(saved)restoreFields(saved);
  el('Layout').focus({preventScroll:true})
 }
 function hide(){
  if(!bubble.hidden){ui('Dock').append($('deskTarget'),el('Instruction'),$('requestNote'));ui('Props').before(ui('Fields'),scopeBar);ui('OK').hidden=ui('CancelText').hidden=true;bubble.hidden=true;fieldStart=null}
 }
 function scopeLabel(){
  const s=state(),l=current(),a=range(l),track=ui('Track');
  const kind=editorScope(s,l,shotAt(s.at),N);
  ui('Scope').value=kind;
  track.toggleAttribute('data-custom',a.a!==s.a||a.b!==s.b);
  track.querySelector('summary').textContent=tr('수정 적용 구간')+
   (track.hasAttribute('data-custom')?' · '+spanText(a):'')
 }
 function properties(){
  const l=current(),t=tool(),menu=ui('Tool');
  const choices=Object.keys(tools);
  editTitle.disabled=!!l.locked;
  delete editTitle.dataset.changed;editTitle.value=state().titles?.[l.id]||'';editTitle.placeholder=tr('레이어 이름');
  for(const [key] of gestures){
   const b=$('rm-'+key);
   const match=key==='motion'?l.kind==='motion'&&t==='arrow':
    t==='pen'&&['add','replace','remove'].includes(l.kind)&&(l.meaning||'mask')===key;
   b.classList.toggle('on',match);
   b.setAttribute('aria-pressed',String(match))
  }
  // A gesture includes its brush. Only the active gesture gets the highlight.
  if(ui('Gestures').querySelector('.on'))for(const b of all('#rmDrawing .on,#skTools .on'))b.classList.remove('on');
  maskButton.hidden=!enabled(l)||!['replace','remove','add','protect'].includes(l.kind)||(l.meaning||'mask')!=='mask';
  ui('Rename').disabled=!!l.locked;
  ui('Scope').disabled=!!l.locked||l.kind==='protect'||!!state().rangeLocked;
  scopeLabel();
  // The toolbar owns basic tools. Keep the full keyboard-accessible picker grouped.
  const basic=tag('optgroup'),extra=tag('optgroup');
  basic.label=tr('도구');extra.label=tr('고급 도구');
  for(const k of choices){
   const group=el('Tools').querySelector('[data-tool="'+k+'"]')?extra:basic;
   group.append(new Option(tr(k==='move'?'선택':tools[k][1]),k))
  }
  menu.replaceChildren(...[basic,extra].filter(g=>g.children.length));
  menu.value=t;ui('ToolLabel').textContent=menu.selectedOptions[0]?.textContent||'';
  labelTool();
  const painting=!['move','hand','polygon','lasso'].includes(t);
  el('Nib').hidden=!painting||t==='stamp';el('Brush').hidden=!painting;
  el('Color').hidden=['erase','stamp'].includes(t);
  el('Width').hidden=el('Px').hidden=t==='stamp';
  ui('Props').hidden=state().layers.length===1&&empty(l);
  ui('Number').textContent=ui('Props').hidden?'':'#'+(index()+1);
  for(const key of ['Undo','Redo']){
   const b=ui(key+'Item');
   b.title='#'+(index()+1)+' · '+tr(key==='Undo'?'수정별 실행 취소':'수정별 다시 실행')+' · '+title(l);
   b.setAttribute('aria-label',b.title)
  }
  ui('New').disabled=state().layers.length>=48;
  el('Duplicate').disabled=ui('New').disabled||empty(l);
  el('Up').disabled=index()===0;el('Down').disabled=index()===state().layers.length-1;
  for(const b of ui('Quick').children)b.classList.toggle('on',b.dataset.kind===quick)
 }
 ui('Tool').onchange=e=>{const t=e.target.value;e.target.blur();return commands.brush(t)};
 ui('New').add(new Option('＋ '+tr('수정 추가'),''));
 for(const [k,[name]] of Object.entries(kinds))ui('New').add(new Option(tr(k==='ink'?'메모':name),k));

 function manual(){quick='';hide();for(const b of ui('Quick').children)b.classList.remove('on')}
 function pick(name){
  if(!ready())return;
  stop();hide();manual();quick=name;
  if(name!=='select'){
   const l=current();
   if(!l.commands.length&&!l.name&&!l.replacement&&(!l.instruction||l===firstNote)&&!l.locked&&l.visible){
    mark('수정 유형');l.kind=name;delete l.replacement;delete l.color;delete l.meaning;if(name==='protect'){delete l.a;delete l.b}
   }else if(l.kind!==name||!l.visible||l.locked){
    if(state().layers.length>=48){manual();message('48 / 48');return}
    add(name)
   }
   el('Width').value=name==='ink'?10:name==='motion'?6:Math.max(26,+el('Width').value);
  }
  ui('Quick').querySelector('[data-kind="'+name+'"]').classList.add('on');
  choose(actions[name][3]);schedule()
 }
 for(const [kind,[key,glyph,text]] of Object.entries(actions)){
  const b=button('',()=>commands.kind(kind));b.setAttribute('aria-label',tr(text));b.dataset.kind=kind;b.id='quick-'+kind;
  b.style.setProperty('--swatch',kinds[kind]?.[1]||'#d6dfef');
  b.append(tag('b',glyph),tag('span',tr(text),'grow'),tag('kbd',key));
  if([...tr(text)].length>5)b.querySelector('span').textContent=key;
  b.title=tr(text)+' · '+key;ui('Quick').append(b)
 }
 ui('New').onchange=e=>{
  const k=e.target.value;e.target.value='';e.target.blur();
  if(!k)return;
  return commands.edit(()=>{
   if(state().layers.length>=48)return message('48 / 48');
   manual();add(k);choose(k==='motion'?'arrow':'pen')
  })
 };
 function initial(isNew){
  if(!ready())return;
  if(!isNew){selectLayer(index());return}
  const text=ui('FirstText').value;
  if(text.trim()){
   pick('replace');firstNote=current();el('Instruction').value=text;el('Instruction').dispatchEvent(new Event('input'));
   delete el('Instruction').dataset.changed;ui('FirstText').value='';el('Open').classList.remove('primary');
   return
  }
  // Activate the note pen without adding an empty history entry.
  quick='ink';ui('Quick').querySelector('[data-kind=ink]').classList.add('on')
 }
 function startTool(code,shift=false){
  if(!shift&&toolKeys[code]){commands.brush(toolKeys[code]);return true}
  if(!shift&&code!=='KeyX')return false;
  const kind=Object.keys(actions).find(k=>'Key'+actions[k][0]===code);
  if(!kind)return false;
  commands.kind(kind);return true
 }
 function dismiss(){
  if(!bubble.hidden){hide();return true}
  if(preview!=null){stop();return true}
  if(advanced){closePalette();return true}
  return false
 }
 function shortcut(e){
  if(e.code==='Escape'&&!bubble.hidden){cancelText();return true}
  if(e.code==='Escape')return dismiss();
  if(e.code==='Slash'){$('play').click();return true}
  if(e.code==='KeyS'){ui('Snap').click();return true}
  return false
 }
 function store(){
  const settings=clone(D.workspace);
  prefsQueue=prefsQueue.then(()=>api('workspace',settings)).catch(error)
 }
 function advancedMode(on){
  if(!on){hoverTool=null;toolCaption.textContent=toolCaption.title=tr('고급 도구')}
  advanced=on;ui('Extra').hidden=!on;ui('PinTools').checked=!!D.workspace?.advanced;ui('Advanced').classList.toggle('dockActive',on);el('Layout').classList.toggle('advanced',on);
  ui('Advanced').setAttribute('aria-expanded',String(on));
  if(on){hide();if(tab!=='partial')inspectTab('partial');$('inspect').scrollTop=0}
  if(ready())properties()
 }
 function closePalette(){
  // Only the pin checkbox changes the preference. Closing hides this palette.
  advancedMode(false)
 }
 ui('ExtraClose').onclick=closePalette;
 ui('Advanced').onclick=()=>{
  if(advanced&&tab!=='partial'){inspectTab('partial');return}
  if(advanced)closePalette();else advancedMode(true)
 };
 document.addEventListener('pointerdown',e=>{
  if(advanced&&!ui('PinTools').checked&&!e.target.closest('#partial,#rmAdvanced,#rmDock')){
   advancedMode(false)
  }
  if(!state())return;
  // Keep the canvas geometry stable over the complete pointer gesture.
  if(!bubble.hidden&&!bubble.contains(e.target)&&!ui('Pins').contains(e.target)&&!e.target.closest('button,input,textarea,select,summary')){
   hide();
   // Swallow the dismissing click so it cannot leave a dot on the image.
   if(paper.contains(e.target)){e.stopPropagation();e.preventDefault();el('Layout').focus({preventScroll:true})}
  }
 },true);
 el('Tools').addEventListener('click',e=>{
  if(e.target.closest('button')&&!ui('PinTools').checked)advancedMode(false)
 });
 ui('PinTools').onchange=e=>{D.workspace??={presets:{}};D.workspace.advanced=e.target.checked;store()};
 function presets(){
  ui('Presets').replaceChildren(new Option(tr('유지할 요소'),''),...Object.keys(D.workspace.presets).map(n=>new Option(n,n)))
 }
 ui('SavePreset').onclick=()=>{
  const n=ui('PresetName').value.trim();if(!n)return ui('PresetName').focus();
  if(!Object.hasOwn(D.workspace.presets,n)&&Object.keys(D.workspace.presets).length>=24)return message('24 / 24');
  D.workspace.presets={...D.workspace.presets,[n]:[...state().keep]};presets();ui('Presets').value=n;store()
 };
 ui('Presets').onchange=e=>{
  const name=e.target.value;if(!name)return;
  mark('유지할 요소');state().keep=[...D.workspace.presets[name]];ui('PresetName').value=name;
  for(const b of all('#skKeep input'))b.checked=state().keep.includes(b.value);
  schedule();redraw();live()
 };
 ui('DeletePreset').onclick=()=>{delete D.workspace.presets[ui('Presets').value];presets();ui('PresetName').value='';store()};
 function choices(){return basket.choices(state())}
 function preferences(prev){
  if(prev.pins!==Prefs.get('pins')){
   hiddenPins=!Prefs.get('pins');ui('PinsToggle').classList.toggle('on',!hiddenPins)
  }
  if(prev.continuous!==Prefs.get('continuous'))ui('Instant').checked=!Prefs.get('continuous');
  if(state()&&prev.focus!==Prefs.get('focus'))layout(Prefs.get('focus'));
  if(prev.advanced!==Prefs.get('advanced')){
   D.workspace??={presets:{}};D.workspace.advanced=Prefs.get('advanced');store();
   if(state())advancedMode(D.workspace.advanced)
  }
 }
 function enter(recovered){
  if(!focused())savedScroll=view.scrollTop;
  basket.enter(state(),rows,R,recovered);inspectTab('partial');
  document.body.classList.add('drawing');$('inspect').scrollTop=0;
  for(const k of ['Minus','Plus','Fit','Play'])el(k).disabled=false;
  $('drawTip').hidden=true;el('Close').disabled=false;el('Copy').disabled=false;
  $('tips').textContent=tr('클릭으로 프레임 선택 · 드래그로 구간 지정 · Shift로 탐색');
  D.workspace={advanced:Prefs.get('advanced'),presets:{},...D.workspace};

  Workspace.outline();
  advancedMode(advanced||!!D.workspace.advanced);presets();ui('PresetName').value='';manual();
  ui('Snap').classList.toggle('on',snap);ui('Warnings').textContent='';
  ui('View').value='edit';ui('Source').hidden=true;ui('Original').hidden=true;
  ui('Prev').disabled=!P.sketches.some(x=>x.at<state().at);
  ui('Next').disabled=!P.sketches.some(x=>x.at>state().at);
  ui('Lock').classList.toggle('on',!!state().rangeLocked);
  ui('Peek').hidden=true;position()
 }
 function leave(discard){
  stop();basket.leave(discard);ui('Gate').hidden=true;ui('Track').open=false;
  firstNote=null;menusOff();openedRange=null;hovered='';maskMode=false;maskButton.setAttribute('aria-pressed','false');
  hide();compareId++;lineDrag=null;ui('Brush').hidden=true;
  ui('Pins').replaceChildren();ui('Source').hidden=true;
  el('Close').disabled=el('Apply').disabled=el('Copy').disabled=el('Remove').disabled=true;
  ui('New').disabled=false;ui('Warnings').textContent='';
  $('tips').textContent=tip;advanced=false;ui('Advanced').classList.remove('dockActive');ui('Advanced').setAttribute('aria-expanded','false');ui('Extra').hidden=true;manual();$('bins').inert=$('importMedia').inert=false;

  markLibrary(false);document.body.classList.remove('drawing');
  cancelAnimationFrame(cardFrame);ui('Text').textContent='';ui('List').replaceChildren();
  const scroll=focused()?0:savedScroll;requestAnimationFrame(()=>{if(!state())view.scrollTop=scroll})
 }
 function position(f=state().at){
  head=f;placeNeedle();reveal(false);
  ui('Status').textContent=preview!=null?(D.units.find(x=>x.a<=f&&f<x.b)?.id||''):'';
  for(const b of all('#library [data-shot]')){
   const x=D.shots[b.dataset.shot-1];b.classList.toggle('active',!!x&&x.a<=f&&f<x.b)
  }
  $('clock').textContent=time(f);$('clock').title=secs(f).toFixed(3)+' s'
 }
 function layerDetail(l){
  const kind=tr(kinds[l.kind][0]);
  return [l.group,title(l)===kind?'':kind,spanText(range(l))].filter(Boolean).join(' · ')
 }
 function rename(){
  if(ui('List').querySelector('.rmEmpty')&&!empty(current())||state().layers.length===1&&empty(current())&&!ui('List').querySelector('.rmEmpty')){
   sync(true);return
  }
  editTitle.placeholder=tr('레이어 이름');counts();warnings();const b=ui('List').querySelector('.on .rmLabel');
  if(b){
   const l=current(),row=b.closest('.rmRow'),label=title(l);
   b.textContent=label;b.nextElementSibling.textContent=layerDetail(l);b.closest('button').title=tooltip(l);
   row.querySelector('input').title=tr('복사 대상')+' · '+label;
   for(const key of ['Undo','Redo']){
    const action=ui(key+'Item');
    action.title='#'+(index()+1)+' · '+tr(key==='Undo'?'수정별 실행 취소':'수정별 다시 실행')+' · '+label;
    action.setAttribute('aria-label',action.title)
   }
   const thumb=row.querySelector('.rmPicture');if(thumb)thumb.title=tr('미리보기')+' · '+label;
   row.querySelector('input').setAttribute('aria-label',tr('복사 대상')+' · '+label);
   const del=row.querySelector('.rmTrash');del.title=tr('수정 삭제')+' · '+label;del.setAttribute('aria-label',del.title)
  }
  const t=board.querySelector('.rmLane.chosen .rmTitle');if(t)t.textContent=title(current())
 }
 function activate(i){
  selectLayer(i);
  $('inspect').scrollTop=0;
  el('Layout').focus({preventScroll:true})
 }
 function selectLayer(i){
  if(!state()||!state().layers[i])return;
  inspectTab('partial');stop();manual();clearStroke();select(i);
 }
 // Render each card using only its own drawing and the clean frame.
 // Use a small destination and reuse the full-size paint buffer.
 let cardFrame=0;
 function cards(){
  cancelAnimationFrame(cardFrame);
  cardFrame=requestAnimationFrame(()=>{
   const s=state();if(!s)return;
   for(const thumb of ui('List').querySelectorAll('canvas')){
    const l=s.layers[Number(thumb.dataset.index)];if(!l)continue;
    const g=thumb.getContext('2d'),w=thumb.width,h=thumb.height;
    g.clearRect(0,0,w,h);
    if(guide())g.drawImage(guide(),0,0,w,h);
    g.save();g.scale(w/canvas.width,h/canvas.height);
    if(l.commands.length)paintPreview(g,l);
    g.restore()
   }
  })
 }
 function thumbnail(l,i){
  const img=tag('canvas'),scale=160/Math.max(canvas.width,canvas.height);
  img.width=Math.max(1,Math.round(canvas.width*scale));img.height=Math.max(1,Math.round(canvas.height*scale));img.dataset.index=i;
  const b=button('',()=>{
   const full=tag('canvas');full.width=canvas.width;full.height=canvas.height;
   const g=full.getContext('2d');if(guide())g.drawImage(guide(),0,0);
   paintPreview(g,l);zoom(full.toDataURL('image/png'),title(l))
  },'rmPicture');
  b.title=tr('미리보기')+' · '+title(l);b.setAttribute('aria-label',b.title);b.append(img);return b
 }
 function describe(l,start,end,units,reference,frameNumber,keep,i){
  return [(i+1)+'. '+[tr(kinds[l.kind][0]),drawingHint(l),l.target,l.replacement&&"→ "+l.replacement,l.instruction].filter(Boolean).join(' · '),
   start+'–'+end+' s · '+units.join(', ')+' · '+reference+' · '+frameNumber+' f',
   tr('유지할 요소')+' · '+keep.map(k=>all('#skKeep input').find(b=>b.value===k)?.parentNode.textContent||k).join(', ')]
 }
 function custom(units,v){
  const vars={project:D.name,stage:tr('스케치'),units:units.join(', ')||'—',version:v};
  const text=(D.requests?.sketch??tr('해당 구간의 키프레임 시안을 준비하고 승인을 기다리세요.')).replace(/\{(project|stage|units|version)\}/g,(_,k)=>vars[k]);
  return [Prefs.prompt('sketch',text),text,Desk.rules()].filter(Boolean).join('\n')
 }
 function live(){
  const s=state();if(!s)return;
  const hint=$('deskTarget');
  if(hint){
   const layer=current(),span=range(layer);
   hint.textContent=[title(layer,s),time(s.at),spanText(span)].join(' · ');
   hint.title=hint.textContent;
  }
  const lines=[],units=new Set();
  for(const x of basket.siblings())if(basket.has(x.key))lines.push(title(x.l,x.s));
  for(const [i,l] of selection().entries()){
   const a=range(l),ids=D.units.filter(u=>crosses(u,a)).map(u=>u.id);
   ids.forEach(id=>units.add(id));
   lines.push(describe({...l,target:l.name},secs(a.a),secs(a.b),ids,s.reference.name,s.at,s.keep,i).join('\n'))
  }
  ui('Text').textContent=textDraft()|| (lines.length?[...lines,custom([...units].sort((a,b)=>a.localeCompare(b,'en',{numeric:true})),'{version}')].join('\n\n'):tr('선택한 수정 없음'));

  ui('FloatButton').disabled=ui('Write').disabled=preview!=null||!!current().locked
 }
 // Keep normal save available to the request until the version is committed.
 async function transfer(label,operation){
  const save=$('save'),review=$('itemReview'),status=$('itemMessage');
  if(save.dataset.transfer||save.dataset.saving)throw Error(tr('처리 중'));
  const prepare=ui('Prepare'),prior=prepare.textContent,oldStatus=status.textContent;
  const locked=[$('itemDelta'),$('itemClose'),$('itemConfirm')].map(b=>[b,b.disabled]);
  const prevent=e=>e.preventDefault();
  save.dataset.transfer=label;
  try{
   if(ui('Preview').open)prepare.textContent=tr(label);
   if(review.open){
    status.textContent=tr(label);review.addEventListener('cancel',prevent);
    for(const [b] of locked)b.disabled=true
   }
   counts();
   return await operation()
  }finally{
   delete save.dataset.transfer;
   review.removeEventListener('cancel',prevent);
   for(const [b,disabled] of locked)b.disabled=disabled;
   if(status.textContent===tr(label))status.textContent=oldStatus;
   prepare.textContent=prior;
   counts()
  }
 }
 function requestBlock(){
  if(preview!=null)return tr('편집 프레임으로 돌아가기');
  if($('save').dataset.transfer)return tr($('save').dataset.transfer);
  if(writing||$('save').dataset.saving||state()&&!ready())return tr('처리 중');
  if(textDraft())return tr('글로 요청');
  if((dirty||!version||state()&&changed())&&$('save').disabled)return ui('Gate').textContent||tr('검토 필요');
  return ''
 }
 function counts(){
  if(state()){basket.update(state());live()}
  delivery();
  const items=entries(),available=items.length,n=items.filter(r=>basket.has(r.key)).length;
  const saving=!!($('save').dataset.saving||$('save').dataset.transfer),plain=!!textDraft(),reasonBlocked=requestBlock();
  $('copyRequest').disabled=saving;
  more.hidden=plain;
  if(reasonBlocked&&!options.hidden)menusOff();
  more.disabled=ui('CopyAll').disabled=!!reasonBlocked||!available;
  ui('Selected').textContent=plain?tr('글로 요청'):tr('에이전트 요청')+' · '+n;

  ui('CopyAll').textContent=tr('전체 요청 검토')+' · '+available;
  ui('InlineCopy').disabled=ui('Selected').disabled=!!reasonBlocked||!n;
  
  ui('Selected').hidden=plain;
  ui('Count').textContent=n;
  const count=$('requestChecks');
  const different=items.filter(r=>!compatible(r)&&!basket.has(r.key)).length;
  const reason=$('basisCount');
  reason.hidden=!different;
  reason.textContent=different?tr('현재 영상만')+' · '+tr('기준 영상 불일치')+' '+different:'';
  ui('Selected').setAttribute('aria-describedby',different?'basisCount':'requestChecks');
  if(count)count.textContent=tr('복사 대상')+' '+n+'/'+available;
  ui('InlineCopy').title=tr('저장 후 바로 복사')+' · '+n;
  ui('InlineCopy').setAttribute('aria-label',ui('InlineCopy').title);ui('All').disabled=!available;
  ui('LocalAll').hidden=!state()||!basket.siblings().length;
  for(const local of [false,true]){
   const b=ui(local?'LocalAll':'All'),plan=bulk(local,items);
   b.disabled=selectionLocked()||!plan.keys.length;
   b.textContent=tr(plan.clear?(local?'스케치 선택 해제':'구간 선택 해제'):(local?'스케치 전체':'구간 전체'));
   const affected=plan.keys.filter(k=>basket.has(k)===plan.clear).length;
   b.title=b.textContent+' · '+(plan.clear?tr('복사 대상'):tr('현재 영상만'))+' · '+affected;
   b.textContent+=' ('+affected+')';
   if(b.disabled&&different)b.title=reason.textContent;
   if(saving)b.title=tr('처리 중');
   b.setAttribute('aria-label',b.title);
  }
  const {missing,skipped}=omissions();
  syncSaveLabel({missing,skipped});
  const warning=ui('Excluded');
  warning.hidden=!missing.length&&!skipped.length;
  warning.textContent=[missing.length?tr('마스크 누락')+' · '+missing.length+' · '+tr('글로 요청'):'',
    skipped.length?tr('체크 해제')+' · '+skipped.length:''].filter(Boolean).join(' / ');
  if(!warning.hidden)warning.textContent='⚠ '+tr('요청 제외')+' · '+warning.textContent;
  warning.title=[...missing.map(x=>title(x.l,x.s)),...skipped].join(' · ');
  const availableKeys=new Set(items.map(r=>r.key));
  for(const box of ui('List').querySelectorAll('input[type=checkbox]')){
   const available=availableKeys.has(box.value);
   box.disabled=selectionLocked()||!available;
   box.checked=available&&basket.has(box.value)
  }
  ui('List').inert=selectionLocked();
  Workspace.notices();
  if(reasonBlocked)ui('Selected').title=reasonBlocked
 }
 function warnings(){
  const s=state(),issues=new Set(),seen=[];
  if(Review.differs(s,s))issues.add(tr('기준 영상 불일치')+' · '+s.reference.name);
  missingShots(s,current());
  for(const l of s.layers.filter(l=>l.visible&&l.opacity)){
   const area=range(l);
   if(!textDraft()&&((!l.commands.some(c=>c.tool!=='erase'&&c.alpha!==0)&&(l.name||l.replacement||l.instruction||l.ref))||blank.has(l)))issues.add(tr('마스크 누락'));
   if(!enabled(l))continue;
   if(s.at<area.a||s.at>=area.b)issues.add(tr('구간 충돌'));
   if(['replace','add','remove'].includes(l.kind)&&(!l.meaning||l.meaning==='mask')){
    if(l.name&&seen.some(z=>z.name===l.name&&crosses(range(z),area)&&l.kind!==z.kind))issues.add(tr('구간 충돌'));
    seen.push(l)
   }
  }
  const a=copyArea();if(a&&(a.a!==s.a||a.b!==s.b))issues.add(tr('적용 범위')+' · '+spanText(a));
  ui('Warnings').textContent=issues.size?'⚠ '+[...issues].join(' · '):''
 }
 function sync(typing=false){
  const s=state(),l=current();if(!s||!l)return;
  if(preview!=null)stop();
  hovered='';$('rmHoverRange')?.remove();if(!typing)hide();if(quick&&quick!=='select'&&l.kind!==quick)manual();
  if(!typing)properties();
  else{
   ui('Props').hidden=s.layers.length===1&&empty(l);
   ui('Number').textContent=ui('Props').hidden?'':'#'+(index()+1);
   el('Duplicate').disabled=s.layers.length>=48||empty(l);
   editTitle.placeholder=tr('레이어 이름')
  }
  basket.added(s);
  const groups=new Set(),rows=[];
  function toggle(members,key){
   const on=members.every(x=>x[key]),lock=key==='locked';
   const b=button('',()=>toggleLayers(members,key),'rmToggle');
   icon(b,lock?(on?'lock':'unlock'):(on?'eye':'hidden'));
   b.title=tr(lock?'잠금':'적용 제외');b.setAttribute('aria-label',b.title);
   b.setAttribute('aria-pressed',String(lock?on:!on));return b
  }
  s.layers.forEach((x,i)=>{
   if(s.layers.length===1&&empty(x)){
    rows.push(tag('div',tr('수정 없음'),'rmEmpty'));return
   }
   if(x.group&&!groups.has(x.group)){
    groups.add(x.group);const g=tag('div',undefined,'row rmGroup'),members=s.layers.filter(a=>a.group===x.group);
    g.append(tag('b',x.group,'grow'),toggle(members,'visible'),toggle(members,'locked'));rows.push(g)
   }
   const row=tag('div',undefined,'rmRow'+(x===l?' on':'')),box=tag('input'),a=range(x);
   row.style.setProperty('--swatch',kinds[x.kind][1]);box.type='checkbox';box.dataset.index=i;box.id='include-'+x.id;row.id='card-'+x.id;box.value=basket.id(s,x);box.checked=included(x);box.disabled=!enabled(x);
   box.setAttribute('aria-label',tr('복사 대상')+' · '+title(x));box.onchange=()=>include(x,box.checked);
   const main=button('',()=>{
    activate(i);
    ui('List').querySelector('.rmRow.on button.grow')?.focus({preventScroll:true})
   },'grow'),desc=tag('span',undefined,'grow');
   desc.append(tag('strong',title(x),'rmLabel'),tag('small',layerDetail(x)));
   main.setAttribute('aria-pressed',String(x===l));main.id='edit-'+x.id;main.append(tag('b',String(i+1)),desc);main.title=tooltip(x);
   row.oncontextmenu=e=>context(e,i);
   main.ondblclick=()=>{editTitle.focus();editTitle.select()};
   linkRow(row,x);
   const more=actionButton('레이어 메뉴','•••',e=>{
    const r=more.getBoundingClientRect();
    context({clientX:r.left,clientY:r.bottom,preventDefault(){},stopPropagation(){}},i)
   });
   more.className='layerMenu';
   if(x.locked||!x.visible){more.textContent=x.locked?'🔒':'◌';more.title=tr(x.locked?'잠금 해제':'표시')}
   
   box.title=tr('복사 대상')+' · '+title(x);
   row.append(box,thumbnail(x,i),main,more,trash(x,()=>drop(i)));rows.push(row)
  });
  // Keep the active sketch in its chronological slot, including tied anchors.
  const groupsBySketch=carried();
  groupsBySketch.push({s,nodes:rows});
  ui('List').replaceChildren(...ordered(groupsBySketch).flatMap(g=>g.nodes));cards();
  const a=range(l),lock=s.rangeLocked||l.locked||l.kind==='protect';
  ui('In').value=+secs(a.a).toFixed(3);ui('Out').value=+secs(a.b).toFixed(3);
  ui('Lock').textContent=s.rangeLocked?'🔒':'🔓';ui('Lock').classList.toggle('on',!!s.rangeLocked);
  ui('In').disabled=ui('Out').disabled=!!lock;
  el('In').disabled=el('Out').disabled=!!s.rangeLocked;
  ui('Thumb').hidden=ui('Detach').hidden=!l.ref;if(l.ref)ui('Thumb').src=url(l.ref);
  ui('Attach').disabled=ui('Detach').disabled=!!l.locked;
  counts();warnings();windowDraw();position();
  const panel=ui('List'),row=panel.querySelector('.rmRow.on');
  if(row){
   const y=row.getBoundingClientRect().top-panel.getBoundingClientRect().top;
   if(y<0)panel.scrollTop+=y;
   else if(y+row.offsetHeight>panel.clientHeight)panel.scrollTop+=y+row.offsetHeight-panel.clientHeight
  }
 }
 function setRangeFor(l,a,b,follow=false){
  if(!l||l.locked||state().rangeLocked||l.kind==='protect'||!(0<=a&&a<b&&b<=N)){sync();message(tr('구간 충돌'));return}
  mark('선택 구간');
  const s=state();
  if(a<s.a||b>s.b){
   for(const x of s.layers)if(x!==l&&x.a==null&&x.kind!=='protect')Object.assign(x,{a:s.a,b:s.b});
   s.a=Math.min(a,s.a);s.b=Math.max(b,s.b)
  }
  if(follow){delete l.a;delete l.b}else{l.a=a;l.b=b}
  refresh()
 }
 ui('Lock').onclick=()=>{mark(state().rangeLocked?'잠금 해제':'구간 잠금');state().rangeLocked=!state().rangeLocked;refresh()};
 ui('In').onchange=ui('Out').onchange=()=>setRangeFor(current(),frame(+ui('In').value),frame(+ui('Out').value));
 function tracks(lane){
  const s=state();
  s.layers.forEach((l,i)=>{
   const a=range(l),[row,h,r]=lane('remix','', 'rmLane'+(i===index()?' chosen':''));
   linkRow(row,l);row.style.setProperty('--tone',kinds[l.kind][1]);row.dataset.index=i;r.id='layer-'+l.id;
   h.append(tag('b',String(i+1)),tag('span',title(l),'rmTitle'));h.onclick=()=>selectLayer(i);
   const clip=tag('div',undefined,'block');geom(clip,a.a,a.b);clip.append(tag('span',title(l)));
   if(!s.rangeLocked&&!l.locked&&l.kind!=='protect')clip.append(tag('i',undefined,'edge left'),tag('i',undefined,'edge right'));
   else clip.classList.add('fixed');
   r.append(clip)
  })
 }
 function alignedFrame(n,e){
  if(!snap||e.altKey)return n;
  let best=n,d=Prefs.get('tolerance')/px;
  for(const x of [...D.shots,...D.units])for(const f of [x.a,x.b])if(Math.abs(f-n)<d){best=f;d=Math.abs(f-n)}
  return best
 }
 function pointerDown(e){
  if(e.button!==0||!ready())return;
  const rail=e.target.closest('.rail');if(!rail)return;
  e.preventDefault();hide();
  if(e.target.classList.contains('rmGrip')){
   stop();const {a,b}=range(),side=e.target.classList.contains('left')?'left':'right';
   lineDrag={f:pointer(e),a,b,i:index(),block:e.target.parentElement,side};
   board.setPointerCapture(e.pointerId);return
  }
  if((rail.dataset.l==='ruler'||focused()&&rail.dataset.l==='rea')&&!e.shiftKey){
   lineDrag=rulerGesture(e,rail);board.setPointerCapture(e.pointerId);return
  }
  const f=pointer(e),row=rail.closest('.rmLane'),i=row?Number(row.dataset.index):-1;
  stop();
  const l=state().layers[i],block=e.target.closest('.block');
  if(!l||!block||block.classList.contains('fixed')){
   if(l)selectLayer(i);
   lineDrag={seek:true};peek(f)
  }else{
   const {a,b}=range(l);
   lineDrag={f,a,b,i,block,side:e.target.classList.contains('left')?'left':e.target.classList.contains('right')?'right':'move'}
  }
  board.setPointerCapture(e.pointerId)
 }
 board.addEventListener('pointermove',e=>{
  if(!lineDrag||!state())return;
  const d=lineDrag;if(d.type==='span'){dragSpan(d,e);return}
  const f=pointer(e);if(d.seek){peek(f);return}
  const n=alignedFrame(f,e),len=d.b-d.a;
  if(d.side==='left')d.next=[clamp(n,0,d.b-1),d.b];
  else if(d.side==='right')d.next=[d.a,clamp(n,d.a+1,N)];
  else{const a=clamp(alignedFrame(d.a+f-d.f,e),0,N-len);d.next=[a,a+len]}
  geom(d.block,...d.next);ui('Status').textContent=d.next.map(v=>time(v)).join(' – ')
 });
 board.addEventListener('pointerup',e=>{
  const d=lineDrag;lineDrag=null;if(!d||d.seek||!state())return;
  if(d.type==='span'){
   dragSpan(d,e);d.ghost.remove();
   if(!d.next)return navigate(d.origin);
   stop();const [a,b]=d.next,s=state();
   if(s.rangeLocked||s.layers.some(l=>l.a!=null&&(l.a<a||l.b>b))||
      ((s.at<a||s.at>=b)&&s.layers.some(l=>l.commands.length))||b<=-s.reference.offset){
    windowDraw();message(tr('구간 충돌'));return
   }
   mark('선택 구간');s.a=a;s.b=b;
   if(s.at<a||s.at>=b)retime(Math.floor((a+b-1)/2));
   refresh();return
  }
  selectLayer(d.i);if(d.next)setRangeFor(current(),...d.next)
 });
 board.addEventListener('pointercancel',()=>{if(lineDrag){lineDrag=null;windowDraw();position()}});
 ui('Snap').onclick=()=>{$('snap').click();ui('Snap').classList.toggle('on',snap)};

 function overlay(){
  if(!state())return;
  const r=canvas.getBoundingClientRect(),box=paper.getBoundingClientRect();
  ui('Pins').replaceChildren();
  if(hiddenPins||preview!=null||['wipe','both'].includes(ui('View').value))return;
  if(!r.width||!r.height)return;
  const placed=[],gap=Number(Prefs.get('pinSize'))+5;
  state().layers.forEach((l,i)=>{
   if(!enabled(l))return;
   const c=l.commands.find(c=>c.tool!=='erase');if(!c)return;
   const [x,y]=state().pins?.[l.id]??c.seed??c.points[0];
   const pinX=n=>clamp(n*r.width/canvas.width,Prefs.get('pinSize')/2,r.width-Prefs.get('pinSize')/2)+r.left-box.left;
   const pinY=n=>clamp(n*r.height/canvas.height,Prefs.get('pinSize')/2,r.height-Prefs.get('pinSize')/2)+r.top-box.top;
   let px=pinX(x),py=pinY(y);
   const crowded=()=>placed.some(([a,b])=>Math.hypot(a-px,b-py)<gap-1);
   // Search outward on a grid so several pins near a corner also fit.
   for(let radius=1;radius<=10&&crowded();radius++){
    outer:for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){
     if(Math.max(Math.abs(dx),Math.abs(dy))!==radius)continue;
     px=pinX(x+dx*gap*canvas.width/r.width);
     py=pinY(y+dy*gap*canvas.height/r.height);
     if(!crowded())break outer
    }
   }
   placed.push([px,py]);
   const pin=button(String(i+1),e=>{
    if(pin.dataset.moved)return;
    activate(i)
   });
   // Pin positions are editor metadata, separate from the layer and its mask.
   pin.oncontextmenu=e=>context(e,i);
   pin.onpointerdown=e=>{
    if(!ready()||e.button!==0)return;
    e.stopPropagation();hide();delete pin.dataset.moved;
    const startX=e.clientX,startY=e.clientY;
    let next;
    pin.setPointerCapture(e.pointerId);
    pin.onpointermove=ev=>{
     if(ev.pointerId!==e.pointerId)return;
     const dx=ev.clientX-startX,dy=ev.clientY-startY;
     if(!next&&Math.hypot(dx,dy)<3)return;
     pin.dataset.moved='1';
     next=[clamp(Math.round(x+(px-pinX(x)+dx)*canvas.width/r.width),0,canvas.width),clamp(Math.round(y+(py-pinY(y)+dy)*canvas.height/r.height),0,canvas.height)];
     pin.style.left=pinX(next[0])+'px';
     pin.style.top=pinY(next[1])+'px'
    };
    pin.onpointercancel=()=>overlay();
    pin.onpointerup=ev=>{
     pin.onpointermove(ev);pin.onpointermove=null;
     if(!next||!state())return;
     mark('번호 표시');state().pins={...state().pins,[l.id]:next};schedule();overlay()
    }
   };
   pin.style.cssText='left:'+px+'px;top:'+py+'px;--swatch:'+kinds[l.kind][1];
   if(l===current())pin.setAttribute('aria-current','true');
   pin.id='pin-'+l.id;pin.title=title(l);ui('Pins').append(pin)
  })
 }
 new ResizeObserver(overlay).observe(canvas);
 new MutationObserver(overlay).observe(canvas,{attributes:true,attributeFilter:['style']});
 ui('PinsToggle').onclick=()=>{hiddenPins=!hiddenPins;ui('PinsToggle').classList.toggle('on',!hiddenPins);overlay()};
 canvas.addEventListener('pointermove',e=>{
  const b=ui('Brush'),r=canvas.getBoundingClientRect(),p=paper.getBoundingClientRect();
  b.hidden=preview!=null||!['pen','erase','brush','fill'].includes(tool());
  if(b.hidden)return;
  const size=Math.max(3,+el('Width').value*r.width/canvas.width);
  b.style.cssText='width:'+size+'px;height:'+size+'px;left:'+(e.clientX-p.left)+'px;top:'+(e.clientY-p.top)+'px;border-color:'+el('Color').value
 });
 canvas.addEventListener('pointerleave',()=>ui('Brush').hidden=true);
 el('Kind').onchange=()=>{
  const l=current(),kind=el('Kind').value;
  if(!editable()||l.kind===kind)return;
  const floating=fieldStart;
  mark('수정 유형');l.kind=kind;delete l.replacement;delete l.color;if(!['add','remove','replace'].includes(kind))delete l.meaning;
  if(kind==='protect'){delete l.a;delete l.b}
  for(const c of l.commands)if(c.tool!=='erase')c.color=kinds[kind][1];
  selectLayer(index());schedule();
  if(floating){fieldStart=floating;floatFields()}
 };
 function brushSize(){
  const b=ui('Brush');if(b.hidden)return;
  const w=Math.max(3,+el('Width').value*canvas.getBoundingClientRect().width/canvas.width);
  b.style.width=b.style.height=w+'px'
 }
 function write(floating=false){
  if(!ready()||!editable()||preview!=null)return false;
  if(!floating){
   hide();el('Instruction').focus({preventScroll:true});el('Instruction').scrollIntoView({block:'nearest'});return true
  }
  const r=canvas.getBoundingClientRect(),c=current().commands.find(x=>x.tool!=='erase');
  const [x,y]=state().pins?.[current().id]??c?.seed??c?.points[0]??[canvas.width/2,canvas.height/2];
  editAt(r.left+r.width*x/canvas.width,r.top+r.height*y/canvas.height);return true
 }
 ui('Write').onclick=()=>write();ui('FloatButton').onclick=()=>write(true);
 function floatFields(){
  if(!fieldStart)fieldStart=beginFields();
  bubble.hidden=false;ui('Fields').prepend($('deskTarget'),el('Instruction'));ui('Float').append(ui('Fields'),$('requestNote'));bubble.append(scopeBar);ui('OK').hidden=ui('CancelText').hidden=false;
  scopeLabel();ui('Scope').disabled=current().locked||current().kind==='protect'||!!state().rangeLocked
 }
 function editAt(x,y){
  if(!editable())return;
  floatFields();
  bubble.style.left=clamp(x+14,8,innerWidth-bubble.offsetWidth-10)+'px';
  bubble.style.top=clamp(y+15,8,innerHeight-bubble.offsetHeight-10)+'px';
  el('Instruction').focus({preventScroll:true})
 }
 ui('Scope').onchange=()=>{
  const s=state(),l=current(),a=ui('Scope').value,shot=shotAt(s.at);
  const [x,y]=a==='frame'?[s.at,s.at+1]:a==='shot'?[shot.a,shot.b]:a==='all'?[0,N]:[s.a,s.b];
  const saved=fieldStart;setRangeFor(l,x,y,a==='range');if(saved){fieldStart=saved;floatFields()}scopeLabel()
 };
 ui('CancelText').onclick=cancelText;
 ui('OK').onclick=()=>{hide();el('Layout').focus()};
 bubble.onkeydown=e=>{if(e.code==='Escape'||e.code==='Enter'&&!e.isComposing&&(e.metaKey||e.ctrlKey)){e.preventDefault();e.stopPropagation();ui(e.code==='Escape'?'CancelText':'OK').click()}};
 function begin(e){hide();return false}
 function finish(e,c){
  if(!c)return;
  firstNote=null;
  if(c.tool==='erase'||c.alpha===0){
   const tmp=tag('canvas');tmp.width=canvas.width;tmp.height=canvas.height;
   const g=tmp.getContext('2d');paintPreview(g,current());
   const pixels=new Uint32Array(g.getImageData(0,0,tmp.width,tmp.height).data.buffer);
   if(!pixels.some(x=>x!==0))blank.add(current());else blank.delete(current())
  }else blank.delete(current());
  sync();
  if(e&&ui('Instant').checked&&c.tool!=='erase'&&!current().instruction)editAt(e.clientX,e.clientY)
 }
 async function compare(){
  const id=++compareId;
  if(ui('Source').hidden||!state())return;
  const key=state().reference.key==='source'?(P.base!=='source'?P.base:Object.keys(D.bases).find(k=>k!=='source')):'source';
  const f=preview??state().at,img=ui('Original');
  img.hidden=true;ui('Caption').textContent=key?D.bases[key]:tr('원본');
  try{
   const src=new Image();src.src='sketch-frame?key='+encodeURIComponent(key||'source')+'&n='+f;
   await src.decode();if(id!==compareId)return;
   img.src=src.src;img.hidden=false
  }catch{if(id===compareId)ui('Caption').textContent=tr('검토 필요')}
 }
 ui('View').onchange=e=>{
  const mode=e.target.value;stop();hide();compareId++;
  ui('Source').hidden=!['pair','both'].includes(mode);
  wipe(['wipe','both'].includes(mode));compare();e.target.blur()
 };
 let pending=false,lastPreview=0;
 async function display(){
  if(pending||preview==null)return;
  pending=true;const f=preview,id=playId;
  try{
   const img=await frameImg(f);
   if(id===playId&&preview===f){
    const g=canvas.getContext('2d');g.globalAlpha=1;g.drawImage(img,0,0,canvas.width,canvas.height);
    for(const l of state().layers.filter(enabled)){
     const a=range(l);if(a.a<=f&&f<a.b)paintPreview(g,l)
    }
    position(f);compare();overlay();
    ui('Return').disabled=ui('Return').hidden
   }
  }catch(e){if(id===playId&&preview===f){stop();message(e.message)}}
  finally{pending=false;if(preview!=null&&(f!==preview||id!==playId))display()}
 }
 // Preview is read-only. Keep transport and shot navigation available.
 function previewControls(on){
  ui('Peek').hidden=ui('Back').hidden=!on;
  if(!on)ui('Return').hidden=true;
  const input=el('Instruction');
  if(on&&document.activeElement===input)input.blur();
  input.disabled=on||!!current()?.locked;
  for(const k of ['Fields','ScopeBar','Props','Track','Drop','Details','Extra','Rail','Options','New']){
   const node=ui(k);if(node)node.inert=on||el('Layout').inert
  }
  for(const k of ['Preserve','Undo','Redo','Copy','Base','ImportClip'])el(k).inert=on;
  Workspace.history();
  ui('Brush').hidden=true;
  if(on){ui('Pins').replaceChildren();menusOff()}
  counts()
 }
 function peek(f){
  if(!state()||selectionLocked())return;
  const entering=preview==null;
  hide();preview=clamp(Math.round(f),Math.max(0,-state().reference.offset),N-1);
  if(entering)previewControls(true);
  // Do not adopt a seek target until that exact frame has been painted.
  const s=state(),outside=preview<s.a||preview>=s.b;
  const conflict=outside&&(s.rangeLocked||s.layers.some(enabled));
  ui('Return').hidden=conflict;
  ui('Return').disabled=true;
  ui('PeekInfo').textContent=tr('미리보기')+' · '+time(preview)+'  /  '+tr('편집 중')+' · '+time(s.at)+
   (conflict?' · '+tr('선택 구간')+' '+spanText(s):'');
  display()
 }
 function stop(){
  if(preview==null)return;
  playId++;preview=null;$('play').classList.remove('on');icon($('play'),'play');
  previewControls(false);position();redraw();compare()
 }
 function navigate(f){
  const s=state();if(!s||!ready())return;
  f=clamp(f,0,N-1);
  stop();
  if(f<s.a||f>=s.b){
   if(s.rangeLocked||s.layers.some(l=>l.commands.length||l.a!=null))return peek(f);
   const shot=shotAt(f);s.a=shot.a;s.b=shot.b
  }
  retime(f);sync()
 }
 ui('Back').onclick=()=>{stop();el('Layout').focus({preventScroll:true})};
 ui('Return').onclick=()=>{
  if(preview==null||ui('Return').disabled)return;
  const f=preview;stop();
  const s=state();
  if(f<s.a||f>=s.b){
   if(s.rangeLocked||s.layers.some(enabled)){message(tr('구간 충돌'));return}
   mark('선택 구간');const shot=shotAt(f);s.a=shot.a;s.b=shot.b;
   for(const l of s.layers){delete l.a;delete l.b}
  }
  retime(f);sync();el('Layout').focus({preventScroll:true})
 };
 const playVideo=$('play').onclick;
 $('play').onclick=()=>{
  if(!state())return playVideo();
  if($('play').classList.contains('on'))return stop();
  if(!ready())return;
  $('play').classList.add('on');icon($('play'),'pause');const id=++playId,{a,b}=range();lastPreview=a;
  const tick=async()=>{
   if(playId!==id)return;
   peek(lastPreview);
   if(pending)await new Promise(resolve=>{const wait=()=>pending&&id===playId?requestAnimationFrame(wait):resolve();wait()});
   if(id!==playId)return;
   lastPreview=lastPreview+1>=b?a:lastPreview+1;setTimeout(tick,1000/fps)
  };tick()
 };
 for(const [name,dir] of [['Prev',-1],['Next',1]])ui(name).onclick=async()=>{
  if(state()&&!ready())return;
  const next=P.sketches.filter(s=>(s.at-head)*dir>0).sort((a,b)=>dir*(a.at-b.at))[0];
  if(!next)return;
  await switchSketch(next)
 };
 function attachTo(l,key){
  if(!state()?.layers.includes(l)||l.locked)return;
  mark('참조 이미지');l.ref=key;sync();schedule()
 }
 ui('Attach').onclick=()=>{const l=current();attach('ref',k=>attachTo(l,k))};
 ui('Detach').onclick=()=>{mark('참조 이미지');delete current().ref;sync();schedule()};
 async function dropped(file,ext){
  if(!editable())return;
  const l=current();
  try{
   if(!file?.size||file.size>12*1024**2||!['jpg','jpeg','png'].includes(ext))throw Error(tr('PNG 또는 JPEG를 선택하세요.')+' · 12 MB');
   const data=await api('attach?kind=ref&suffix='+ext.replace('jpeg','jpg'),file);
   attachTo(l,data.key)
  }catch(e){message(e.message)}
 }
 window.reaImageDrop=(ext,data)=>{
  if(!state()){window.reaDrag?.('drop',[null]);return}
  return dropped(new Blob([Uint8Array.from(atob(data),v=>v.charCodeAt(0))]),ext)
 };
 ui('Drop').ondragover=el('Layout').ondragover=e=>{e.preventDefault();ui('Drop').classList.add('on')};
 ui('Drop').ondragleave=el('Layout').ondragleave=()=>ui('Drop').classList.remove('on');
 ui('Drop').ondrop=el('Layout').ondrop=e=>{
  e.preventDefault();ui('Drop').classList.remove('on');
  if(!window.__REA_DESKTOP__){const file=e.dataTransfer.files[0];dropped(file,file?.name.split('.').pop().toLowerCase())}
 };
 function selectScope(local){
  if(selectionLocked())return;
  const {keys,clear}=bulk(local);
  for(const key of keys)basket.set(key,!clear);
  counts();if(state()){warnings();if(changed())schedule()}
 }
 ui('LocalAll').onclick=()=>selectScope(true);
 ui('All').onclick=()=>selectScope(false);
 // Review the live draft without committing edits or writing a request.
 function previewRequest(allItems){
  const modal=ui('Preview'),s=state();let v=version;
  const collect=()=>allItems?entries():selectedEntries();
  const records=collect();
  if(requestBlock()||!records.length||modal.open)return;
  const working=copyArea()||R;
  const span=editorRequestRange(records,working);
  if(!span)return notify(tr('구간 충돌'));
  const {a,b}=span;
  const describe=()=>{
   const area=copyArea()||R;
   return JSON.stringify([dirty,area.a,area.b,collect().map(x=>[x.key,x.l,title(x.l,x.s)])])
  };
  let token=describe();
  const payload=()=>JSON.stringify([copyArea()||R,collect().map(x=>[x.key,x.l.instruction,x.l.name,x.l.replacement,x.l.commands,x.l.a,x.l.b])]);
  const content=payload();
  const save=dirty||!v||s&&changed();
  ui('PreviewTitle').textContent=[tr('요청 검토'),records.length,spanText({a,b})].join(' · ');
  ui('PreviewRows').replaceChildren(...records.map(({s,l})=>{
   const area=l.a==null?s:l;
   const reason=blank.has(l)?tr('마스크 누락'):!crosses(area,{a,b})?tr('누락되거나 구간 밖인 레이어가 있습니다.'):Review.differs(s,editorRequestRange([{s,l}],{a,b})||area)?tr('기준 영상 불일치'):'';
   const line=tag('p'),caption=tag('span'),num=s.layers.indexOf(l)+1;
   const label='#'+num+' · '+tr(kinds[l.kind]?.[0]||l.kind)+' · '+time(s.at);
   let image;
   if(s===state()&&guide()){
    image=tag('canvas');image.width=384;image.height=Math.max(1,Math.round(384*canvas.height/canvas.width));
    const g=image.getContext('2d');g.drawImage(guide(),0,0,image.width,image.height);
    g.scale(image.width/canvas.width,image.height/canvas.height);paintPreview(g,l)
   }else{
    image=tag('img');image.src=url(l.png||s.composite);image.alt=label;
    if(s.original)image.style.backgroundImage='url("'+url(s.original)+'")'
   }
   image.setAttribute('role','img');image.setAttribute('aria-label',label);
   line.className='reviewLayer';line.setAttribute('role','listitem');line.append(image,caption);
   const shownArea=editorRequestRange([{s,l}],working)||area;
   const detail=[l.target||l.name,l.replacement].filter(Boolean).join(' → ');
   const kind=tr(kinds[l.kind]?.[0]||l.kind),name=s.titles?.[l.id]?.trim();
   const main=l.instruction?.trim()||detail||(editorLayerContent(l)==='drawing'?tr('그림만'):name||'');
   if(main&&main!==kind)caption.append(tag('strong',main));
   caption.append(tag('small',label+' · '+spanText(shownArea)));
   const shown=new Set([kind,main]);
   for(const t of [name,detail])if(t&&!shown.has(t)){caption.append(tag('span',t));shown.add(t)}
   if(reason)caption.append(tag('span',reason,'rvWarning'));
   const gaps=uncovered(s,l,shownArea,records);
   if(gaps.length)caption.append(tag('span',coverageLabel(gaps),'coverageNote'))
   return line
  }));
  const {missing,skipped}=omissions();
  if(!allItems)for(const name of skipped)ui('PreviewRows').append(tag('p','⚠ '+tr('요청 제외')+' · '+name+' · '+tr('체크 해제'),'rvWarning'));
  for(const {s:origin,l} of missing){
   const warning=tag('p','⚠ '+tr('요청 제외')+' · '+title(l,origin)+' · '+tr('마스크 누락')+' · '+tr('글로 요청'),'rvWarning');
   ui('PreviewRows').append(warning)
  }
  const problem=ui('Problem'),prepare=ui('Prepare');
  problem.hidden=true;problem.textContent='';
  ui('Prepare').textContent=(save?tr('버전 저장')+' → ':'')+tr('수정 요청 준비');
  const restore=editorReturnFocus(ui('Selected'));
  modal.onclose=()=>{if(!modal.open)restore()};
  modal.onkeydown=e=>{
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(!prepare.disabled)modal.close();return}
   if(e.key!=='Tab')return;
   if(prepare.disabled){e.preventDefault();ui('PreviewRows').focus();return}
   const order=[ui('PreviewClose'),ui('PreviewRows'),ui('Prepare')];
   e.preventDefault();order[(order.indexOf(document.activeElement)+(e.shiftKey?2:1))%3].focus()
  };
  ui('PreviewClose').onclick=()=>modal.close();
  modal.oncancel=e=>{if(prepare.disabled)e.preventDefault()};
  prepare.onclick=async()=>{
   if(!modal.open||prepare.disabled)return;
   if(state()!==s||v!==version||token!==describe()){
    if(requestBlock()||!collect().length){
     problem.textContent=requestBlock()||tr('선택한 수정 없음');problem.hidden=false;return
    }
    modal.close();previewRequest(allItems);return
   }
   problem.hidden=true;problem.textContent='';
   prepare.disabled=ui('PreviewClose').disabled=true;
   try{
    await request(records.filter(x=>x.s===s).map(x=>x.l),false,allItems,true);
    $('itemReview').addEventListener('close',restore,{once:true});
    modal.close()
   }catch(e){
    problem.textContent=e.message||String(e);problem.hidden=false;
    // A successful save can precede a failed request. Rebase only if
    // the selection, instructions and bounds are still the same.
    if(state()===s&&content===payload()){
     v=version;token=describe();
     if(!dirty&&version&&!(s&&changed()))prepare.textContent=tr('수정 요청 준비')
    }
   }finally{
    prepare.disabled=ui('PreviewClose').disabled=false;
    if(modal.open)prepare.focus()
   }
  };
  modal.showModal();ui('PreviewRows').scrollTop=0;ui('PreviewClose').focus()
 }
 ui('Selected').onclick=()=>previewRequest(false);
 ui('CopyAll').onclick=()=>previewRequest(true);
 // WebKit requires the clipboard call itself during the user gesture.
 // Resolve its data only after a successful version save and request validation.
 ui('InlineCopy').onclick=async()=>{
  if(requestBlock())return;
  const layers=selection();
  if(!ui('Excluded').hidden)return previewRequest(false);
  if(state()&&!ready()||!selectionIds().length||writing)return;
  if(layers.some(l=>blank.has(l)))return message(tr('마스크 누락'));
  if(typeof ClipboardItem==='undefined'||!navigator.clipboard?.write)return request(layers,true);
  let resolve,reject;
  const value=new Promise((ok,no)=>{resolve=ok;reject=no});
  value.catch(()=>{});
  let written;
  try{written=navigator.clipboard.write([new ClipboardItem({'text/plain':value})]).then(()=>true,()=>false)}
  catch{return request(layers,true)}
  try{
   await request(layers,async text=>{
    resolve(new Blob([text],{type:'text/plain'}));
    if(!await written)throw Error('clipboard')
   })
  }finally{reject(Error('cancelled'))}
 };
 async function request(layers,direct=false,allItems=false,preview=false){
  const s=state(),id=s?.id;
  function fail(reason){
   if(preview)throw Error(reason);
   notify(reason);if(s)message(reason)
  }
  const blocked=requestBlock();if(blocked)return fail(blocked);
  const ids=allItems?entries().map(x=>x.key):selectionIds();
  if(!ids.length)return fail(tr('선택한 수정 없음'));
  const scope=editorRequestRange(allItems?entries():selectedEntries(),copyArea()||R);
  if(!scope)return fail(tr('구간 충돌'));
  if(layers.some(l=>blank.has(l)))return fail(tr('마스크 누락'));
  if(layers.some(l=>!crosses(range(l),scope)))return fail(tr('누락되거나 구간 밖인 레이어가 있습니다.'));
  const snapshot=()=>{
   const area=copyArea()||R;
   return JSON.stringify([state()?.id,selectionIds(),area.a,area.b,allItems?entries().map(x=>x.key):null])
  };
  const initial=snapshot();
  writing=true;
  try{
   stop();hide();counts();
   if((dirty||!version||s&&changed())&&!await $('save').onclick())
    throw Error($('save').dataset.failure||el('Hint').textContent||tr('먼저 버전 저장을 눌러 주세요.'));
   if(dirty||state()!==s||s&&changed())throw Error(tr('검토 필요'));
   if(initial!==snapshot())throw Error(tr('검토 필요'));
   const result=await review(ids,id,direct,null,false,{a:scope.a,b:scope.b},()=>initial===snapshot());
   if(preview&&!$('itemReview').open)throw Error(tr('검토 필요'));
   return result
  }catch(e){return fail(e.message||String(e))}finally{writing=false;counts()}
 }
 let rows=[],openedRange=null;
 function copyArea(){
  const s=state(),shared=basket.shared();
  if(s&&shared)return shared;
  if(!s||!openedRange||openedRange.id!==s.id||openedRange.start!==s.a||openedRange.end!==s.b)return s;
  return openedRange
 }
 function carried(){
  return basket.siblings().map(r=>{
   const row=tag('div',undefined,'rmCarry'),box=r.box.cloneNode();
   const area=r.l.a==null?r.s:r.l;
   const name=title(r.l,r.s);
   const jump=button('',async()=>{
    if(!ready())return;
    const target=P.sketches.find(x=>x.id===r.s.id);
    if(target)await openLayer(target,r.l,true)
   },'carryOpen');
   jump.append(tag('strong',name),tag('small',time(r.s.at)+' · '+spanText(area)));
   jump.title=tooltip(r.l,r.s);
   box.checked=basket.has(r.key);
   box.onchange=()=>{if(!selectionLocked())basket.set(r.key,box.checked);counts();warnings()};
   row.append(box,jump);Review.checkBasis([{row,box,l:r.l,compare:()=>compareFrames(r.s,false,r.l)}]);return {s:r.s,nodes:[row]}
  })
 }
 function checkpoint(){basket.checkpoint();counts()}
 function copyFrame(id){basket.fork(state(),id)}
 async function openLayer(s,l,solo=false){
  const subset={a:Math.max(R.a,s.a),b:Math.min(R.b,s.b),start:s.a,end:s.b,id:s.id};
  if(!await switchSketch(s))return;
  if(state()?.id===s.id&&(subset.a>s.a||subset.b<s.b))openedRange=subset;
  if(!ready()||state()?.id!==s.id)return;
  const id=l.id??String(s.layers.filter(enabled).indexOf(l));
  const i=state().layers.findIndex(x=>x.id===id);
  if(i>=0){if(solo){activate(i);ui('List').querySelector('.rmRow.on button.grow')?.focus({preventScroll:true})}else selectLayer(i)}
 }
 function mainList(){
  if(state())return;
  rows=[];
  for(const k of ['Minus','Plus','Fit','Play'])el(k).disabled=true;
  ui('Prev').disabled=!P.sketches.some(s=>s.at<head);
  ui('Next').disabled=!P.sketches.some(s=>s.at>head);
  el('Close').disabled=el('Apply').disabled=el('Copy').disabled=el('Remove').disabled=true;
  el('In').disabled=el('Out').disabled=false;
  el('In').value=+secs(R.a).toFixed(3);el('Out').value=+secs(R.b).toFixed(3);
  for(const {s,l,key:id} of basket.saved(P.sketches,R)){
    const area=l.a==null?s:l;
    const row=tag('div',undefined,'rmRow'),box=tag('input');box.type='checkbox';box.setAttribute('aria-label',tr('복사 대상')+' · '+title(l,s));box.title=tr('복사 대상');
    box.value=id;box.dataset.sketch=s.id;box.dataset.layer=l.id??id.split('/').at(-1);box.checked=basket.has(id);
    row.style.setProperty('--swatch',kinds[l.kind][1]);
    const b=button('',()=>openLayer(s,l,true),'grow'),label=tag('span',undefined,'grow');
    const thumb=tag('img');thumb.loading='lazy';thumb.alt='';thumb.src=url(l.png||s.composite);
    if(s.original)thumb.style.backgroundImage='url("'+url(s.original)+'")';
    b.append(thumb);
    b.title=tooltip(l,s);
    label.append(tag('strong',title(l,s),'rmLabel'),tag('small',spanText(area)));
    const withActive=async fn=>{
     await openLayer(s,l);
     if(ready()&&state()?.id===s.id&&current().id===box.dataset.layer)fn()
    };
    row.oncontextmenu=e=>{e.preventDefault();withActive(()=>context(e,index()))};
    b.append(label);
    const compare=actionButton('결과 비교','◫',()=>compareFrames(s,false,l));
    row.append(box,b,compare,trash(l,()=>withActive(()=>drop(index()))));rows.push({key:id,s,l,row,box})
  }
  const incomplete=omissions().missing.map(({s,l})=>{
   const b=button('',()=>openLayer(s,l,true),'textDraft');
   b.textContent=title(l,s)+' · '+tr('글로 요청');return b
  });
  ui('List').replaceChildren(...rows.map(r=>r.row),...incomplete);
  Review.checkBasis(rows);
  $('drawTip').hidden=!!rows.length;
  for(const r of rows)r.box.onchange=()=>{if(!selectionLocked())basket.set(r.key,r.box.checked);counts()};
  counts()
 }
 async function review(ids,id,direct=false,task=null,delta=false,scope=null,unchanged=()=>true){
   const v=version,modal=$('itemReview'),field=$('itemPrompt'),confirm=$('itemConfirm'),images=$('itemImages');
   const area=task||scope||copyArea()||R;
   const {path,data,deltaCount}=await transfer('요청 준비 중',()=>api('canvas-request',{version:v,items:ids,scope:{a:area.a,b:area.b},task:task?.id,delta}));
   const filter=$('itemDelta');
   filter.hidden=task!=null||deltaCount==null;
   filter.disabled=!delta&&!deltaCount;
   filter.textContent=delta?tr('전체 선택')+' · '+ids.length:tr('이전 요청과 달라진 항목만')+' · '+(deltaCount||0);
   filter.onclick=async()=>{
    filter.disabled=true;confirm.disabled=true;
    try{await review(ids,id,false,task,!delta,scope,unchanged)}catch(e){filter.disabled=false;confirm.disabled=false;error(e)}
   };
   const expected=task?task.layers:ids;
   const valid=()=>editorMatchesRequest(data,v,area,expected,delta)&&unchanged()&&v===version&&!dirty&&
    (id?state()?.id===id&&!changed():!state());
   if(!valid())throw Error(tr('검토 필요'));
   const vars={project:D.name,stage:tr('스케치'),units:data.units.join(', ')||'—',version:v};
   const extra=custom(data.units,v);
   const lines=[extra,...Review.summary(data,kinds)];
   brief.hidden=false;technical.open=false;
   brief.replaceChildren(tag('strong',spanText(data.scope)+' · '+tr('수정 사항')+' '+data.changes.length));
   const lookup=new Map();
   for(const s of P.sketches)for(const l of s.layers)lookup.set(basket.id(s,l),{s,l});
   const linked=data.changes.map(row=>lookup.get(row.id+'/'+row.part));
   const targets=linked.filter(Boolean);
   for(const [i,{after:side}] of data.changes.entries()){
    const l=side.layer;
    const kind=tr(kinds[l.kind][0]);
    const target=l.target?.split(' · ')[0]===kind&&/^.+ · [0-9]+$/.test(l.target)?'':l.target;
    const summary=[target,l.replacement].filter(Boolean).join(' → ')||(!l.instruction?.trim()&&!l.ref?tr('그림만'):'');
    brief.append(tag('p', [...new Set([kind,summary,l.instruction].filter(Boolean))].join(' · ')));
    const record=linked[i];
    if(record){
     const gaps=uncovered(record.s,record.l,side,targets);
     if(gaps.length)brief.append(tag('small',coverageLabel(gaps),'coverageNote'))
    }
   }
   if(task)brief.append(tag('p',task.text||task.title));
   technical.querySelector('summary').textContent=tr('복사 미리보기')+' · '+tr('세부 설정');
   delivery('전달 준비',data.changes.length);
   Analysis.showContext(data);
   const warnings=Review.warnings(data.warnings,data.changes);
   $('itemFlags').textContent=warnings.join('\n');$('itemFlags').hidden=!warnings.length;
   const basis=data.warnings.filter(x=>x.code==='basis');
   // Confirmation is bound to this exact preparation. Rebuilding a delta
   // replaces the controls, so no previous answer can carry over.
   const confirmations=basis.map(({index})=>{
    const side=data.changes[index].after,box=tag('input'),label=tag('label');
    box.type='checkbox';box.className='basisOptIn';
    label.append(box,document.createTextNode(tr('다른 기준 영상 포함')+' · #'+(index+1)+' · '+side.reference.name+' · '+spanText(side)));
    $('itemFlags').append(label);return box
   });
   const pending=()=>confirmations.some(b=>!b.checked);
   for(const b of confirmations)b.onchange=()=>{confirm.disabled=pending()};
   if(warnings.length&&direct==='agent')throw Error(warnings.join('\n'));
   if(warnings.length)direct=false;
   images.replaceChildren();Requests.previews(data,path,images);
   data.changes.forEach(({after:{layer:l}})=>{
    for(const k of [l.asset,l.ref])if(k){const img=tag('img');img.src=url(k);img.alt=l.target;images.append(img)}
   });
   field.value=[...lines,path].join('\n');$('itemMessage').textContent=tr('전달 준비')+' · '+data.changes.length;
   const info=ui('Meta')||tag('small');info.id='rmMeta';info.textContent=vars.units+' · '+data.scope.a+'–'+data.scope.b+' f';technical.querySelector('summary').after(info);confirm.disabled=pending();
   confirm.onclick=async()=>{
    if(confirm.disabled||pending()||!field.value.trim())return;
    if(!valid()){
     $('itemMessage').textContent=tr('검토 필요');confirm.disabled=true;
     if(direct)throw Error(tr('검토 필요'));
     return
    }
    confirm.disabled=true;
    try{
     const text=field.value;
     await transfer('복사 중',async()=>{
      if(typeof direct==='function')await direct(text);else await navigator.clipboard.writeText(text);
      await Workflow.track(data,path,text)
     });
     if(!valid()){delivery();notify(tr('검토 필요'));return}
     delivery('복사 완료',data.changes.length);
     if(modal.open)modal.close();(id?message:notify)(tr('복사했습니다.')+' · '+data.changes.length)}
    catch{showText(tr('텍스트를 복사하세요.'),field.value)}finally{confirm.disabled=pending()}
   };
   if(!direct)Desk.bind(field,()=>!confirm.disabled&&!pending()&&valid(),area,data,task);
   if(direct==='agent')return {prompt:field.value,data,path,valid};
   if(direct)return confirm.onclick();
   if(!modal.open)modal.showModal();field.scrollTop=0
 }
 async function copySelected(allowed){
  if(!selectionIds().length)throw Error('nothing_selected');
  const {prompt,data,path,valid}=await request(selection(),'agent')||{};
  if(!allowed()||!prompt||!valid())throw Error('request_not_ready');
  let copied=false;
  await transfer('복사 중',async()=>{
   try{await navigator.clipboard.writeText(prompt);copied=true}catch{}
   if(copied&&valid()){delivery('복사 완료',data.changes.length);await Workflow.track(data,path,prompt)}
  });
  if(!copied&&allowed())$('itemReview').showModal();
  return {copied,prompt}
 }
 function requestScope(){
  const area=copyArea()||R;
  const records=selectedEntries();
  return records.length?editorRequestRange(records,area):{a:area.a,b:area.b}
 }
 return {selectedEntries,requestScope,omissions,toggleLock(){if(ready()&&!empty(current()))toggleLayers([current()],'locked')},pauseView(){stop();hide();menusOff()},copyFrame,commands,dismiss,selectionIds,included,include,reset(){basket.reset();prepared=null;ui('FirstText').value='';el('Open').classList.remove('primary')},properties,resolveBase,handles,paintMask,delivery,selectLayer,context,dim:()=>isolate&&preview==null,copyArea,copyTask:t=>review([],null,false,t),checkpoint,layout,startTool,preferences,initial,copySelected,choices,focused,write,brushSize,cards,live,pick,navigate,counts,mainList,enter,leave,position,tracks,pointerDown,range,manual,quick:()=>quick,shortcut,sync,overlay,compare,rename,
  begin,finish,stop,peek,previewing:()=>preview!=null,locked:()=>!!state()?.rangeLocked}
}
