// Compiled exclusively for the temporary test bundle in packaging/smoke.py.
window.addEventListener('load',async()=>{
 const wait=async (predicate,attempts=150)=>{
  for(let n=0;n<attempts;n++){
   if(predicate())return;
   await new Promise(done=>setTimeout(done,60));
  }
  throw Error('timeout: '+predicate+' '+$('rvMessage')?.textContent+' '+$('rvBody')?.textContent?.slice(-75)+' '+$('skHint')?.textContent);
 };
 try{
  await wait(()=>window.reaDrag && typeof D!=='undefined' && D);
  if(D.empty){
   await wait(()=>$('folders').open&&!pickingPath);
   if($('browser').open||$('startOptions').hidden)throw Error('native startup picker');
   await $('wfVideo').onclick();
   await $('pickSave').onclick();
   if($('browser').open||$('savePath').value||!$('folders').open)throw Error('native picker cancellation');
   await $('pickRoot').onclick();
   if($('browser').open)throw Error('native folder picker');
   const fixture=window.smokePath.slice(0,window.smokePath.lastIndexOf('/'))+'/many';
   await applyPickedPath(fixture,'folder',true,false);
   if(currentRoot()!==fixture||$('options').length!==2)throw Error('picked folder selection '+$('folderMsg').textContent);
   resetOptions();setRoot('');
   document.querySelector('#folders .prefOpen').click();
   if(!$('preferences').open)throw Error('preferences on startup');
   $('prefCancel').click();
   window.reaDrag('enter');
   if(!$('folders').classList.contains('receiving'))throw Error('enter');
   await window.reaDrag('drop',[]);
   if($('folderMsg').hidden)throw Error('invalid drop');
   await window.smokeMany();
   if($('options').length!==2)throw Error('multiple projects');
   await wait(()=>$('wfSetup').textContent);
   $('wfSetup').click();
   if(!$('wfDialog').open||!$('wfBody').textContent.includes('rea-video'))throw Error('desktop setup');
   $('wfClose').click();
   await window.smokeMovie();
   return;
  }
  await wait(()=>P && !$('save').disabled && $('source').readyState>=2);
  if(D.importName || D.root!==window.smokePath)throw Error('unexpected project path');
  if(!version){
   // Exercise recovery across a WebView reload without creating a handoff.
   if(!sessionStorage.getItem('restartTest')){
    if(Prefs.get('interval')!==0||Prefs.get('position')||Prefs.get('resume'))throw Error('non-default recovery');
    if($('rmSelected').hasAttribute('aria-label')||$('rmLayout').hasAttribute('aria-label'))throw Error('dynamic names replaced');
    const railX=$('rmRail').getBoundingClientRect().left;
    if(mode!=='out'||!Sketch.remix.focused()||!$('partial').clientWidth||!$('rmLayout').clientWidth||!board.querySelector('.rmStrip')||Sketch.hasDraft()||dirty)throw Error('partial first');
    const initial=JSON.stringify(P);
    $('rmLayout').click();
    if(!document.querySelector('aside').clientWidth||!$('track-video'))throw Error('expand from empty workspace');
    $('rmLayout').click();
    if(JSON.stringify(P)!==initial||dirty)throw Error('layout edited project');
    const press=(code,mods={})=>document.body.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,code,cancelable:true,...mods}));
    if(!['setup','direction','media','keyframes','review','all','sketch'].every(k=>Prefs.route(k).includes('자율')&&!Prefs.prompt(k).includes('$')))throw Error('autonomous defaults');
    press('KeyV');await wait(()=>Sketch.active()&&Sketch.agentState()?.tool==='select');
    await $('skClose').onclick();
    if(dirty||!Sketch.remix.focused())throw Error('direct toolbar shortcut');
    press('Comma',{metaKey:true});
    const group=k=>document.querySelector('#prefNav [data-group="'+k+'"]').click();
    if(!$('preferences').open)throw Error('preferences keyboard');
    $('pref-interval').value=1;$('pref-interval').onchange();$('pref-position').click();
    group('language');if($('pref-language').length!==13)throw Error('languages');
    group('keys');
    const bind=()=>document.querySelector('[data-bind="edit.KeyS"]').click();
    bind();press('KeyD');if(!$('prefStatus').textContent.includes('D'))throw Error('key conflict');
    bind();press('KeyU');
    group('timeline');$('pref-thumbs').click();$('pref-clock').value='frames';$('pref-clock').onchange();
    group('sketch');$('pref-width').value=17;$('pref-width').onchange();
    $('pref-scope').value='frame';$('pref-scope').onchange();
    group('skills');
    if(!$('pref-preferredTool')||!$('pref-googlePlan'))throw Error('environment fields');
    $('pref-route-review').value='rea-video';$('pref-route-review').onchange();
    $('pref-route-sketch').value='both';$('pref-route-sketch').onchange();
    $('pref-route-media').value='capsule-cinema';$('pref-route-media').onchange();
    $('pref-common').value='QA common';$('pref-common').oninput();
    await $('prefApply').onclick();
    if(Prefs.route('sketch')!=='$rea-video → $capsule-cinema'||Prefs.route('media')!=='$capsule-cinema'||Prefs.route('review')!=='$rea-video'||!Prefs.prompt('setup').includes('QA common'))throw Error('explicit routes');
    if($('preferences').open||time(35)!=='35'||Prefs.get('thumbs')||Prefs.get('width')!==17)throw Error('prefs apply '+$('prefStatus').textContent);
    if(!Prefs.route('sketch').includes('$rea-video')||!Prefs.route('sketch').includes('$capsule-cinema')||Prefs.route('review').includes('$capsule-cinema'))throw Error('routing');
    press('KeyS');if(!snap)throw Error('old binding');press('KeyU');if(snap)throw Error('new binding');press('KeyU');
    seek(8);await Prefs.session(true);
    if((await api('data')).lastFrame!==8)throw Error('position');
    P.qaRecovery=true;change();
    await new Promise(resolve=>setTimeout(resolve,1250));await Sketch.flush();
    if(!(await api('sketch-draft')).state?.qaRecovery||version)throw Error('local autosave');
    restore(true);await Sketch.flush();
    if((await api('sketch-draft')).state)throw Error('undone autosave');
    const nodes=['skWidth','skFlow','rmTool','skCanvas','stage','skHeader','rmRail','rmSelected','rmMore','rmList','play','skIn','skOut','agentToggle','prefOpen'].map($);
    const bounds=$('stage').getBoundingClientRect(),verifyStage=()=>{
     const now=$('stage').getBoundingClientRect();
     if(document.querySelector('#sketchDialog')||nodes.some(n=>$(n.id)!==n||!n.getClientRects().length))throw Error('replaced editor controls');
     if(['x','y','width','height'].some(k=>Math.abs(bounds[k]-now[k])>1))throw Error('canvas moved');
    };
    press('KeyD');verifyStage();
    if(Sketch.active()||!$('quick-ink').classList.contains('on')||dirty)throw Error('D must only arm the pen');
    press('Escape');verifyStage();
    if($('quick-ink').classList.contains('on'))throw Error('tool still active');
    $('skOpen').click();await wait(()=>Sketch.agentState()?.ready);
    if(!$('save').disabled||!$('skApply').disabled||$('rmGate').hidden||document.querySelector('#rmList .rmTrash'))throw Error('empty editor controls');
    verifyStage();press('Escape');
    if(!Sketch.active()||Sketch.agentState().tool!=='none')throw Error('Escape left the canvas');
    press('KeyD');if(Sketch.agentState().brush!=='pen')throw Error('arm pen on active layer');
    if(Math.abs($('rmRail').getBoundingClientRect().left-railX)>1)throw Error('tool rail moved');
    if(+$('skWidth').value!==17||!$('prefOpen').getClientRects().length)throw Error('sketch defaults');
    press('Tab');if(Sketch.remix.focused())throw Error('layout shortcut');
    press('Tab');await $('skClose').onclick();verifyStage();
    inspectTab('rea');
    if(!$('rmSelected').clientWidth||$('inspect').contains($('rmSelected')))throw Error('copy bar not pinned');
    inspectTab('partial');
    $('prefOpen').click();$('prefReset').click();group('language');$('pref-language').value=LANGUAGE_CHOICE;$('pref-language').onchange();await $('prefApply').onclick();
    if(!Prefs.get('thumbs')||Prefs.get('width')!==7||!Prefs.route('review').includes('자율'))throw Error('reset');
    await api('preferences',{tolerance:8});
    // Simulate a 95 s ruler at a nonzero scroll offset without changing the fixture movie.
    const old={N,fps,range:R,head,scale:$('scale').value},stage=$('stage');
    const send=(node,type,x,y=1)=>node.dispatchEvent(new PointerEvent(type,{bubbles:true,button:0,pointerId:7,clientX:x,clientY:y}));
    const ruler=(a,b=a)=>{
     const rail=board.querySelector('.ruler .rail'),r=rail.getBoundingClientRect();
     send(rail,'pointerdown',r.left+a*r.width/N);send(rail,'pointermove',r.left+b*r.width/N);send(rail,'pointerup',r.left+b*r.width/N)
    };
    stage.setPointerCapture=board.setPointerCapture=()=>{};
    N=2850;fps=30;$('scale').value=2;draw();view.scrollLeft=wide*.18;
    ruler(29*fps,20*fps);
    if(Math.abs(R.a-600)>1||Math.abs(R.b-870)>1)throw Error('range '+JSON.stringify(R));
    ruler(750);if(Math.abs(head-750)>1)throw Error('ruler click '+head);
    N=old.N;fps=old.fps;$('scale').value=old.scale;view.scrollLeft=0;
    setRange(old.range.a,old.range.b,'video');draw();seek(old.head);
    ruler(12,52);ruler(24);
    const screen=$('right'),r=screen.getBoundingClientRect(),y=r.top+r.height/2;
    send(screen,'pointerdown',r.left+r.width*.46,y);
    send(screen,'pointerup',r.left+r.width*.54,y);
    await wait(()=>Sketch.agentState()?.ready&&!$('rmWrite').disabled);
    // WebKit can suspend animation frames when a test window is occluded.
    // Geometry reads below still force layout. Keep the UI assertions intact.
    await new Promise(done=>{requestAnimationFrame(done);setTimeout(done,250)});
    const checkFocus=()=>{
     const rail=$('rmRail').getBoundingClientRect(),stage=$('stage').getBoundingClientRect();
     if(!document.body.classList.contains('rmFocus')||!$('navigator').clientWidth||
        board.querySelectorAll('.lane:not(.ruler)').length!==1||!board.querySelector('.rmStrip img')||
        rail.top<stage.bottom-1||rail.height>=rail.width||stage.width<innerWidth*.46||stage.height<innerHeight*.38||
        !$('navigator').contains($('rmList'))||!document.querySelector('header').contains($('rmSelected')))
      throw Error('focus layout '+JSON.stringify([rail,stage,innerWidth,innerHeight]))
    };
    checkFocus();
    verifyStage();
    const beforePrefs=JSON.stringify(Sketch.agentState());
    $('prefOpen').click();group('skills');$('prefCancel').click();
    if(beforePrefs!==JSON.stringify(Sketch.agentState()))throw Error('settings changed sketch');
    checkFocus();
    const paper=$('skCanvas'),rect=paper.getBoundingClientRect(),mx=rect.left+rect.width*.26,my=rect.top+rect.height*.42;
    paper.setPointerCapture=()=>{};
    const width=+$('skWidth').value;
    paper.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,altKey:true,deltaY:-60}));
    if(+$('skWidth').value<=width)throw Error('wheel brush');
    for(const dx of [0,.4*rect.width]){
     send(paper,'pointerdown',mx+dx,my);send(paper,'pointerup',mx+dx+12,my)
    }
    if(!$('rmBubble').hidden||document.querySelectorAll('#rmList .rmPicture').length!==1)throw Error('continuous strokes');
    const pin=$('rmPins').firstElementChild;
    pin.setPointerCapture=()=>{};
    const pinBox=pin.getBoundingClientRect();
    send(pin,'pointerdown',pinBox.x,pinBox.y);send(pin,'pointermove',pinBox.x+33,pinBox.y+22);send(pin,'pointerup',pinBox.x+33,pinBox.y+22);
    if(Math.abs($('rmPins').firstElementChild.getBoundingClientRect().left-pinBox.left-33)>3)throw Error('pin drag');
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',key:'Enter',bubbles:true,cancelable:true}));
    if(!$('rmBubble').hidden||!$('rmDock').contains($('skInstruction')))throw Error('docked write button');
    if(document.activeElement!==$('skInstruction')||$('rmInlineCopy').disabled||$('skKind').value!=='replace')throw Error('inline edit');
    if(!$('stage').contains($('skCanvas'))||!$('rmExtra').hidden||!$('rmRail').clientWidth||!$('rmMore').clientWidth||
       !$('navigator').clientWidth||$('skInspector').clientHeight<100)throw Error('in-place layout');
    if(+$('skIn').value!==.5||head!==24)throw Error('stage range');
    $('skInstruction').value='three marks';$('skInstruction').dispatchEvent(new Event('input'));
    if(!$('rmText').textContent.includes('three marks'))throw Error('live direction');
    $('rmFloatButton').click();
    if($('rmBubble').hidden)throw Error('opt-in floating instructions');
    send(paper,'pointerdown',mx,my);send(paper,'pointerup',mx,my);
    if(!$('rmBubble').hidden)throw Error('dismiss bubble');
    $('rmLayout').click();
    if(!document.querySelector('aside').clientWidth||!board.querySelector('.rmLane')||head!==24||!$('rmText').textContent.includes('three marks'))throw Error('restore timeline');
    $('rmLayout').click();checkFocus();
    const card=document.querySelector('.rmPicture');
    card.click();if(!$('dialog').open||!$('media').querySelector('img'))throw Error('card preview');
    $('close').click();
    $('rmBrowse').click();
    await wait(()=>$('rmSourceGrid').querySelector('img')?.naturalWidth);
    $('rmSourcesClose').click();
    ruler(10,60);
    if(frame(+$('skIn').value)!==10||frame(+$('skOut').value)!==60)throw Error('sketch ruler range');
    ruler(30);await wait(()=>!$('skApply').disabled);
    if(head!==30||!$('rmReturn').hidden)throw Error('ruler frame');
    ruler(65);await wait(()=>head===65&&!$('rmPeek').hidden);
    if(!$('rmReturn').hidden||!$('skInstruction').disabled||!$('rmBack').clientWidth||
       !$('rmPeekInfo').textContent.includes(time(30)))throw Error('outside preview must preserve anchor');
    $('rmBack').click();
    if(head!==30)throw Error('outside preview moved drawing');
    $('rmAdvanced').click();if($('rmExtra').clientHeight<50)throw Error('advanced size');$('rmAdvanced').click();
    delete stage.setPointerCapture;delete board.setPointerCapture;
    // A manual exclusion must survive recovery without losing the other strokes.
    $('skDuplicate').click();
    const exclude=document.querySelector('#rmList .rmRow:last-child input');
    if(!exclude.checked)throw Error('duplicate not selected');
    exclude.click();
    $('skNote').value='QA draft';$('skNote').dispatchEvent(new Event('input'));
    await wait(()=>$('skSaved').textContent===tr('임시 저장'));
    const recovered=(await api('sketch-draft')).draft;
    if(!recovered||recovered.layers[0].commands.length!==3||!recovered.pins[recovered.layers[0].id])throw Error('draft missing or stray dot');
    sessionStorage.setItem('restartTest','1');location.reload();return
   }
   if(Prefs.get('tolerance')!==8)throw Error('persistent preferences');
   await wait(()=>$('question'));
   $('question').querySelector('.primary').click();
   await wait(()=>Sketch.active()&&!$('skApply').disabled);
   if(document.querySelectorAll('#rmList .rmRow').length!==2||document.querySelectorAll('#rmList input:checked').length!==1||
      document.querySelector('#rmList .rmRow:last-child input').checked)throw Error('recovered manual exclusion');
   if(!$('rmText').textContent.includes('three marks'))throw Error('live preview recovery');
   if($('skNote').value!=='QA draft')throw Error('draft not restored');
   const discard=$('skClose').onclick();await wait(()=>$('question'));
   $('question').querySelector('.primary').click();await discard;await Sketch.flush();
   if((await api('sketch-draft')).draft)throw Error('discard failed');
   if(!Sketch.remix.focused())throw Error('cancel left workspace');
   $('rmLayout').click();
   if(!document.querySelector('[data-unit="S1"]'))throw Error('missing generation lane');
   document.querySelector('[data-page="production"]').click();
   $('plan_strategy').value='frames';
   $('plan_strategy').dispatchEvent(new Event('input'));
   document.querySelector('[data-plan="recipes"]').click();
   await wait(()=>$('preview_visual')?.value==='Ink');
   if(P.recipe||!$('recipeOrigin').textContent.includes('storyboard.json'))throw Error('recipe auto apply');
   if($('recipesPage').scrollWidth>$('recipesPage').clientWidth+2)throw Error('recipe page overflow');
   // Compare real media twice in the temporary project. No external actions or user clipboard.
   await $('edCompare').onclick();
   if(!$('edDesk').open||!$('edPlay'))throw Error('edition open '+$('edStatus').textContent);
   const movies=Array.from(document.querySelectorAll('#edWindow video'));
   if(movies.length!==2||$('edMain').scrollWidth>$('edMain').clientWidth+2)throw Error('edition layout');
   await wait(()=>movies.every(movie=>movie.readyState>=2)&&document.querySelector('.edShot img')?.naturalWidth);
   await $('edPlay').onclick();await wait(()=>movies.every(m=>m.currentTime>.05&&!m.paused));
   await $('edPlay').onclick();
   if(!movies.every(m=>m.paused)||Math.abs(movies[0].currentTime-movies[1].currentTime)>.15)throw Error('sync');
   await document.querySelector('.edRail button:last-child').onclick();
   await wait(()=>document.querySelector('.edShot img:nth-child(2)')?.naturalWidth>0);
   await $('edTabs').children[1].onclick();
   const prepareEd=document.querySelector('#edMain .edCard .primary');
   await prepareEd.onclick();
   if(!document.querySelector('.edReturn textarea')?.value.includes('request.json'))throw Error('edition request '+$('edStatus').textContent);
   await $('edTabs').children[2].onclick();
   if(document.querySelectorAll('.edRule').length!==7)throw Error('approval scopes');
   await $('edTabs').children[0].onclick();
   $('edClose').click();await wait(()=>!$('edDesk').open&&!$('edMain').childElementCount);
   if(P.recipe)throw Error('edition changed project');
   if($('recipeCompare').hidden)throw Error('no source comparison');
   $('recipeCompare').open=true;
   await wait(()=>$('recipeDiff').textContent.includes('Wave')&&$('recipeDiff').textContent.includes('pan'));
   if(P.recipe||!$('projectMovie').textContent.includes('raw.mp4'))throw Error('compare modified state');
   $('recipeCompare').open=false;
   $('recipeExtract').click();
   const brief=$('recipePrompt').value;
   if(!brief.includes('$capsule-cinema')||!brief.includes('reference_sheet.json')||
      !brief.includes('storyboard.json')||!brief.includes('video.okf.capsule.v1')||
      !brief.includes('capsules')||!brief.includes('raw.mp4'))throw Error('recipe extraction request');
   let recipeText='';
   Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{recipeText=t}}});
   // Exercise the comparison controls and the independent transcription request.
   const recipeApi=api;
   try{
    api=async(route,data)=>{
     const res=await recipeApi(route,data);
     if(route==='recipe-library'){
      res.hasAudio=true;
      res.analysis[0].sameClock=true;
      Object.assign(res.project[0],{current:'raw.mp4',evidence:['work/edit.json'],frameDetails:['[0, 30) f'],
       alignment:[
        {shot:1,time:'0–1 s',text:'First',revised:true,parts:[{clip:'Patch.mp4',time:'0–1 s',notes:['Wave'],revised:true}]},
        {shot:2,time:'1–3 s',text:'Next',revised:false,parts:[]}
       ]});
      delete res.project[0].recipe.sections.copy
     }
     return res
    };
    $('recipeCompare').open=true;
    await $('recipeRefresh').onclick();
    const cutCount=()=>document.querySelectorAll('#recipeDiff .cutMatches .recipePair').length;
    if(cutCount()!==1||!$('recipeDiff').textContent.includes('Patch.mp4')||$('recipeFrames').hidden||
       $('presetList').selectedOptions[0].textContent!=='Demo'||$('dialogueRequest').hidden||
       $('recipeDialogue').hidden||!$('take_copy').disabled)throw Error('recipe revised shot filter');
    document.querySelector('#recipeDiff .recipeCuts button:last-child').click();
    if(cutCount()!==2||P.recipe)throw Error('recipe all shots');
    await $('dialogueCopy').onclick();
    if(!recipeText.includes('raw.mp4')||!recipeText.includes('.vtt')||!recipeText.includes('WebVTT'))throw Error('transcription request');
   }finally{
    api=recipeApi;
    $('recipeCompare').open=false;
    await $('recipeRefresh').onclick()
   }
   $('recipePrompt').value+=' user note';
   await $('recipeCopy').onclick();
   if(recipeText!==brief+' user note')throw Error('recipe copy');
   $('recipeExtract').click();
   await $('presetLoad').onclick();
   if(P.recipe.name!=='Demo'||P.recipe.sections.motion!=='Wave'||!P.recipe.sections.copy.includes('Welcome'))throw Error('load recipe');
   await document.querySelector('[data-shelf="analysis"]').onclick();
   if(!$('preview_motion').value.includes('pan')||!$('take_visual').disabled)throw Error('analysis recipe');
   $('take_motion').click();
   const selectedRecipe=$('presetList').value;
   await $('recipeRefresh').onclick();
   if(!$('take_motion').checked||$('presetList').value!==selectedRecipe||
      !$('recipePrompt').value.endsWith(' user note'))throw Error('recipe refresh lost selection');
   await $('recipeApply').onclick();
   if(P.recipe.name!=='Demo'||P.recipe.sections.visual!=='Ink'||!P.recipe.sections.motion.includes('pan')||
      !P.recipe.sections.copy.includes('Welcome')||!$('recipeApply').disabled)throw Error('selective recipe');
   await $('recipeRefresh').onclick();
   if(!document.querySelector('[data-shelf="analysis"].on')||!$('preview_motion').value.includes('pan')||
      $('recipe_visual').value!=='Ink'||!P.recipe.sections.motion.includes('pan'))throw Error('recipe refresh');
   $('recipe_name').value='QA';
   $('recipe_name').dispatchEvent(new Event('input'));
   $('recipe_visual').value='Stay on palette';
   $('recipe_visual').dispatchEvent(new Event('input'));
   await $('presetSave').onclick();
   if(!$('planStatus').textContent.includes('.video-capsule.zip'))throw Error('recipe');
   if(!document.querySelector('[data-shelf="mine"].on')||$('preview_visual').value!=='Stay on palette'||
      !$('presetList').value.endsWith('.capsule'))throw Error('my recipe reload');
   document.querySelector('[data-plan="check"]').click();
   await wait(()=>$('jobList').querySelector('details'));
   await $('exportAll').onclick();
   if(!$('planStatus').textContent.includes('index.html'))throw Error('export');
   $('closePages').click();
   document.querySelector('[data-slot="endRef"]').click();
   if(frameSlot!=='endRef')throw Error('pair');
   await Sketch.open();
   await wait(()=>Sketch.agentState()?.ready);
   if($('skLayout').classList.contains('advanced')||$('skSeek')||$('skLayers'))throw Error('duplicate editor');
   if(!$('rmOptions').contains($('skWidth'))||$('rmView').options.length!==4)throw Error('tool options');
   const canvas=$('skCanvas'),bounds=canvas.getBoundingClientRect();
   const pen=(x,y)=>({button:0,pointerId:1,preventDefault(){},clientX:bounds.left+bounds.width*x,clientY:bounds.top+bounds.height*y});
   canvas.setPointerCapture=()=>{};
   $('skKind').value='add';$('skKind').dispatchEvent(new Event('change'));
   await canvas.onpointerdown(pen(.2,.25));canvas.onpointerup(pen(.65,.75));
   $('skName').value='foam';$('skName').dispatchEvent(new Event('input'));
   $('skInstruction').value='foam only';$('skInstruction').dispatchEvent(new Event('input'));
   $('skGroup').value='props';$('skGroup').dispatchEvent(new Event('input'));$('skGroup').dispatchEvent(new Event('change'));
   if(!$('skKeep').querySelector('input').checked)$('skKeep').querySelector('input').click();
   $('skDuplicate').click();
   if(document.querySelectorAll('#rmList .rmRow').length!==2)throw Error('duplicate');
   $('skUndo').click();await wait(()=>!$('skApply').disabled);
   $('skPlus').click();if(!$('skCanvas').style.transform.includes('1.25'))throw Error('zoom');
   const zoom=canvas.getBoundingClientRect();
   if(Math.abs(zoom.width/bounds.width-1.25)>.01||Math.abs(zoom.width/zoom.height-16/9)>.01)throw Error('coordinate space');
   $('skFit').click();
   document.querySelector('[data-tool="lasso"]').click();
   await canvas.onpointerdown(pen(.1,.1));
   canvas.onpointermove(pen(.8,.1));canvas.onpointermove(pen(.65,.85));canvas.onpointerup(pen(.1,.8));
   if($('skCommit').disabled)throw Error('lasso');
   $('skScale').value='120';$('skScale').oninput();
   await canvas.onpointerdown(pen(.35,.35));canvas.onpointerup(pen(.4,.4));
   $('skCommit').click();
   $('skUndo').click();await wait(()=>!$('skApply').disabled);
   $('skRedo').click();await wait(()=>!$('skApply').disabled);
   $('rmView').value='wipe';$('rmView').dispatchEvent(new Event('change'));
   if(!$('rmSource').hidden||$('rmPins').childElementCount)throw Error('compare');
   $('rmView').value='edit';$('rmView').dispatchEvent(new Event('change'));
   document.querySelector('[data-tool="polygon"]').click();
   for(const pair of [[.1,.1],[.8,.1],[.8,.88],[.1,.88]]){
    await canvas.onpointerdown(pen(...pair));canvas.onpointerup(pen(...pair))
   }
   $('skCut').click();$('skAngle').value=12;$('skAngle').oninput();$('skCommit').click();
   if($('skHistory').options.length<2)throw Error('history');
   document.querySelector('[data-tool="pen"]').click();
   $('rmNew').value='ink';$('rmNew').dispatchEvent(new Event('change'));
   $('skKind').value='protect';$('skKind').dispatchEvent(new Event('change'));
   await canvas.onpointerdown(pen(.5,.15));canvas.onpointerup(pen(.5,.9));
   $('skNote').value='two shapes';$('skNote').dispatchEvent(new Event('input'));
   $('skSlot').value='ref';
   const copyNode=$('rmSelected'),canvasNode=$('skCanvas');
   await $('skApply').onclick();
   if(copyNode!==$('rmSelected')||!copyNode.clientWidth||canvasNode!==$('skCanvas')||!$('rmList').clientWidth)throw Error('apply replaced workspace');
   if(P.sketches.length!==1||!val('ref'))throw Error('sketch failed '+$('skHint').textContent);
   const first=P.sketches[0];
   if(first.layers[0].group!=='props'||!first.keep.includes('cast')||first.layers[0].commands.at(-1).tool!=='region')throw Error('transform');
   if(!Sketch.active()||Sketch.hasDraft()||!$('skInstruction').getClientRects().length)throw Error('apply left active sketch');
   await $('storyOpen').onclick();if(!document.querySelector('#storyGrid .storyCard'))throw Error('storyboard');
   $('storyClose').click();
   await Sketch.open(first.id);$('skCopy').click();await wait(()=>!$('skApply').disabled);
   if(!$('skUnit').textContent.includes((first.at+1)+'f'))throw Error('frame copy');
   document.querySelector('[data-tool="path"]').click();
   $('skSeconds').value='0.25';$('skRepeat').value=2;
   await canvas.onpointerdown(pen(.1,.2));canvas.onpointerup(pen(.8,.75));
   $('skPlay').click();
   await wait(()=>$('skHint').textContent.includes('/ 2'));
   await wait(()=>!$('skPlay').classList.contains('on'));
   const leave=$('skClose').onclick();await wait(()=>$('question'));$('question').querySelector('.primary').click();await leave;
   P.memo='native handoff';
   change();
   const question=quitEditor(true);
   await wait(()=>$('question'));
   $('question').querySelector('button').click();
   await question;
   if(!dirty)throw Error('cancel lost edits');
   await $('save').onclick();
   if(!version)throw Error('handoff');
   const stage=$('deltaStage'),box=$('requestText');
   stage.value='sketch';stage.onchange();
   if(!box.value.includes('키프레임'))throw Error('no sketch default');
   box.value='QA {stage} {project} {version} {units}';box.oninput();
   let copied='';
   Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{copied=t}}});
   await $('deltaCopy').onclick();
   if(!copied.includes('자율')||copied.includes('$')||copied.includes('QA common'))throw Error('stage override after reset');
   if(!copied.includes('QA '+tr('스케치')+' '+D.name+' '+version)||copied.includes('{units}')||!copied.endsWith('/changes/sketch.json'))throw Error('wrong template');
   await wait(()=>document.querySelectorAll('.itemRow').length===3);
   const foam=[...document.querySelectorAll('.itemRow')].find(b=>b.textContent.includes('foam'));
   foam.querySelector('input').click();
   await $('itemSelected').onclick();
   if(!$('itemPrompt').value.includes('foam only')||$('itemPrompt').value.includes('two shapes'))throw Error('request leak '+$('itemMessage').textContent);
   $('itemPrompt').value+=' QA EDIT';await $('itemConfirm').onclick();
   if(!copied.includes('request.json')||!copied.endsWith('QA EDIT'))throw Error('review');
   document.querySelector('.itemRow:last-child input').click();await $('itemSelected').onclick();
   if(!$('itemMessage').textContent.startsWith('2 /'))throw Error('partial set');
   $('itemClose').click();
   $('itemAll').click();await $('itemSelected').onclick();if(!$('itemPrompt').value.includes('two shapes'))throw Error('all');
   $('itemClose').click();stage.value='setup';stage.onchange();
   if(!$('requestPreview').value.includes('자율')||$('requestPreview').value.includes('$capsule-cinema'))throw Error('setup route');
   if(box.value||$('requestPreview').value.includes('QA '))throw Error('stage leak');
   box.value='SETUP';box.oninput();await $('deltaCopy').onclick();
   if(!copied.includes('SETUP')||!copied.endsWith('/changes/setup.json'))throw Error('setup template');
   const beforePicker=snapshot();
   await $('openFolder').onclick();
   if($('folders').open||$('browser').open||snapshot()!==beforePicker)throw Error('native cancel changed project');
   $('startOptions').click();
   await window.smokeOne();
   return;
  }
  if(P.production.strategy!=='frames'||P.recipe.name!=='QA'||P.memo!=='native handoff')throw Error('missing history');
  if(P.sketches.length!==1||!document.querySelector('.skMark')||!document.querySelector('#deltaStage option[value="sketch"]'))throw Error('sketch lost');
  $('deltaStage').value='sketch';$('deltaStage').onchange();
  if(!$('requestText').value.startsWith('QA {stage}')||D.requests.setup!=='SETUP'||dirty)throw Error('request persistence');
  $('requestReset').click();
  if(!$('requestPreview').value.includes('키프레임'))throw Error('reset');
  const savedSketch=P.sketches[0];
  setRange(savedSketch.a,savedSketch.b,'sketch');seek(savedSketch.at);
  $('rmAdvanced').click();$('rmAdvanced').click();
  if(Sketch.active()||dirty)throw Error('palette changed saved sketch');
  await document.querySelector('#rmList .rmRow button.grow').onclick();
  if(Sketch.agentState().id!==P.sketches[0].id)throw Error('resume');
  if($('skNote').value!=='two shapes')throw Error('sketch data');
  $('skClose').click();
  $('source').muted=true;
  await $('source').play();
  await wait(()=>!$('source').paused);
  $('source').pause();
  // Unfinished cast cards must not block saving, analysis, or the later production request.
  $('addCast').click();
  $('addCast').click();
  const unfinished=$('actors').lastChild.querySelector('textarea');
  unfinished.value='draft-only-role';unfinished.dispatchEvent(new Event('input'));
  if(!$('actors').textContent.includes('교체 요청에서 제외')||$('promptView').textContent.includes('draft-only-role'))throw Error('unfinished cast preview');
  P.memo='reopened original and played';
  change();
  await $('save').onclick();
  // Direct partial request after a save whose only change was project metadata.
  await Sketch.open(P.sketches[0].id);
  if(!document.querySelector('#board .rmStrip')||$('timeline').getBoundingClientRect().height<100||
     $('skCanvas').getBoundingClientRect().width<100)throw Error('workspace layout');
  let text='';
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{text=t}}});
  await wait(()=>!$('wfBar').hidden);
  if($('wfSteps').children.length!==6||$('wfSteps').scrollWidth>$('wfSteps').clientWidth+2)throw Error('workflow steps');
  await $('wfSteps').children[1].onclick();
  await $('wfBody').querySelector('.primary').onclick();
  if(!['자율','REA Video','request.json','외부 API'].every(x=>$('wfBody').querySelector('textarea')?.value.includes(x)))throw Error('analysis workflow '+$('wfError').textContent);
  await $('wfBody').querySelector('.primary').onclick();
  if(!text.includes('request.json')||!$('wfBody').textContent.includes('복사됨'))throw Error('clipboard handoff');
  $('wfClose').click();
  const analysisApi=api;
  try{
   api=async(route,d)=>route!=='analysis-data'?analysisApi(route,d):d.op==='list'?
    {files:[{name:'report.html',kind:'html',size:80},{name:'VIDEO.md',kind:'text',size:20}],
     notes:'',full:true,verified:true,shots:1,reviewed:1,missing:[],optional:[],folder:'test',bytes:100}:
    {text:d.name==='report.html'?'<h1>Report ready</h1>':'Summary ready',more:null};
   await Analysis.open();
   await wait(()=>document.querySelector('#analysisViewer article')?.textContent.includes('Report ready'));
   if(document.querySelector('.avList').clientWidth<100)throw Error('analysis list');
   const search=document.querySelector('.avRail input');
   search.value='VIDEO.md';search.oninput();
   await wait(()=>document.querySelector('#analysisViewer pre')?.textContent.includes('Summary ready'));
   $('analysisViewer').close()
  }finally{api=analysisApi}
  $('rmAll').click();
  if(document.querySelectorAll('#rmList input:checked').length!==2)throw Error('select all');
  $('rmAll').click();
  document.querySelector('#rmList .rmRow input').click();
  await $('rmSelected').onclick();
  if(!$('rmPreview').open)throw Error('review unavailable');
  await $('rmPrepare').onclick();
  if(!$('itemReview').open||!$('itemPrompt').value.includes('foam only'))throw Error('partial re-copy '+$('skHint').textContent);
  await $('itemConfirm').onclick();
  if(!text.includes('request.json')||text.includes('two shapes'))throw Error('partial isolation');
  if(!text.includes('자율')||text.includes('$')||!text.includes('외부 API'))throw Error('partial copy roles');
  if(text.includes('intent.yaml')||text.includes('.png')||!text.includes('QA 스케치')||text.match(/request\.json/g)?.length!==1)throw Error('partial copy instructions '+text);
  if(!Sketch.active())await document.querySelector('#rmList .rmRow button.grow').onclick();
  document.querySelector('#rmQuick [data-kind=replace]').click();
  if($('skKind').value!=='replace'||$('rmTool').value!=='pen'||!$('rmTool').querySelector('option[value="fill"]'))throw Error('context');
  const paper=$('skCanvas'),box=paper.getBoundingClientRect();
  const stroke={pointerId:1,button:0,clientX:box.left+box.width*.32,clientY:box.top+box.height*.37,preventDefault(){}};
  await paper.onpointerdown(stroke);paper.onpointerup({...stroke,clientX:stroke.clientX+25});
  $('rmWrite').click();
  if(!$('rmBubble').hidden||document.activeElement!==$('skInstruction'))throw Error('dock focus');
  $('rmFloatButton').click();
  if($('rmBubble').hidden||!$('rmPins').childElementCount)throw Error('missing annotation');
  if($('skMeaning').value!=='mask'||!$('rmBubble').contains($('skMeaning'))||!$('skMeaning').clientWidth)throw Error('meaning missing');
  for(const value of ['pointer','shape']){
   $('skMeaning').value=value;$('skMeaning').dispatchEvent(new Event('change'));
   if($('skMeaning').value!==value)throw Error('meaning selection')
  }
  const added=document.querySelector('#rmList .rmRow:last-child input');
  if(!added.checked)throw Error('auto select');
  added.click();
  if($('skReplacement').hidden||$('skName').placeholder!=='교체 전')throw Error('replacement fields');
  $('skReplacement').value='shampoo foam';$('skReplacement').dispatchEvent(new Event('input'));
  $('skInstruction').value='test replacement';$('skInstruction').dispatchEvent(new Event('input'));
  if(added.checked)throw Error('manual exclusion');
  added.click();
  if(!$('rmBubble').contains($('skInstruction')))throw Error('floating form');
  $('rmOK').click();
  if(!$('rmDock').contains($('skInstruction'))||$('skInstruction').value!=='test replacement')throw Error('docked form');
  $('rmIn').value=0.25;$('rmOut').value=1.75;$('rmOut').onchange();
  $('rmLock').click();
  if(!document.querySelector('#rmPins button'))throw Error('pin missing');
  $('play').click();await wait(()=>!$('rmBack').hidden);$('rmBack').click();
  const data=paper.toDataURL('image/png').split(',')[1];
  await window.reaImageDrop('png',data);
  if($('rmThumb').hidden)throw Error('reference drop');
  if(!$('rmIn').disabled||$('rmIn').value!=='0.25')throw Error('range lock');
  $('rmPresetName').value='QA';$('rmSavePreset').click();
  $('rmView').value='pair';$('rmView').dispatchEvent(new Event('change'));await wait(()=>!$('rmOriginal').hidden);
  $('rmView').value='edit';$('rmView').dispatchEvent(new Event('change'));
  if($('skIn').value===$('rmIn').value||!$('skIn').disabled)throw Error('independent ranges');
  $('rmAdvanced').click();
  for(const b of document.querySelectorAll('#rmList input:checked'))b.click();
  document.querySelector('#rmList .rmRow:last-child input').click();
  const priorCopy=Sketch.agentState(),priorVersion=version,priorState=JSON.stringify(P);
  await $('rmSelected').onclick();
  if(!$('rmPreview').open||!$('rmPreviewRows').textContent.includes('test replacement')||$('rmPreviewRows').textContent.includes('foam only'))throw Error('preview scope');
  $('rmPreviewClose').click();
  if(version!==priorVersion||JSON.stringify(P)!==priorState||!Sketch.hasDraft()||document.querySelectorAll('#rmList input:checked').length!==1)throw Error('review modified draft');
  await $('rmSelected').onclick();
  if(!$('rmPreview').open)throw Error('review unavailable');
  await $('rmPrepare').onclick();
  if(Sketch.agentState()?.active!==priorCopy.active||Sketch.agentState()?.brush!==priorCopy.brush||Sketch.hasDraft())throw Error('copy interrupted drawing');
  if(!$('itemReview').open||!$('itemPrompt').value.includes('test replacement')||
     $('itemPrompt').value.includes('foam only'))throw Error('autosave request '+$('skHint').textContent);
  if($('rmTechnical').open||$('rmBrief').hidden||!$('rmBrief').textContent.includes('test replacement')||
      $('rmBrief').textContent.includes('request.json')||!$('rmDelivery').textContent.includes('전달 준비'))throw Error('compact review');
  if(!$('itemPrompt').value.includes('shampoo foam'))throw Error('missing replacement');
  await wait(()=>document.querySelector('#itemImages .selectionPreview')?.naturalWidth>0);
  if(!$('itemPrompt').value.includes('새 모양 참고')||$('itemContext').hidden||!$('itemContext').textContent.includes('연결된 분석 없음'))throw Error('handoff meaning or status '+$('itemContext').textContent);
  await $('itemConfirm').onclick();
  const tracked=await api('workflow',{op:'poll',version});
  if(!tracked.jobs.some(j=>j.selectionKey&&j.status==='waiting'&&text.includes(j.path)))throw Error('missing monitored selection');
  // The tracked job is already the result of these checks. Opening review should
  // show the same job, without silently authoring another request or version.
  {
   const job=tracked.jobs.find(j=>j.id===tracked.active),previousVersion=version;
   await $('reviewOpen').onclick();
   if(!$('reviewDesk').open||!$('rvTabs').hidden||!$('rvBody').textContent.includes(job.id.slice(0,8))||
     !$('rvBody').textContent.includes('test replacement')||!$('rvList').querySelector('[data-job]'))
    throw Error('tracked job in review '+$('rvBody').innerText.slice(0,110));
   $('rvBody').querySelector('button.primary').click();
   await wait(()=>$('wfDialog').open&&$('wfTitle').textContent.includes(job.id.slice(0,8)));
   $('wfClose').click();
   await wait(()=>$('reviewDesk').open&&$('rvBody').textContent.includes(job.id.slice(0,8)));
   await $('rvNew').onclick();
   if(!$('rvTitle')||!$('rvText').value.includes('test replacement'))throw Error('new request seed');
   await $('rvClose').onclick();
   if(version!==previousVersion||Sketch.hasDraft())throw Error('review changed project');
  }
  // Exercise the WebKit deferred clipboard path without touching the real clipboard.
  if(typeof ClipboardItem!=='undefined')navigator.clipboard.write=async ([item])=>{text=await (await item.getType('text/plain')).text()};
  text='';$('rmMore').click();
  if(!$('rmInlineCopy').clientWidth||!$('rmCopyAll').clientWidth||$('rmCopyMenu').hidden)throw Error('copy options');
  await $('rmInlineCopy').onclick();$('rmMore').click();
  if(!$('rmDelivery').textContent.includes('복사 완료'))throw Error('delivery status '+$('rmDelivery').textContent);
  if(!text.includes('test replacement')||text.includes('foam only')||$('itemReview').open)throw Error('inline copy');
  await $('rmCopyAll').onclick();
  if(!$('rmPreview').open)throw Error('review unavailable');
  await $('rmPrepare').onclick();
  if(!$('itemReview').open||!$('itemPrompt').value.includes('test replacement')||!$('itemPrompt').value.includes('foam only'))throw Error('all edits');
  $('itemClose').click();
  if(document.querySelectorAll('#rmList input:checked').length!==1)throw Error('copy all changed selection');
  await $('wfSteps').children[3].onclick();
  if(!$('wfBody').textContent.includes('교체 요청에서 제외'))throw Error('cast warning');
  await $('wfBody').querySelector('.primary').onclick();
  if(!['자율','키프레임','request.json'].every(x=>$('wfBody').querySelector('textarea')?.value.includes(x)))throw Error('workflow layer '+$('wfError').textContent);
  $('wfClose').click();
  if(P.sketches[0].layers.at(-1).kind!=='replace'||(await api('data')).workspace.presets.QA==null)throw Error('workspace data');
  await $('skClose').onclick();
  if(!Sketch.remix.focused()||!$('rmList').clientWidth||!$('rmList').querySelector('img'))throw Error('partial after close');
  $('rmLayout').click();
  const tracks=document.querySelectorAll('#board .lane').length;
  $('foldTracks').click();
  if(document.querySelectorAll('#board .lane').length>=tracks||!document.querySelector('.skMark'))throw Error('collapse');
  $('foldTracks').click();
  if(document.querySelectorAll('#board .lane').length!==tracks)throw Error('expand');
  const main=Array.from(document.querySelectorAll('#rmList .rmRow input')).at(-1);
  if(!main)throw Error('main list');
  if(!main.checked)main.click();
  await main.closest('.rmRow').querySelector('button').onclick();
  if(document.querySelectorAll('#rmList input:checked').length!==1||$('skInstruction').value!=='test replacement')throw Error('resume selection');
  await $('skClose').onclick();
  await $('rmSelected').onclick();
  if(!$('rmPreview').open)throw Error('review unavailable');
  await $('rmPrepare').onclick();
  if(!$('itemReview').open||!$('itemPrompt').value.includes('test replacement'))throw Error('main copy');
  $('itemClose').click();
  { // Named request: preserve isolated prose, compare a result and undo just its keyframe.
  await $('reviewOpen').onclick();
  if($('rvTabs').hidden)await $('rvNew').onclick();
  if(!$('reviewDesk').open||!$('rvSide').clientWidth||!$('rvTitle'))throw Error('request desk missing');
  $('rvTitle').value='New direction';$('rvText').value='Do not repeat old instructions';
  $('rvText').dispatchEvent(new Event('input'));
  if(!document.querySelector('.rvHits button'))throw Error('no shot suggestions');
  await $('rvActions').querySelector('.primary').onclick();
  if(!$('itemReview').open||!$('itemPrompt').value.includes('Do not repeat old instructions')||
     $('itemPrompt').value.includes('test replacement')||P.review?.tasks[0].layers.length!==1)
    throw Error('request scope '+$('rvMessage').textContent);
  $('itemClose').click();
  await document.querySelector('[data-rv="compare"]').onclick();
  const realAttach=attach, oldLane=itemsIn('key').map(x=>[x.a,x.b,x.ref]);
  const png=await (await fetch('sketch-frame?key=source&n=0')).blob();
  const candidate=(await api('attach?kind=ref&suffix=png',png)).key;
  let added;
  attach=(kind,handle)=>{added=new Promise(resolve=>setTimeout(resolve,5)).then(()=>handle(candidate,'smoke.png'))};
  await $('rvBody').querySelectorAll('button')[1].onclick();
  attach=realAttach;
  await added;
  if(!$('rvCandidate'))throw Error('missing candidate '+$('rvMessage').textContent);
  await wait(()=>!$('rvActions').querySelector('.primary').disabled);
  if(!$('fnFilter')||!$('fnMask'))throw Error('review controls');
  $('reviewAB').click();
  if(!document.querySelector('.rvScreens[data-show="before"]'))throw Error('before toggle');
  $('reviewAB').dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,cancelable:true,code:'Backslash'}));
  if(!document.querySelector('.rvScreens[data-show="after"]'))throw Error('after toggle');
  $('nextSample').click();await wait(()=>!$('rvActions').querySelector('.primary').disabled);
  await ($('fnMask').hidden?$('rvActions').querySelector('.primary'):$('fnMask')).onclick();
  if(!$('fnCanvas')||!$('fnAnchor')||!$('fnStrip'))throw Error('mask '+$('rvMessage').textContent);
  const maskCanvas=$('fnCanvas'),rc=maskCanvas.getBoundingClientRect();
  if(!rc.width||!rc.height)throw Error('no mask canvas');
  maskCanvas.setPointerCapture=()=>{};
  maskCanvas.onpointerdown({pointerId:1,button:0,clientX:rc.left+rc.width*.31,clientY:rc.top+rc.height*.45});
  maskCanvas.onpointerup();
  maskCanvas.onpointerdown({pointerId:2,button:0,clientX:rc.left+rc.width*.81,clientY:rc.top+rc.height*.72});
  maskCanvas.onpointerup();
  $('maskUndo').dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,cancelable:true,code:'KeyZ',metaKey:true}));
  if($('maskRedo').disabled||$('maskUndo').disabled)throw Error('two independent mask strokes');
  $('maskRedo').click();
  if(!$('maskRedo').disabled)throw Error('mask redo');
  $('maskUndo').click();
  await $('fnAnchor').onclick();
  if(!P.review.tasks[0].candidates[0].anchors)throw Error('anchor '+$('rvMessage').textContent);
  await $('rvActions').querySelectorAll('button')[1].onclick();
  if($('fnApply').disabled)throw Error('audit '+$('rvMessage').textContent+' '+$('rvBody').textContent.slice(-145));
  const approved=$('fnApply').onclick();
  await wait(()=>$('question'));$('question').querySelector('.primary').click();await approved;
  if(!document.querySelector('.rvEvent')||P.review.log.at(-1)?.kind!=='approve')throw Error('approval '+$('rvMessage').textContent);
  const restoreAction=document.querySelector('.rvEvent button').onclick();
  await wait(()=>$('question'));$('question').querySelector('.primary').click();await restoreAction;
  if(P.review.log.at(-1)?.kind!=='restore'||itemsIn('key').some(x=>x.ref===candidate)&&!oldLane.some(x=>x[2]===candidate))
   throw Error('restore '+$('rvMessage').textContent);
  const choosePlan=pick;
  let readPlan;
  pick=(_types,handle)=>{readPlan=handle(new File([JSON.stringify({schema:'rea.plan/1',requests:[
   {title:'Plan fixture',text:'one edit',a:2,b:14},{title:'Skip me',text:'another',a:15,b:17}
  ]})],'plan.json'))};
  $('rvPlan').click();pick=choosePlan;await readPlan;
  // Show the plan before applying it, then import only one row.
  await wait(()=>document.querySelectorAll('.rvPlanRow').length===2);
  document.querySelectorAll('.rvPlanRow input')[1].click();
  await $('rvActions').querySelector('.primary').onclick();
  if(P.review.tasks.length!==2||$('rvTitle').value!=='Plan fixture')throw Error('plan import '+$('rvMessage').textContent);
  await $('rvActions').querySelector('.primary').onclick();
  if(!$('itemReview').open||!$('itemPrompt').value.includes('one edit')||$('itemPrompt').value.includes('another'))throw Error('text-only request');
  $('itemClose').click();
  await $('rvClose').onclick(); }
  // Wait for CLI acknowledgements instead of racing process startup on a busy Mac.
  const realApi=api;
  let pauseAcknowledged=false,recordingRead=false;
  api=async(route,payload)=>{
   const answer=await realApi(route,payload);
   if(route==='control-answer'){
    if(payload.answer.error==='paused_or_busy')pauseAcknowledged=true;
    if(payload.answer.commands?.some(c=>c.text==='qa done'))recordingRead=true
   }
   return answer
  };
  await wait(()=>$('agentEnable').onclick);
  $('agentToggle').click();await $('agentEnable').onclick();$('agentClose').click();
  if(!$('agentSession').textContent)throw Error('control enable '+$('agentStatus').textContent);
  // This checkpoint spans multiple independent CLI launches, including two frame exports.
  await wait(()=>$('skInstruction').value==='qa pause',600);
  document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));
  if($('agentToggle').dataset.state!=='paused')throw Error('pause failed');
  await wait(()=>pauseAcknowledged);
  $('agentToggle').onclick();$('agentPause').onclick();if($('agentToggle').dataset.state!=='active')throw Error('resume failed');
  await wait(()=>text.includes('qa done'));
  if(text.includes('foam QA'))throw Error('unselected layer leaked');
  await wait(()=>recordingRead);api=realApi;
  $('agentToggle').click();await $('agentDisable').onclick();$('agentClose').click();
  await $('skClose').onclick();
  await quitEditor(true)
 }catch(err){
  document.title='Test failure: '+err.message+' '+err.stack;
  document.body.textContent=String(err)
 }
})
