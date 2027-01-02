'use strict';
// Window chrome is a projection. A selected object and an export checkmark
// are different things. Neither introduces a new saved document format.
const Workspace=(()=>{
 const tabs=all('#inspectTabs [data-tab]');
 const project=$('projectCommands'),toggle=$('projectMenu');
 const choice=$('contextChoice');
 const projects=all('nav [data-page]');
 // The navigator lists the actual cast and timeline objects, never copies
 // of their editable properties.
 function castRows(){
  const panel=$('castList');if(!panel||!P)return;
  const rows=P.swaps.map((x,i)=>{
   const label=[x.from,x.to].filter(Boolean).join(' → ')||tr('배역표')+' '+(i+1);
   const b=button('',()=>{
    projects.find(b=>b.dataset.page==='cast').click();
    const target=$('actors').children[i];
    if(target){target.scrollIntoView({block:'center'});target.querySelector('textarea')?.focus({preventScroll:true})}
   });
   b.title=label;
   if(x.ref){const img=tag('img');img.alt='';img.src=url(x.ref);b.append(img)}
   else b.append(tag('small','◇'));
   b.append(tag('span',label));return b
  });
  panel.replaceChildren(...rows,button('＋ '+tr('배역표'),()=>projects.find(b=>b.dataset.page==='cast').click()))
 }
 function selection(){
  const badge=$('scopeSummary');if(!badge||!P)return;
  const range=Sketch.remix.requestScope(),count=Sketch.remix.selectionIds().length;
  badge.hidden=!count;
  if(!count)return;
  badge.textContent=range?rangeLabel(range):'⚠ '+tr('구간 충돌');
  badge.title=range?'['+range.a+', '+range.b+') · '+(range.b-range.a)+' f':tr('구간 충돌')
 }
 function menu(open){
  project.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
  if(open)$('openFolder').focus()
 }
 function context(name){
  choice.value=['partial','edit','key'].includes(name)?'more':name;$('toLayer').hidden=name==='partial';
  for(const b of all('#contextBar [data-view]')){
   b.classList.toggle('on',b.dataset.view===name);b.setAttribute('aria-pressed',String(b.dataset.view===name))
  }
  $('inspectorTitle').textContent=tr('속성');
  $('panel').dataset.context=name;
  const dockVisible=name==='partial'&&!$('rmExtra').hidden;
  $('rmAdvanced').setAttribute('aria-expanded',String(dockVisible));
  $('rmAdvanced').classList.toggle('dockActive',dockVisible);
  if(name==='ai'&&P)promptView()
 }
 function outline(){
  const list=$('outline');
  if(!P||list.hidden)return;
  const current=Sketch.agentState()?.id;
  const rows=P.sketches.map(s=>{
   const buttonLabel=s.layers.map(x=>s.titles?.[x.id]||x.name||x.instruction).filter(Boolean).join(' · ')||tr('스케치');
   const b=button('',async()=>{
    if(Sketch.agentState()?.id===s.id){inspectTab('partial');return}
    await Sketch.switchSketch(s,saved=>{setRange(saved.a,saved.b,'sketch');seek(saved.at);reveal()})
   });
   b.append(tag('time',time(s.at)),tag('span',buttonLabel));b.title=buttonLabel;
   b.classList.toggle('on',s.id===current);return b
  });
  list.replaceChildren(...(rows.length?rows:[tag('small',tr('수정 없음'))]))
 }
 function notices(){
  const hint=$('rmGate'),notice=$('layerNotice');
  const textOnly=!!Sketch.textDraft(),waiting=$('skLayout').inert||!!$('save').dataset.saving||!!$('save').dataset.transfer;
  $('status').setAttribute('aria-busy',String(waiting));
  const note=$('requestNote');
  if(note){
   note.hidden=!Sketch.active();
   if(!note.hidden){
    const row=$('rmList').querySelector('.rmRow.on input[type=checkbox]');
    const label=Sketch.remix.previewing()?tr('미리보기')+' · '+tr('편집 프레임으로 돌아가기'):textOnly?tr(Sketch.remix.selectionIds().length?
     '체크한 레이어는 자동으로 포함되지 않습니다. 검토 창에서 연결하세요.':'글만 전달합니다. 레이어는 검토 창에서 연결하세요.'):
     row?tr('편집 중')+' '+$('rmNumber').textContent+' · '+tr(row.checked?'복사 대상':'요청 제외'):'';
    if(note.textContent!==label)note.textContent=label;
    note.hidden=!label;
    note.classList.toggle('included',!Sketch.remix.previewing()&&!textOnly&&!!row?.checked)
   }
  }
  const blocked=Sketch.active()&&Sketch.hasDraft()&&!hint.hidden&&$('skApply').disabled;
  notice.disabled=!!(blocked&&!$('skInstruction').value.trim()&&tab==='partial');
  $('layerText').hidden=Sketch.remix.previewing()||textOnly||!Sketch.active()||!$('skInstruction').value.trim()||Sketch.marked();
  notice.hidden=!blocked||textOnly;notice.title=hint.textContent;
  notice.textContent=blocked?'⚠ '+hint.textContent:'';
  $('save').title=waiting?tr('처리 중'):$('save').disabled&&blocked?hint.textContent:tr('버전 저장');
  $('rmSelected').title=waiting?tr('처리 중'):tr('에이전트 요청')+' · '+($('rmSelected').disabled?tr('선택한 수정 없음'):tr('복사 대상'));
  const done=$('finishSketch');
  if(done){
   done.hidden=!Sketch.active();
   done.disabled=!!(Sketch.remix.previewing()||waiting||blocked&&!textOnly);
   done.textContent=textOnly?tr('글로 요청'):$('skApply').textContent===tr('삭제 적용')?tr('삭제 적용'):tr('편집 완료');
   done.title=waiting?tr('처리 중'):blocked?hint.textContent:done.textContent
  }
 }
 function history(){
  for(const [k,back] of [['backEdit',true],['nextEdit',false]]){
   const node=$(k),next=nextCommand(back);
   node.disabled=!next||Sketch.active()&&Sketch.remix.previewing();
   node.title=[tr(back?'실행 취소':'다시 실행'),tr('전체'),next?.name].filter(Boolean).join(' · ');
   node.setAttribute('aria-label',node.title)
  }
 }
 // The palette invokes the same controls as the menu, inspector and tool strip.
 function quickActions(){
  const dialog=tag('dialog'),query=tag('input'),results=tag('div');
  dialog.id='quickActions';dialog.setAttribute('aria-label',tr('빠른 메뉴'));
  const launch=button('⌕  '+tr('빠른 메뉴'),()=>{query.value='';render();dialog.showModal();query.focus()});
  launch.id='findAction';launch.title=tr('빠른 메뉴')+' · '+tr('⌘K');
  $('historyTools').after(launch);
  query.type='search';query.placeholder=tr('빠른 메뉴');query.setAttribute('aria-label',query.placeholder);
  const line=tag('div',undefined,'row');
  line.append(query,button('Esc',()=>dialog.close()));dialog.append(line,results);document.body.append(dialog);
  const targets=all('#projectCommands nav button,#openFolder,#prefOpen,#help,#inspectTabs button,#rmDrawing button,#rmGestures button,#skTools button,#storyOpen,#reviewOpen,#rmLayout,#save,#rmSelected,#edGuide,#showLayers,#backEdit,#nextEdit,#skApply,#skRemove,#skDuplicate,#rmAdvanced,#finishSketch,#skClose,#rmMore');
  const labels={rmSelected:'에이전트 요청',rmMore:'복사 옵션',showLayers:'레이어',save:'버전 저장',
   backEdit:'실행 취소',nextEdit:'다시 실행',skRemove:'스케치 전체 삭제',reviewOpen:'요청과 결과',skApply:'적용 후 계속 편집',finishSketch:'편집 완료',skClose:'변경 버리기'};
  let cursor=0;
  function focusRow(i){
   const rows=Array.from(results.querySelectorAll('button:not(:disabled)'));
   if(!rows.length)return;
   cursor=(i+rows.length)%rows.length;
   rows.forEach((row,n)=>row.classList.toggle('on',n===cursor));
   if(dialog.open)rows[cursor].scrollIntoView({block:'nearest'})
  }
  function render(){
   results.replaceChildren();
   const value=query.value.trim().toLocaleLowerCase();
   function entry(label,invoke,disabled=false,alias=''){
    if(![label,alias].join(' ').toLocaleLowerCase().includes(value))return;
    const row=button(label,()=>{dialog.close();invoke()});
    row.disabled=disabled;results.append(row)
   }
   const selected=document.querySelector('#rmList .rmRow.on');
   const locked=selected?.querySelector('.rmTrash')?.disabled;
   for(const target of targets){
    if(target.id==='skRemove')entry(tr('수정 삭제'),()=>selected.querySelector('.rmTrash').click(),!selected||locked,tr('레이어'));
    const id=target.id;
    // Action labels are stable. Hover hints can contain the previous command's name.
    if((id==='rmSelected'||id==='rmMore')&&target.hidden)continue;
    if(id==='skApply'&&!$('finishSketch').hidden&&target.textContent===$('finishSketch').textContent)continue;
    const label=['skApply','finishSketch'].includes(id)?target.textContent:labels[id]?tr(labels[id]):target.getAttribute('aria-label')||target.title||target.textContent;
    const alias=id==='rmSelected'?tr('복사 대상'):labels[id]?'':target.textContent;
    entry(label,()=>target.click(),target.disabled||id==='finishSketch'&&target.hidden,alias)
   }
   entry(tr('레시피'),()=>{
    projects.find(b=>b.dataset.page==='production').click();
    document.querySelector('[data-plan="recipes"]').click()
   });
   entry(tr(locked?'잠금 해제':'잠금'),()=>Sketch.remix.toggleLock(),!selected,tr('레이어'));
   if(!results.children.length)results.append(tag('small',tr('검색 결과 없음')));
   focusRow(0)
  }
  query.oninput=render;
  dialog.addEventListener('keydown',e=>{
   if(!e.isComposing&&(e.key==='Escape'||e.code==='Escape')){
    e.preventDefault();e.stopImmediatePropagation();dialog.close()
   }
  },true);
  query.onkeydown=e=>{
   if(e.isComposing)return;
   if(e.code==='Enter'){e.preventDefault();results.querySelectorAll('button:not(:disabled)')[cursor]?.click()}
   if(['ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();focusRow(cursor+(e.code==='ArrowUp'?-1:1))}
  };
  document.addEventListener('keydown',e=>{
   if(!P||e.defaultPrevented||e.isComposing||!(e.metaKey||e.ctrlKey)||e.shiftKey||e.altKey||e.code!=='KeyK'||document.querySelector('dialog[open]:not(.deskDock)')||
    e.target.closest('textarea,input,select,[contenteditable]'))return;
   const key=Prefs.key(e,Sketch.active()?'draw':'edit');
   if(key.code!=='KeyK'||!(key.metaKey||key.ctrlKey))return;
   e.preventDefault();launch.click()
  },true)
 }
 function mount(){
  const top=document.querySelector('header');
  $('fileOptions').append(top.querySelector('[data-language]'),top.querySelector('.quit'),$('help'));
  toggle.onclick=()=>menu(project.hidden);
  project.onclick=e=>{if(e.target.closest('button'))menu(false)};
  document.addEventListener('pointerdown',e=>{
   if(!project.hidden&&!project.contains(e.target)&&!toggle.contains(e.target))menu(false)
  },true);
  document.addEventListener('keydown',e=>{
   if(!project.hidden&&e.code==='Escape'&&!document.querySelector('dialog[open]:not(.deskDock)')){menu(false);toggle.focus();e.preventDefault();e.stopImmediatePropagation()}
  },true);
  const badge=tag('span','','mono');badge.id='scopeSummary';badge.hidden=true;
  top.append(badge,$('rmSelected').parentElement);
  $('historyTools').after($('rmDelivery'));
  const small=matchMedia('(max-width:1050px)');
  const adapt=()=>{document.body.classList.toggle('noNavigator',small.matches);side.setAttribute('aria-pressed',String(!small.matches))};
  const compact=()=>{if(small.matches&&!document.body.classList.contains('noNavigator'))side.click()};
  $('navigator').addEventListener('click',e=>{
   if(e.target.closest('.rmRow button.grow,#library button,#outline button'))compact()
  });
  document.addEventListener('pointerdown',e=>{
   if(!e.target.closest('#navigator,#showLayers'))compact()
  },true);
  $('backEdit').onclick=()=>runCommand(true);$('nextEdit').onclick=()=>runCommand(false);
  // Keep layer nodes, pins, and timeline tracks backed by the same live state.
  const items=$('rmItems'),layers=$('layers');
  const scope=tag('div');scope.id='checkScope';
  const count=tag('small');count.id='requestChecks';
  $('rmList').before(scope);scope.append(count,$('rmLocalAll'),$('rmAll'));
  const reason=tag('small');reason.id='basisCount';reason.hidden=true;
  reason.setAttribute('role','status');scope.after(reason);
  $('skInspector').prepend($('rmMissing'),$('rmWarnings'));
  items.prepend($('rmGate'));
  const cast=tag('details');cast.id='castTree';const content=tag('div');content.id='castList';
  cast.append(tag('summary',tr('배역표')),content);cast.ontoggle=()=>{if(cast.open)castRows()};
  $('pages').addEventListener('close',()=>{if(cast.open)castRows()});
  layers.prepend(items);layers.append(cast);
  const notice=button('',()=>{inspectTab('partial');$('skInstruction').focus()},'');
  notice.hidden=true;notice.id='layerNotice';$('contextBar').after(notice);
  $('outlineToggle').onclick=()=>{
   $('outline').hidden=!$('outline').hidden;
   $('outlineToggle').setAttribute('aria-expanded',String(!$('outline').hidden));outline()
  };
  const note=tag('small');note.id='requestNote';note.hidden=true;note.setAttribute('role','status');$('rmDock').append(note);
  const done=button(tr('편집 완료'),()=>Sketch.textDraft()?Review.fromText(Sketch.textDraft()):Sketch.settle().catch(error));
  done.id='finishSketch';done.hidden=true;$('skManage').before(done);
  $('skClose').textContent=tr('변경 버리기');$('skClose').title=tr('변경 버리기');
  $('skManage').setAttribute('aria-label',tr('스케치 관리'));
  $('rmAll').title=tr('현재 영상만');
  // Local undo belongs to the numbered layer. Project undo stays in the header.
  for(const id of ['rmUndoItem','rmRedoItem'])$(id).setAttribute('aria-label',$(id).title);
  const oldBar=$('storyOpen').parentElement;
  $('layerBar').prepend($('storyOpen'));oldBar.remove();
  $('storyOpen').setAttribute('aria-label',tr('스토리보드'));
  $('outlineToggle').setAttribute('aria-label',tr('전체 보기'));
  $('rmGate').before($('rmItems').querySelector('.row'));
  $('rmDrawNote').textContent=tr('영상에서 대상을 표시하거나 글로 요청하세요.');
  const text=button(tr('글로 요청'),()=>Review.fromText($('skInstruction').value));
  text.id='layerText';text.hidden=true;$('rmFields').after(text);
  $('storyOpen').title=tr('스토리보드');
  const extra=new Option(tr('기타 속성'),'more');extra.disabled=true;choice.add(extra);
  for(const b of tabs){
   const title=b.getAttribute('aria-label')||b.textContent;
   choice.add(new Option(title,b.dataset.tab));
   if(['partial','edit','key'].includes(b.dataset.tab)){
    choice.options[choice.options.length-1].hidden=true;
    const shortcut=button(title,()=>b.click());
    shortcut.dataset.view=b.dataset.tab;choice.before(shortcut)
   }
  }
  $('toLayer').title=tr('부분수정');
  // Dock the palette outside the video, even on the smallest native window.
  $('rmProps').after($('rmExtra'));
  $('rmScope').title=tr('적용 범위');
  $('rmFloatButton').textContent='⤢';
  $('rmMore').title=tr('복사 옵션');$('rmMore').textContent='▾';icon($('rmMore'),'copy');
  $('rmTool').title=tr('도구')+' · '+tr('고급 도구');
  $('skTools').addEventListener('click',e=>{if(e.target.closest('button'))inspectTab('partial')});
  choice.onchange=()=>tabs.find(b=>b.dataset.tab===choice.value)?.click();
  $('toLayer').onclick=()=>tabs[0].click();
  const side=button('☷',()=>{
   const collapsed=document.body.classList.toggle('noNavigator');
   side.setAttribute('aria-pressed',String(!collapsed));windowDraw()
  });
  side.id='showLayers';side.title=tr('레이어');side.setAttribute('aria-label',side.title);
  side.setAttribute('aria-pressed','true');toggle.after(side);adapt();small.addEventListener('change',adapt);
  $('skApply').addEventListener('click',()=>{$('rmManage').hidden=true});
  $('skManage').title=tr('스케치 관리');
  $('projectMenu').setAttribute('aria-label',tr('프로젝트'));
  $('rmProps').before($('rmWarnings'));

  $('rmManage').prepend($('skApply'),$('skCopy'),$('skClose'));
  $('skCopy').append(document.createTextNode(tr('다음 프레임에 복제')));
  $('skClose').addEventListener('click',()=>{$('rmManage').hidden=true});
  $('skCopy').addEventListener('click',()=>{$('rmManage').hidden=true});
  // Reuse the original commands. SVG artwork stays independent of key remapping.
  const strokes={
   move:'M5 3l14 11h-7l-4 6z',pen:'M4 20l1-5L17 3l4 4L9 19z M14 6l4 4',
   erase:'M4 15L15 4l6 6-10 10H9z M8 11l6 6 M11 20h10',
   hand:'M7 13V5a1.5 1.5 0 013 0v6-8a1.5 1.5 0 013 0v8-7a1.5 1.5 0 013 0v8-5a1.5 1.5 0 013 0v7q0 7-7 7H9l-6-8q0-3 3-1z',
   pointer:'M12 3a9 9 0 100 18 9 9 0 100-18 M12 8a4 4 0 100 8 4 4 0 100-8',
   motion:'M4 19L19 4M8 4h11v11',mask:'M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M8 12l4-4M8 16l8-8M12 16l4-4'
  };
  for(const b of all('#rmGestures button,#rmDrawing button')){
   const key=b.dataset.tool||b.id.slice(3),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
   const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',strokes[key]);
   svg.append(path);b.querySelector('b').replaceWith(svg)
  }
  const symbols={
   lasso:'M9 16c-8-1-8-11 2-12s14 8 6 11l-4 1m-4-3c-5 3-1 7 2 4 2-2-2-3-2 0q0 4 6 4',
   polygon:'M12 3l9 7-4 10H7L3 10z',arrow:'M4 20L20 4M8 4h12v12',line:'M4 20L20 4',
   box:'M4 4h16v16H4z',ellipse:'M3 12a9 8 0 1 0 18 0 9 8 0 1 0-18 0',
   text:'M4 7V4h16v3M12 4v16m-4 0h8',stamp:'M3 4h18v16H3zM4 18l6-7 4 4 3-3 4 5M17 8a1 1 0 1 0-2 0 1 1 0 1 0 2 0',
   fill:'M4 13L14 3l7 7-10 10zM5 13h13M4 3l8 8M20 16q-4 5 0 5t0-5',
   brush:'M3 18q2-7 6-5L18 3q5-2 3 3L11 16q0 6-9 5zM9 13l3 3',
   path:'M3 18C6-9 14 32 21 5M14 8l7-3 1 7',
   rig:'M15 5a3 3 0 1 0-6 0 3 3 0 1 0 6 0M12 8v6L6 21m6-7 6 7M4 8l8 3 8-3',
   start:'M3 5h18v14H3zM9 12h6m-3-3v6',end:'M3 5h18v14H3zM9 12h6'
  };
  for(const b of all('#skTools button[data-tool]')){
   const path=symbols[b.dataset.tool];if(!path)continue;
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
   const line=document.createElementNS(svg.namespaceURI,'path');line.setAttribute('d',path);
   svg.append(line);b.querySelector('b')?.replaceChildren(svg)
  }
  $('textRequest').onclick=()=>Review.fromText($('rmFirstText').value);
  $('rmRail').addEventListener('click',e=>{
   if(e.target.closest('#rmDrawing button,#rmGestures button'))inspectTab('partial')
  });
  // Explicitly expose the old operations without duplicating any listeners.
  $('skInstruction').addEventListener('focus',()=>{if(tab!=='partial')inspectTab('partial')});
  $('rmList').addEventListener('keydown',e=>{
   const row=e.target.closest('.rmRow.on button.grow');
   if(!row||e.isComposing||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
   if(e.code==='Delete'||e.code==='Backspace'){
    e.preventDefault();row.closest('.rmRow').querySelector('.rmTrash').click()
   }
  });

  quickActions();context('partial');history()
 }
 return {mount,notices,context,history,outline,selection}
})();
