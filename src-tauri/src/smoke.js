// Compiled exclusively for the temporary test bundle in packaging/smoke.py.
window.addEventListener('load',async()=>{
 const wait=async predicate=>{
  for(let n=0;n<150;n++){
   if(predicate())return;
   await new Promise(done=>setTimeout(done,60));
  }
  throw Error('timeout: '+predicate);
 };
 try{
  await wait(()=>window.reaDrag && typeof D!=='undefined' && D);
  if(D.empty){
   await wait(()=>$('folders').open);
   window.reaDrag('enter');
   if(!$('folders').classList.contains('receiving'))throw Error('enter');
   await window.reaDrag('drop',[]);
   if($('folderMsg').hidden)throw Error('invalid drop');
   await window.smokeMany();
   if($('options').length!==2)throw Error('multiple projects');
   await window.smokeOne();
   return;
  }
  await wait(()=>P && !$('save').disabled && $('source').readyState>=2);
  if(D.importName || D.root!==window.smokePath)throw Error('unexpected project path');
  if(!version){
   P.memo='native handoff';
   change();
   const question=quitEditor(true);
   await wait(()=>$('question'));
   $('question').querySelector('button').click();
   await question;
   if(!dirty)throw Error('cancel lost edits');
   await $('save').onclick();
   if(!version)throw Error('handoff');
   $('openFolder').click();
   await window.smokeOne();
   return;
  }
  if(P.memo!=='native handoff')throw Error('missing history');
  $('source').muted=true;
  await $('source').play();
  await wait(()=>!$('source').paused);
  $('source').pause();
  P.memo='reopened original and played';
  change();
  await $('save').onclick();
  await quitEditor(true)
 }catch(err){
  document.title='Test failure: '+err.message;
  document.body.textContent=String(err)
 }
})
