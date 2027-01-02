// Run in an isolated WebView with a disposable project. No external services.
async function testPartialEditor(sketch){
 const assert=(test,label)=>{if(!test)throw Error(label)};
 const state=()=>Sketch.agentState(), many=s=>Array.from(document.querySelectorAll(s));
 const press=(code,mods={},target=document.body)=>target.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,cancelable:true,code,...mods}));
 const rect=id=>$(id).getBoundingClientRect();
 const wait=async fn=>{for(let i=0;i<150;i++){if(fn())return;await new Promise(r=>setTimeout(r,40))}throw Error('timeout '+fn)};
 // Use the production buttons, with isolated storage and no CLI execution.
 await wait(()=>rect('deskOpen').width>0);await wait(()=>rect('askHere').width>0);
 $('deskOpen').click();await wait(()=>$('aiDesk').open&&$('deskSetup').querySelector('select'));
 assert($('aiDesk').clientWidth>240&&!$('aiDesk').matches(':modal'),'nonmodal desk');
 assert(many('#deskChat button[aria-pressed=true]').filter(b=>b.clientWidth).length===1,'visible active scope');
 assert($('deskChat').scrollWidth<=$('deskChat').clientWidth+1&&rect('deskAttachment').height<38,'compact attachment');
 assert(rect('aiDesk').bottom<=document.querySelector('main').getBoundingClientRect().bottom+2,'desk covers timeline');
 $('deskEntry').value='검토 초안';$('deskEntry').dispatchEvent(new Event('input'));
 $('deskClose').click();await new Promise(r=>setTimeout(r,40));
 $('deskOpen').click();await wait(()=>$('deskEntry')===document.activeElement);
 assert($('deskEntry').value==='검토 초안','draft reopen');
 $('deskClose').click();await new Promise(r=>setTimeout(r,40));
 $('askHere').click();await wait(()=>$('deskEntry')===document.activeElement);
 assert(!$('deskEntry').value,'frame and editor drafts are independent');
 $('deskClose').click();await new Promise(r=>setTimeout(r,40));
 $('deskOpen').click();await wait(()=>$('deskEntry')===document.activeElement);
 assert($('deskEntry').value==='검토 초안','editor draft restored after frame switch');
 $('deskEntry').value='';$('deskEntry').dispatchEvent(new Event('input'));
 $('deskAll').click();await wait(()=>$('deskScope').textContent.includes('0–'+(N-1)));
 await new Promise(r=>setTimeout(r,15));
 $('deskPoint').click();await wait(()=>$('deskScope').textContent.includes(head+'–'+head+' f'));
 await new Promise(r=>setTimeout(r,15));
 $('deskSettings').click();await wait(()=>!$('deskSetup').hidden);
 const setup=$('deskSetup'),buttons=()=>many('#deskSetup button');
 buttons().find(b=>b.textContent.includes('추출')).click();await wait(()=>buttons().length>=9);
 assert($('deskEvidence').children.length===8,'eight evidence types');
 const shotData=D.shots;
 D.shots=Array.from({length:7},(_,i)=>({a:head+i,b:head+i+1,id:14+i,seen:'full phrase '+i,detail:{camera:'static',action:'wave'}}));
 const proof=DeskContext.evidence({a:head,b:head+7});
 assert(proof.find(x=>x.key==='camera').value==='static'&&proof.find(x=>x.key==='motion').value==='wave','camera motion split');
 assert(proof[1].source.includes('20')&&proof[1].value.includes('full phrase 6'),'full evidence');
 const proofArea={a:head,b:head+7,frame:head};
 assert(DeskContext.summary(proofArea,[],true).includes('full phrase 0'),'original facts');
 assert(!DeskContext.summary(proofArea,[],false,{name:'after'}).includes('full phrase 0'),'candidate separated');
 const currentClip=at('video',head);
 if(currentClip){
  const previousClip=currentClip.clip;
  try{
   currentClip.clip='test-edited';
   assert(!DeskContext.summary(proofArea,[]).includes('full phrase 0'),'edited footage separated');
  }finally{if(previousClip===undefined)delete currentClip.clip;else currentClip.clip=previousClip}
 }
 D.shots=shotData;
 await $('deskSettings').onclick();await $('deskRange').onclick();await $('deskSettings').onclick();
 assert(!$('deskEvidence').children.length,'old evidence cleared');
 setup.querySelector('[data-aspect=hook]').value='preserve';
 setup.querySelector('input').value='QA template';
 await buttons().find(b=>b.textContent==='저장').onclick();
 await wait(()=>setup.querySelector('option[value="QA template"]'));
 await $('deskApply').onclick();
 const checkDesk=await api('desk',{op:'list'});
 assert(checkDesk.style.hook==='preserve'&&checkDesk.templates['QA template'],'rules round trip');
 $('aiDesk').close();await new Promise(r=>setTimeout(r,40));
 $('askHere').click();await wait(()=>$('deskEntry')===document.activeElement);
 assert($('deskFrame').checked&&$('deskScope').textContent.includes(head+'–'+head+' f'),'ask here');
 if(window.mockDesk===true){
  $('deskEntry').value='QA question';$('deskRun').click();await wait(()=>$('question'));
  assert($('question').textContent.includes('PNG')&&$('question').textContent.includes('QA question'),'preview');
  const proofImg=$('deskProof').querySelector('img');await proofImg.decode();
  assert(proofImg.naturalWidth===1280&&proofImg.src.startsWith('data:image/png;base64,'),'rendered PNG');
  $('question').querySelector('button').click();await wait(()=>!$('question')&&!$('deskRun').disabled);
  assert(!(await api('desk',{op:'list'})).jobs.length&&$('deskEntry').value==='QA question','cancel preserves question');
  press('Enter',{metaKey:true},$('deskEntry'));await wait(()=>$('question'));
  $('question').querySelector('.primary').click();
  await wait(()=>$('deskLog').textContent.includes('QA reply')&&$('deskTotal').textContent.includes('5 토큰'));
  const qa=(await api('desk',{op:'list'})).jobs[0];
  assert(qa.attachment.sha256?.length===64,'confirmed snapshot');
  const searchDesk=value=>{$('deskSearch').value=value;$('deskSearch').dispatchEvent(new Event('input'))};
  searchDesk('no-such-entry');
  assert(!many('#deskLog article').length&&$('deskLog').textContent.includes('검색 결과'),'empty history message');
  searchDesk(qa.id.slice(0,8));
  assert(many('#deskLog article').length===1,'history search by request id');
  searchDesk('QA question');
  await $('deskLog').querySelector('button').onclick();
  assert(!$('deskSearch').value&&$('deskRun').disabled,'all history resets search and blocks sending');
  await many('#deskLog article button').find(b=>b.textContent.includes('이어서 질문')).onclick();
  assert($('deskScope').textContent.includes(head+'–'+head+' f'),'thread bounds restored');
  await $('deskReturn').onclick();
  assert(!$('deskSearch').value&&$('deskFrame').checked,'return to frame');
  assert(qa.attachment?.n===head&&qa.state==='done','attachment '+JSON.stringify(qa));
 }
 $('aiDesk').close();await new Promise(r=>setTimeout(r,40));
 press('Enter',{altKey:true,isComposing:true});assert(!$('aiDesk').open,'IME');
 press('Enter',{altKey:true});await wait(()=>$('aiDesk').open&&$('deskEntry')===document.activeElement);
 $('aiDesk').close();
 await new Promise(r=>setTimeout(r,40));
 await Desk.open({thread:'fixed',area:{a:1,b:8},requestVersion:'earlier',text:'old text'});
 assert(!$('deskMismatch').hidden&&rect('deskMismatch').height>15&&$('deskMismatch').textContent.includes('earlier')&&$('deskRun').disabled&&$('deskCopy').disabled,'old request locked');
 await $('deskLog').querySelector('button').onclick();
 assert(!$('deskRange').clientWidth&&$('deskScope').textContent.includes('1–7 f'),'fixed thread scope');
 if(window.mockDesk){
  const other=many('#deskLog article button').find(b=>b.textContent.includes('이어서 질문'));
  assert(other?.disabled,'cross-thread reply blocked');
 }
 $('deskClose').click();
 const ready=()=>wait(()=>state()?.ready);
 const card=i=>many('#rmList .rmRow button.grow')[i];
 const check=()=>many('#rmList input:checked').length;
 const context=i=>card(i).dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:500,clientY:300}));
 // Exercise the real click handlers. A callback returning successfully
 // is insufficient if the destination is hidden behind a confirmation.
 const browse=async label=>{
  const snap=()=>JSON.stringify([state(),P,version,$('skHistory').selectedIndex,$('skUndo').disabled,$('skRedo').disabled]);
  const initial=snap();
  const pages=many('nav [data-page]'),tabs=many('#inspectTabs [data-tab]:not([data-tab=partial])');
  assert(pages.length===4&&tabs.length===5,'navigation coverage');
  for(const b of pages){
   $('projectMenu').click();
   assert(b.clientWidth&&$('projectMenu').getAttribute('aria-expanded')==='true','open project menu');
   b.click();await Promise.resolve();
   assert(!$('question')&&$('pages').open&&$(b.dataset.page).clientWidth,label+' '+b.dataset.page);
   $('closePages').click()
  }
  for(const b of tabs){
   assert($('contextChoice').clientWidth,'property selector visible');
   $('contextChoice').value=b.dataset.tab;
   $('contextChoice').dispatchEvent(new Event('change'));await Promise.resolve();
   assert(!$('question')&&$(b.dataset.tab).clientWidth&&b.classList.contains('on'),label+' '+b.dataset.tab);
   $('toLayer').click()
  }
  assert(initial===snap(),label+' changed sketch or document')
 };
 const beforeOpen=JSON.stringify(P);
 assert($('navigator').contains($('rmList'))&&$('scopeSummary').hidden,'layer tree and empty scope');
 press('KeyK',{metaKey:true});assert($('quickActions').open,'open quick actions');
 const query=$('quickActions').querySelector('input');
 query.value=tr('배역표');query.dispatchEvent(new Event('input'));
 assert($('quickActions').querySelectorAll('button').length===2,'find cast table');
 for(const name of ['레이어','잠금','삭제','실행 취소','레시피','에이전트 요청','적용']){
  query.value=tr(name);query.dispatchEvent(new Event('input'));
  assert(many('#quickActions button').slice(1).some(b=>b.textContent.includes(query.value)),'missing action '+name)
 }
 press('Escape',{},query);assert(!$('quickActions').open,'Escape with search text');
 $('textRequest').click();assert($('reviewDesk').open&&$('rvText').value==='', 'text only');
 await $('rvClose').onclick();
 $('rmAdvanced').click();$('rmAdvanced').click();
 assert(!Sketch.active()&&JSON.stringify(P)===beforeOpen&&!rect('rmNew').width,'idle controls opened an edit');
 $('rm-motion').click();await ready();await browse('empty motion');
 assert(!Sketch.hasDraft()&&!rect('rmProps').width&&$('rmUndoItem').disabled&&$('rmRedoItem').disabled,'blank tool has no item history');
 $('rmFloatButton').click();press('Escape',{},$('skInstruction'));
 assert(!Sketch.hasDraft()&&!$('status').classList.contains('dirty'),'Esc marked clean sketch dirty');
 const note=$('skInstruction');
 note.value='draft only';note.dispatchEvent(new Event('input',{bubbles:true}));
 await browse('text only');
 assert($('rmSelected').hidden&&$('rmExcluded').hidden,'plain text has no mask warning or duplicate request');
 const pinnedY=rect('skInstruction').top;
 $('inspect').scrollTop=999;
 assert(rect('skInstruction').top===pinnedY&&rect('skInstruction').width>100,'pinned instruction');
 $('inspect').scrollTop=0;
 assert(!$('finishSketch').disabled&&$('finishSketch').textContent===tr('글로 요청'),'text exit should open review');
 $('finishSketch').click();await wait(()=>$('reviewDesk').open);
 assert($('rvText').value==='draft only'&&!many('.rvChecks input:checked').length,'text preserved without mask');
 $('rvClose').click();await wait(()=>!$('reviewDesk').open||many('dialog[open]').length>1);
 if($('reviewDesk').open){const d=many('dialog[open]').find(d=>d.id!=='reviewDesk');d.querySelector('button.primary').click();await wait(()=>!$('reviewDesk').open)}

 assert(Sketch.hasDraft()&&$('skApply').disabled&&note.value==='draft only','text-only draft');
 note.value='';note.dispatchEvent(new Event('input',{bubbles:true}));note.dispatchEvent(new Event('change'));
 await browse('cleared text');
 assert(!Sketch.hasDraft(),'cleared note blocks navigation');
 await $('skClose').onclick();
 const opening=Sketch.open(sketch.id);
 if($('rmCompare').open){
  assert(!Sketch.active()&&!$('rmChoices').hidden,'basis before editing');
  $('rmOld').click()
 }
 await opening;await ready();
 assert(state().layers.length===2&&many('.rmTrash').length===2,'blank and trash');
 // Playback and edit anchors have separate lifetimes, even if decoding is pending.
 const anchor=state().frame,oldNote=note.value,peekAt=anchor===0?1:anchor-1;
 note.focus();Sketch.remix.peek(peekAt);
 assert(rect('rmPeek').width>0&&$('rmPeekInfo').textContent.includes(time(anchor))&&
  $('rmPeekInfo').textContent.includes(time(peekAt)),'both preview and anchor labels');
 assert(note.disabled&&$('rmWrite').disabled&&$('rmFloatButton').disabled&&$('rmSelected').disabled,'read-only preview');
 note.value='wrong scene';note.dispatchEvent(new Event('input',{bubbles:true}));
 $('rmFloatButton').click();$('rmSelected').click();
 assert(note.value===oldNote&&$('rmBubble').hidden&&!$('rmPreview').open,'preview cannot edit or send');
 await wait(()=>head===peekAt);
 assert(state().frame===anchor,'seek changed the edit anchor');
 $('rmBack').click();
 assert(head===anchor&&$('rmPeek').hidden&&!note.disabled&&!$('rmWrite').disabled,'back to exact frame');
 Sketch.remix.peek(peekAt);press('Escape');
 assert(head===anchor&&$('rmPeek').hidden&&!$('rmFloatButton').disabled,'escape cancels pending seek');
 assert(many('#rmPins button').length===2,'missing pins');
 const [one,two]=many('#rmPins button').map(b=>b.getBoundingClientRect());
 assert(Math.hypot(two.x-one.x,two.y-one.y)>=one.width,'pin collision');
 card(1).click();assert(check()===0,'opening a card never changes copy targets');
 assert($('requestNote').textContent.includes(tr('요청 제외'))&&card(1).getAttribute('aria-pressed')==='true','editing without including');
 many('#rmList input')[1].click();assert(check()===1&&state().layers[1].checked,'copy selection');
 assert($('requestNote').textContent.includes(tr('복사 대상')),'current inclusion');
 await Desk.open();
 const activeScope=id=>$(id).getAttribute('aria-pressed')==='true'&&$(id).clientWidth>0;
 assert(activeScope('deskSelected')&&$('deskFrame').checked,'selected sketch auto attach');
 const toggleSecond=()=>many('#rmList input')[1].click();
 toggleSecond();await wait(()=>activeScope('deskRange')&&!$('deskFrame').checked);
 toggleSecond();await wait(()=>activeScope('deskSelected')&&$('deskFrame').checked);
 $('deskRole').value='analysis';$('deskRole').dispatchEvent(new Event('change'));
 assert(activeScope('deskRange')&&!$('deskFrame').checked,'analysis removes sketch attachment');
 $('deskRole').value='direction';$('deskRole').dispatchEvent(new Event('change'));
 assert(activeScope('deskSelected')&&$('deskFrame').checked,'direction restores selection');
 $('deskFrame').click();
 toggleSecond();await wait(()=>activeScope('deskRange'));
 toggleSecond();await wait(()=>activeScope('deskSelected'));
 assert(!$('deskFrame').checked,'explicit attachment opt-out survives reselect');
 $('deskFrame').click();
 toggleSecond();await wait(()=>activeScope('deskRange'));
 assert($('deskFrame').checked,'explicit image preference');
 toggleSecond();await wait(()=>activeScope('deskSelected'));
 $('deskClose').click();await new Promise(r=>setTimeout(r,40));
 many('#rmList input')[0].click();assert(check()===2,'multi');
 card(1).click();assert(check()===2,'retain both');
 // After explicitly adopting a nearby frame no extra click or typing should
 // be required to re-enable review. Put the test layer back on its old anchor.
 const nearby=anchor+1<sketch.b?anchor+1:anchor-1;
 for(const dest of [nearby,anchor]){
  Sketch.remix.peek(dest);
  await wait(()=>head===dest&&!$('rmReturn').hidden&&!$('rmReturn').disabled);
  $('rmReturn').click();await ready();
  assert(head===dest&&state().frame===dest&&!$('rmSelected').disabled&&check()===2,'adopt and resume review')
 }
 assert(many('.rmGrip').length===2,'focus range handles');
 const grip=async(side,dest)=>{
  const axis=timeAxis(),clientX=axis.left+axis.width*dest/N;
  const capture=board.setPointerCapture;board.setPointerCapture=()=>{};
  const handle=document.querySelector('.rmGrip.'+side);
  handle.dispatchEvent(new PointerEvent('pointerdown',{button:0,pointerId:3,bubbles:true,clientX}));
  for(const type of ['pointermove','pointerup'])board.dispatchEvent(new PointerEvent(type,{bubbles:true,altKey:true,clientX,pointerId:3}));
  board.setPointerCapture=capture;
  const [a,b]=state().layers[1].range;
  assert(frame(side==='left'?a:b)===dest,'range drag '+side+' '+a+' '+b);
 };
 await grip('left',sketch.a+2);await grip('right',sketch.b-2);
 $('skUndo').click();await ready();$('skUndo').click();await ready();
 if(D.shots.length===33)assert($('rmMissing').querySelectorAll('img').length===6,'missing 6');
 $('rmLayout').click();
 const cardRow=card(1).closest('.rmRow');
 cardRow.dispatchEvent(new PointerEvent('pointerenter'));
 assert(many('.rmLane.rmHot').length===1&&$('rmHoverRange'),'linked hover');
 cardRow.dispatchEvent(new PointerEvent('pointerleave'));
 many('.rmLane')[0].dispatchEvent(new PointerEvent('pointerenter'));
 assert(card(0).closest('.rmRow').classList.contains('rmHot'),'linked card');
 many('.rmLane')[0].dispatchEvent(new PointerEvent('pointerleave'));$('rmLayout').click();
 many('#rmList .layerMenu')[1].click();$('rmContext').lastElementChild.click();assert($('rmCompare').open&&$('rmPair').children.length===2&&$('rmChoices').hidden,'two frames');
 $('rmCompareClose').click();
 $('rmMask').click();assert($('rmMask').getAttribute('aria-pressed')==='true','mask');$('rmMask').click();
 const pos=rect('rmList').top,stageBefore=rect('stage');
 if(!$('rmExtra').hidden)$('rmAdvanced').click();
 $('rmAdvanced').click();
 assert(rect('rmList').top===pos&&rect('rmExtra').left>=rect('stage').right&&rect('rmExtra').width>100&&
    rect('stage').width===stageBefore.width&&rect('stage').left===stageBefore.left&&rect('rmRail').top>=rect('stage').bottom-1,'docked palette');
 assert($('inspect').contains($('rmExtra'))&&$('rmExtra').scrollHeight<=$('rmExtra').clientHeight+1,'single inspector scroll');
 assert($('rmUndoItem').closest('#rmProps')&&$('rmAll').parentElement===$('rmLocalAll').parentElement,'shared control groups');
 if(!$('rmPinTools').checked)$('rmPinTools').click();
 $('rmExtraClose').click();assert($('rmExtra').hidden&&D.workspace.advanced,'closing changed pin');
 $('rmAdvanced').click();assert($('rmPinTools').checked,'pin not retained');
 assert(rect('rmToolLabel').width>0,'palette current tool');
 $('rmTool').focus();
 assert(rect('rmTool').width>40&&!rect('rmToolLabel').width,'picker available on focus');
 $('rmTool').blur();
 assert(rect('rmToolLabel').width>0,'palette label restored');
 assert(many('#skTools button svg').length===14&&$('rmMore').querySelector('svg'),'distinct tool and copy icons');
 assert(rect('rmFields').top<rect('rmExtra').top&&rect('rmScopeBar').top<rect('rmExtra').top,'target and scope before advanced tools');
 assert($('rmEditTitle').placeholder===tr('레이어 이름'),'name field does not echo instruction');
 $('tool-arrow').dispatchEvent(new PointerEvent('pointerover',{bubbles:true}));
 assert($('rmExtra').querySelector('b.grow').textContent===$('tool-arrow').title,'tool caption');
 $('rmPinTools').click();
 press('KeyE');assert(state().brush==='erase','advanced eraser');
 $('rmAdvanced').click();press('KeyB');assert(state().brush==='pen','pen');
 press('KeyE');assert(state().brush==='erase','eraser');
 $('tool-box').click();const kind=$('skKind');kind.value='remove';kind.dispatchEvent(new Event('change'));
 assert(state().brush==='box'&&state().layers[1].kind==='remove','independent tool');
 kind.value='replace';kind.dispatchEvent(new Event('change'));
 $('rmWrite').click();assert($('rmBubble').hidden&&document.activeElement===$('skInstruction'),'docked');
 press('Backspace',{},$('skInstruction'));assert(state().layers.length===2,'typing');
 const input=(el,value)=>{el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change'))};
 many('#rmList input')[1].click();
 input($('skInstruction'),'두 번째');
 assert(check()===1&&!state().layers[1].checked,'edit rechecked excluded layer');
 await browse('edited layer');
 many('#rmList input')[1].click();
 assert(!$('status').textContent.includes(tr('요청 제외'))&&$('rmExcluded').hidden,'stale exclusion');
 card(0).click();input($('skInstruction'),'첫 번째');
 card(1).click();$('rmUndoItem').click();assert(state().layers[1].text==='기존 교체 지시'&&state().layers[0].text==='첫 번째','isolated undo');
 $('rmRedoItem').click();assert(state().layers[1].text==='두 번째','isolated redo');
 input($('rmEditTitle'),'직접 입력');assert(card(1).title.includes('직접 입력')&&card(1).title.includes('두 번째')&&card(1).textContent.includes('직접 입력'),'direct rename');
 input($('rmEditTitle'),'');
 input($('skName'),'과자');input($('skReplacement'),'샴푸 거품');
 assert(card(1).textContent.includes('과자 → 샴푸 거품'),'auto title');
 context(1);assert(!$('rmContext').hidden&&$('rmContext').children.length===6,'menu');
 $('rmContext').children[0].click();$('rmTitleInput').value='거품';$('rmNaming').querySelector('form').requestSubmit();
 assert(card(1).textContent.includes('거품')&&$('skName').value==='과자','title');
 context(1);$('rmContext').children[2].click();press('Delete');
 assert(state().layers.length===2&&many('.rmTrash')[1].disabled,'lock');
 context(1);$('rmContext').children[2].click();
 context(1);$('rmContext').children[3].click();assert(!state().layers[1].visible,'hide');
 context(1);$('rmContext').children[3].click();assert(state().layers[1].visible,'show');
 context(1);$('rmContext').children[1].click();assert(state().layers.length===3,'duplicate');
 many('.rmTrash')[2].click();assert(state().layers.length===2&&!$('rmUndoNotice').hidden,'delete');
 $('rmRestore').click();await ready();assert(state().layers.length===3,'restore');
 card(2).click();press('Backspace');assert(state().layers.length===3,'backspace ignored');
 many('.rmTrash')[2].click();
 card(1).click();press('Delete');assert(state().layers.length===2,'delete ignored');
 many('.rmTrash')[1].click();
 $('skUndo').click();await ready();assert(state().layers.length===2,'undo');
 card(1).click();press('KeyV');
 const canvas=$('skCanvas'),r=rect('skCanvas'),event=(x,y)=>({button:0,pointerId:1,preventDefault(){},clientX:r.left+r.width*x/canvas.width,clientY:r.top+r.height*y/canvas.height});
 canvas.setPointerCapture=()=>{};
 const old=state().layers[1].strokes;
 await canvas.onpointerdown(event(400,300));canvas.onpointermove(event(430,320));canvas.onpointerup(event(430,320));
 assert($('skHistory').textContent.includes('이동'),'move');
 press('Delete');assert(state().layers[1]?.strokes===old-1&&$('skHistory').textContent.includes('획 삭제'),'stroke deletion');
 press('Backspace');press('Delete');assert(state().layers.length===2&&state().layers[1].strokes===old-1,'second delete safe');
 $('skUndo').click();await ready();
 assert(state().layers[1]?.strokes===old,'restore stroke');
 $('rmDim').click();assert($('rmDim').getAttribute('aria-pressed')==='false','dim');
 $('skManage').click();assert(!$('rmManage').hidden&&$('rmManage').contains($('skRemove')),'manage');
 press('Escape');assert($('rmManage').hidden,'close');
 await $('skApply').onclick();
 assert(!Sketch.hasDraft()&&P.sketches.find(s=>s.id===sketch.id)?.titles?.b==='거품','save '+$('skHint').textContent);
 const edited=P.sketches.find(s=>s.id===sketch.id);
 assert(edited.layers.length===2&&edited.layers[1].commands[0].points[0][0]===230,'saved movement');
 const oldVersion=version;
 press('KeyS',{metaKey:true});await wait(()=>version&&version!==oldVersion&&!$('save').disabled);
 assert(!dirty&&Sketch.active(),'save shortcut');
 card(1).click();
 input($('rmScope'),'frame');
 for(const [i,box] of many('#rmList input').entries())if(box.checked!==(i===1))box.click();
 $('rmSelected').click();
 const interval=state().frame+' f';
 assert($('scopeSummary').textContent===interval&&state().layers[1].range.map(frame).join(',')===[state().frame,state().frame+1].join(','),'one-frame label and exact bounds');
 assert($('rmPreviewTitle').textContent.endsWith(interval),'preview scope '+$('rmPreviewTitle').textContent);
 assert(many('#rmPreviewRows .reviewLayer canvas').length===1&&many('#rmPreviewRows small')[0].textContent.startsWith('#2 · '),'numbered layer preview');
 assert(document.activeElement===$('rmPreviewClose'),'preview initial focus');
 const previewKey=key=>document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
 previewKey('Tab');assert(document.activeElement===$('rmPreviewRows'),'scrollable preview focus');
 previewKey('Escape');assert(!$('rmPreview').open,'preview escape');
 await new Promise(r=>setTimeout(r,40));
 note.focus();note.setSelectionRange(1,2);
 press('KeyC',{metaKey:true,shiftKey:true},note);
 assert($('rmPreview').open,'review from instruction');
 $('rmPreviewClose').click();
 await wait(()=>document.activeElement===note);
 assert(note.selectionStart===1&&note.selectionEnd===2,'review restores caret');
 const prevDraft=JSON.stringify(state()),prevDoc=JSON.stringify(P);
 await $('reviewOpen').onclick();
 assert(frame(+$('rvIn').value)===state().frame&&frame(+$('rvOut').value)===state().frame+1,'same request bounds');
 assert($('rvText').value.includes('두 번째')&&many('.rvChecks input:checked').length===1,'same request text and selection');
 await $('rvClose').onclick();
 assert(JSON.stringify(state())===prevDraft&&JSON.stringify(P)===prevDoc,'review is read only');
 $('rmFloatButton').click();
 assert(!$('rmBubble').hidden&&$('rmScope').value==='frame','reopen one-frame scope');
 const textBefore=$('skInstruction').value;
 input($('skInstruction'),'discard this temporary change');
 input($('rmScope'),'range');
 press('Escape',{},$('skInstruction'));
 assert($('rmBubble').hidden&&$('skInstruction').value===textBefore&&$('rmScope').value==='frame','cancel instruction and scope');
 $('skUndo').click();await ready();
 for(const [index,box] of many('#rmList input').entries())if(box.checked!==(index===0))box.click();
 const initial=state();
 await $('skCopy').onclick();await ready();
 assert(state().id!==initial.id&&state().frame>initial.frame&&check()===1&&state().layers[0].checked,'fork preserves exclusions');
 press('KeyZ',{metaKey:true});await ready();
 assert(state().id===initial.id&&state().frame===initial.frame&&check()===1,'undo frame duplication');
 $('skRedo').click();await ready();
 assert(state().id!==initial.id&&check()===1,'redo frame duplication');
 $('skUndo').click();await ready();
 const snapshot=state();
 $('rm-pointer').click();await wait(()=>state()?.layers.at(-1).meaning==='pointer');
 $('rm-mask').click();await wait(()=>state()?.layers.at(-1).meaning==='mask');
 $('rm-motion').click();await wait(()=>state()?.layers.at(-1).kind==='motion'&&state().brush==='arrow');
 assert(snapshot.layers.length===2&&state().layers.length===3,'gestures preserve previous layers');
 input($('skInstruction'),'live motion');
 await canvas.onpointerdown(event(300,180));canvas.onpointermove(event(460,255));canvas.onpointerup(event(460,255));
 press('KeyV');await canvas.onpointerdown(event(380,218));canvas.onpointerup(event(380,218));
 await canvas.onpointerdown(event(460,255));canvas.onpointermove(event(515,285));canvas.onpointerup(event(515,285));
 const points=Sketch.live().layers.at(-1).commands.at(-1).points;
 assert(points[0][0]===300&&points[1][0]===515,'drag only the selected endpoint');
 input($('contextChoice'),'edit');
 const action=document.querySelector('[data-f=action]'),original=action.value;
 input(action,'Test movement');press('KeyZ',{metaKey:true});
 assert(action.value===original&&state().layers.at(-1).text==='live motion','undo scene before sketch');
 press('KeyZ',{metaKey:true,shiftKey:true});assert(action.value==='Test movement','redo scene');
 $('toLayer').click();card(2).click();
 press('Delete',{},document.activeElement);
 assert(state().layers.length===2,'focused card deletion');
 $('backEdit').click();await ready();assert(state().layers.length===3,'global undo deletion');
 // Crossing a project-level change must keep the undone layer edit available for redo.
 const originalLayer=state().layers[2].text;
 const sketchId=state().id;
 assert(await Sketch.settle(),'finish before crossing history');
 await Sketch.open(sketchId);await ready();card(2).click();
 input($('skInstruction'),'restore after project undo');
 for(let round=0;round<2;round++){
  $('backEdit').click();await ready();
  assert(state().layers[2].text===originalLayer,'undo instruction');
  $('backEdit').click();await wait(()=>!state());
  assert(!$('nextEdit').disabled,'project redo available');
  $('nextEdit').click();await ready();
  assert(!$('nextEdit').disabled,'pending instruction survives project redo');
  $('nextEdit').click();await ready();
  assert(state().layers[2].text==='restore after project undo','redo instruction')
 }
 const boxes=many('#rmList input');
 if(!boxes[0].checked)boxes[0].click();
 if(boxes[2].checked)boxes[2].click();
 assert(!$('rmExcluded').hidden,'manual exclusion warning');
 await Sketch.settle();
 $('rmSelected').click();
 assert(many('#rmPreviewRows .rvWarning').some(n=>n.textContent.includes(tr('체크 해제'))),'warning survives finishing');
 $('rmPreviewClose').click();
 await Sketch.open(sketchId);await ready();
 assert(!$('rmExcluded').hidden&&!state().layers[2].checked,'warning survives re-opening');
 const checkExcluded=n=>{
  assert($('rmExcluded').hidden===(n===0),'exclusion visibility '+n);
  assert(n?$('status').textContent.endsWith(tr('요청 제외')+' '+n):!$('status').textContent.includes(tr('요청 제외')),'header count '+n);
  assert(check()===3-n&&$('rmSelected').textContent.endsWith(' · '+(3-n)),'selection count '+n)
 };
 // The earlier frame-copy test deliberately left the second layer excluded.
 checkExcluded(2);many('#rmList input')[2].click();checkExcluded(1);
 assert($('rmExcluded').title==='거품','keep the other manual exclusion');
 many('#rmList input')[1].click();checkExcluded(0);
 assert($('skApply').textContent===tr('적용 후 계속 편집')&&$('finishSketch').textContent===tr('편집 완료'),'apply vs finish');
 // Apply must release every control before another operation.
 const same=clone(P.sketches.find(x=>x.id===sketchId));same.id=uid();
 for(const l of same.layers)l.id=uid();
 delete same.titles;delete same.pins;
 P.sketches.push(same);
 const order=()=>P.sketches.filter(x=>x.at===same.at).map(x=>x.id).join();
 const initialOrder=order();
 input($('skInstruction'),'apply then finish');
 const beforeFailure=api;
 try{
  api=async(route,...args)=>{
   if(route.startsWith('attach?'))throw Error('QA attachment failure');
   return beforeFailure(route,...args)
  };
  const pending=$('skApply').onclick();
  assert($('skApply').disabled&&$('finishSketch').disabled&&$('save').disabled,'duplicate actions blocked');
  $('finishSketch').click();await pending;
  assert(state().ready&&!$('finishSketch').disabled&&!$('skApply').disabled&&note.value==='apply then finish','failed apply retained draft');
 }finally{api=beforeFailure}
 await $('skApply').onclick();
 assert(state().ready&&!$('finishSketch').disabled&&!$('skLayout').inert,'finish enabled after apply');
 assert(order()===initialOrder,'same frame order after apply');
 $('finishSketch').click();await wait(()=>!Sketch.active());
 assert(order()===initialOrder,'same frame order after finish');
 P.sketches=P.sketches.filter(x=>x!==same);
 await Sketch.open(sketchId);await ready();
 const targetTool=document.querySelector('#skTools [data-tool=arrow]');
 if($('rmExtra').hidden)$('rmAdvanced').click();
 targetTool.focus();$('skTools').dispatchEvent(new Event('pointerleave'));
 assert($('rmExtra').querySelector('b.grow').textContent===targetTool.title,'keyboard label after pointer exit');
 assert($('rmToolHelp').textContent&&rect('rmToolHelp').height,'advanced gesture help');
 $('skPreserve').open=true;await wait(()=>$('skPreserve').open);await new Promise(r=>setTimeout(r,50));
 $('rmTrack').open=true;await wait(()=>!$('skPreserve').open);
 $('rmTrack').open=false;
 // A click on the freshly restored list must survive an in-flight draft write.
 const realApi=api;let unblock;
 const held=new Promise(resolve=>{unblock=resolve});
 try{
  api=async(route,...args)=>{if(route==='sketch-draft')await held;return realApi(route,...args)};
  input($('skInstruction'),'reopen during draft flush');
  $('finishSketch').click();await wait(()=>!Sketch.active()&&!!card(0));
  card(1).click();card(0).click();unblock();await ready();
  assert(state().id===sketchId,'reopened wrong sketch')
 }finally{unblock();api=realApi}
 // Retain a review across a failed save, then a failed request, without an extra save.
 input(note,'retry after failure');
 if(!check())$('rmAll').click();
 $('rmSelected').click();
 assert($('rmPreview').open,'retry preview');
 assert(many('#rmPreviewRows .reviewLayer canvas').every(c=>c.width>=360&&c.clientWidth>116),'legible preview size');
 let fault='save',writes=0;
 try{
  api=async(route,...args)=>{
   if(route==='canvas-request'){
    assert(['save','rmMore','rmInlineCopy','rmCopyAll','rmSelected','copyRequest'].every(k=>$(k).disabled),'request lock');
    assert($('status').textContent.includes(tr('요청 준비 중'))&&$('rmPrepare').textContent===tr('요청 준비 중'),'progress in both views');
    const before=Sketch.remix.selectionIds().join();
    const boxes=many('#rmList input[type=checkbox]');
    assert(boxes.length&&boxes.every(b=>b.disabled)&&$('rmAll').disabled,'selection locked during request');
    boxes.forEach(b=>b.click());$('rmAll').click();
    assert(Sketch.remix.selectionIds().join()===before,'no selection change while preparing');
    $('rmSelected').click();$('rmInlineCopy').click();$('save').click()
   }
   if(route===fault)throw Error('QA '+route);
   if(route==='save')writes++;
   return realApi(route,...args)
  };
  for(const stage of ['save','canvas-request']){
   fault=stage;await $('rmPrepare').onclick();
   assert($('rmPreview').open&&!$('rmProblem').hidden&&$('rmProblem').textContent.includes('QA '+stage)&&!$('rmPrepare').disabled,'retry '+stage+' '+$('rmProblem').textContent)
  }
  fault='';const requestApi=api;
  api=async(route,...args)=>{
   const result=await requestApi(route,...args);
   if(route==='canvas-request')result.data.changes[0].part='layer/wrong-item';
   return result
  };
  await $('rmPrepare').onclick();
  assert($('rmPreview').open&&!$('itemReview').open&&$('rmProblem').textContent===tr('검토 필요'),'reject wrong ID even with same count');
  api=requestApi;await $('rmPrepare').onclick();
  assert(writes===1&&$('itemReview').open&&!$('rmPreview').open,'single save on retry '+writes+' '+$('rmProblem').textContent);
  $('deskSend').click();await wait(()=>$('deskEntry')===document.activeElement);
  assert($('deskEntry').value.includes('request.json')&&!rect('deskAll').width,'fixed handoff review');
  $('deskClose').click();await wait(()=>!$('aiDesk').open);
  const clipboard=Object.getOwnPropertyDescriptor(navigator,'clipboard');
  let copiedText='';
  try{
   Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{
    assert($('itemMessage').textContent===tr('복사 중')&&$('itemConfirm').disabled&&$('save').disabled,'copy progress');
    assert(many('#rmList input:checked').every(b=>b.disabled),'selection locked during clipboard write');
    copiedText=text
   }}});
   await $('itemConfirm').onclick();
   assert(many('#rmList input:checked').some(b=>!b.disabled),'selection restored after copy');
   assert(copiedText.includes('request.json')&&!$('itemReview').open&&!$('save').dataset.transfer,'copy completed')
  }finally{if(clipboard)Object.defineProperty(navigator,'clipboard',clipboard);else delete navigator.clipboard}
 }finally{api=realApi}
 const report={done:true,shots:D.shots.length,canvas:r.width,inspector:rect('skInspector').width,trash:many('.rmTrash').map(n=>n.clientWidth),scroll:$('inspect').scrollWidth-$('inspect').clientWidth,info:[rect('skInstruction').bottom,rect('rmSelected').top],pins:[one.x,two.x]};
 $('finishSketch').click();await wait(()=>!Sketch.active());
 await Sketch.open('',head);await ready();
 input($('skKind'),'replace');
 input(note,'original instruction');
 assert($('rmMissing').hidden,'text-only replacement has no coverage warning');
 if(!check())$('rmAll').click();
 assert(check()>0&&$('rmSelected').hidden&&$('rmMore').hidden&&$('rmInlineCopy').disabled&&$('rmCopyAll').disabled,'text with checked siblings');
 assert(!$('requestNote').hidden&&$('rmWarnings').textContent.indexOf(tr('마스크 누락'))<0,'explain text only');
 $('rmSelected').click();$('rmInlineCopy').click();assert(!$('rmPreview').open,'no blocked preview');
 $('rmFloatButton').click();
 assert($('rmBubble').contains($('requestNote'))&&rect('requestNote').width>0&&$('requestNote').textContent.includes(tr('체크한 레이어는 자동으로 포함되지 않습니다. 검토 창에서 연결하세요.')),'floating text scope');
 $('rmOK').click();note.focus();
 press('KeyC',{metaKey:true,shiftKey:true},note);await wait(()=>$('reviewDesk').open);
 assert($('rvText').value==='original instruction'&&!many('.rvChecks input:checked').length,'no implied layer links');
 input($('rvText'),'revised instruction');
 const submit=many('#rvActions button').find(b=>b.textContent===tr('요청 저장'));
 let saves=0,lateDrafts=0,blocked=false;
 try{
  api=async(route,...args)=>{
   if(route==='sketch-draft'&&saves)lateDrafts++;
   if(route==='save'){
    saves++;
    const result=await realApi(route,...args);
    blocked=['save','rmSelected','rmInlineCopy','rmCopyAll','copyRequest'].every(id=>$(id).disabled);
    $('rmSelected').click();$('rmInlineCopy').click();$('save').click();
    await new Promise(resolve=>setTimeout(resolve,650));
    return result
   }
   return realApi(route,...args)
  };
  submit.click();await wait(()=>!$('reviewDesk').inert&&P.review.tasks.some(t=>t.text==='revised instruction'));
  assert(blocked&&saves===1&&!$('rmPreview').open,'block duplicate requests during save');
  assert(!Sketch.active()&&!note.value&&!lateDrafts,'no obsolete draft after rewrite');
 }finally{api=realApi}
 if(window.qaCandidate){
  const task=P.review.tasks.find(t=>t.text==='revised instruction');
  assert(task.b-task.a===36,'fixture length');
  await document.querySelector('[data-rv="compare"]').onclick();
  const addCandidate=async(i,blob,kind,suffix)=>{
   let callback;const original=attach;
   const key=(await api('attach?kind='+kind+'&suffix='+suffix,blob)).key;
   try{
    attach=(k,handle)=>{callback=()=>handle(key,'test.'+suffix)};
    await $('rvBody').querySelectorAll('button')[i].onclick();
   }finally{attach=original}
   await callback();
   assert(P.review.tasks.flatMap(t=>t.candidates).some(c=>c.key===key),'candidate registered');
   await wait(()=>$('rvActions').querySelector('.primary')&&!$('rvActions').querySelector('.primary').disabled)
  };
  await addCandidate(1,await (await fetch('sketch-frame?key=source&n=0')).blob(),'ref','png');
  $('reviewAB').click();assert(document.querySelector('.rvScreens').dataset.show==='before','compare A');
  press('Backslash',{},$('reviewAB'));assert(document.querySelector('.rvScreens').dataset.show==='after','compare B');
  document.querySelector('.deskCompare button:nth-child(2)').click();
  $('deskReview').click();await wait(()=>$('deskEntry')===document.activeElement);
  assert($('deskScope').textContent.includes('24–24 f')&&$('deskEntry').value.includes('revised instruction'),'key scope');
  $('deskClose').click();
  await addCandidate(0,new Blob([Uint8Array.from(atob(window.qaCandidate),c=>c.charCodeAt(0))],{type:'video/mp4'}),'clip','mp4');
  const start=document.querySelector('.fnBox input[type=number]');
  input(start,'');assert($('nextSample').disabled&&$('deskReview').disabled,'invalid trim');
  input(start,task.a+1);
  for(const frame of [13,14,30,46,47,13]){
   $('nextSample').click();
   await wait(()=>!$('rvActions').querySelector('.primary').disabled);
   assert(+$('rvScrub').value===frame,'trimmed checkpoint '+frame)
  }
  $('deskReview').click();await wait(()=>$('deskEntry')===document.activeElement);
  assert($('deskScope').textContent.includes('13–47 f · 0.542–2.000 s'),'trimmed scope');
  $('deskClose').click();
  assert($('fnMask').hidden,'trim requires mask');
  await $('rvActions').querySelector('.primary').onclick();assert($('fnCanvas'),'mask review');
  report.trimmed='13–47 f'
 }
 return report
}
