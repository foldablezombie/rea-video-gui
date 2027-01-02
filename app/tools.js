function notify(s,persist=false){clearTimeout(timer);$('alert').textContent=s;$('alert').hidden=false;if(!persist)timer=setTimeout(()=>$('alert').hidden=true,4000)}
function error(e){notify(e.message||String(e))}
async function api(path,body){
 const file=body instanceof Blob;
 const r=await fetch(path,body?{method:'POST',headers:{'X-REA':'local','X-REA-Language':LANGUAGE,'Content-Type':file?'application/octet-stream':'application/json'},body:file?body:JSON.stringify(body)}:{});
 const result=await r.json(); if(!r.ok)throw Error(tr(result.error)||tr('편집기 연결을 확인하세요.'));return result;
}
function zoom(src,label,video=false){
 $('modalTitle').textContent=label;const m=tag(video?'video':'img');m.src=src;if(video)m.controls=true;$('media').replaceChildren(m);$('dialog').showModal()
}
$('close').onclick=()=>$('dialog').close();$('dialog').onclose=()=>$('media').replaceChildren();
// Some system WebViews do not implement JavaScript confirm/prompt panels.
function ask(message,accept='OK',preview=null){
 if(!window.__REA_DESKTOP__&&!preview)return Promise.resolve(window.confirm(message));
 if(document.getElementById('question'))return Promise.resolve(false);
 return new Promise(resolve=>{
  const dialog=tag('dialog'),controls=tag('div',undefined,'row between');
  dialog.id='question';
  controls.append(button(tr('취소'),()=>dialog.close()),button(accept,()=>dialog.close('yes'),'primary'));
  if(preview)dialog.append(preview);
  dialog.append(tag('p',message),controls);
  dialog.onclose=()=>{dialog.remove();resolve(dialog.returnValue==='yes')};
  document.body.append(dialog);dialog.showModal()
 })
}
function showText(title,value){
 const dialog=tag('dialog'),field=tag('textarea');
 field.readOnly=true;field.value=value;
 dialog.append(tag('h3',title),field,button(tr('닫기'),()=>dialog.close()));
 dialog.onclose=()=>dialog.remove();
 document.body.append(dialog);dialog.showModal();field.select()
}
async function copy(s){try{await navigator.clipboard.writeText(s);notify(tr('복사했습니다.'))}catch{showText(tr('텍스트를 복사하세요.'),s)}}
function pick(accept,handle){
 const f=tag('input');f.type='file';f.accept=accept;f.onchange=async()=>{if(f.files[0])try{await handle(f.files[0])}catch(e){error(e)}};f.click()
}
function attach(kind,handle){
 const types={ref:'.jpg,.jpeg,.png',clip:'.mov,.mp4',music:'.wav,.m4a,.mp3'};
 pick(types[kind],async file=>{
 if(file.size>150*1024**2)throw Error(tr('150MB 이하의 파일을 선택하세요.'));
 const suffix=file.name.split('.').pop().toLowerCase().replace('jpeg','jpg');
 const r=await api('attach?kind='+kind+'&suffix='+encodeURIComponent(suffix),file);handle(r.key,file.name)
 })
}
function general(){
 $('memo').value=P.memo;$('memo').oninput=e=>{P.memo=e.target.value;change(true)};
 $('rules').replaceChildren(...D.rules.map(k=>{
 const x=P.rules[k],row=tag('div',undefined,'rule'),sw=tag('div',undefined,'switch');
 const field=tag('input');field.placeholder=tr(k)+tr('을 어떻게 바꿀까요?');field.value=x.text;field.oninput=()=>{x.text=field.value;change(true)};
 const hint=tag('small');
 function update(){
 [...sw.children].forEach(b=>b.classList.toggle('chosen',b.textContent===tr(x.mode)));field.hidden=x.mode!=='변경';hint.hidden=!field.hidden;
 hint.textContent=x.mode==='제거'?tr('모든 장면에서 제외'):(k==='등장인물'?tr('현재 배역표 기준'):tr('기준 영상과 동일'))
 }
 for(const mode of ['유지','변경','제거'])sw.append(button(tr(mode),()=>{x.mode=mode;update();if(!field.hidden)field.focus();change(true)}));
 row.append(tag('b',tr(k)),sw,hint,field);update();return row
 }))
}
function cast(){
 $('actors').replaceChildren(...P.swaps.map((x,i)=>{
 const box=tag('div',undefined,'cast card'),pic=tag('div',undefined,'stack'),fields=tag('div',undefined,'stack');
 const status=tag('small',undefined,'hint');
 function describe(){
  const warning=!x.from.trim()&&!!x.to.trim();
  status.style.color=warning?'#ffd18d':'';
  status.textContent=tr(isCastPair(x)?'교체 적용':warning?'원본 배역이 없어 교체 요청에서 제외됩니다.':
   x.from.trim()?'원본 유지':x.ref?'참조 이미지로만 보관':'빈 항목은 요청에서 제외됩니다.');
 }
 function update(key,value){
  const wasPair=isCastPair(x);
  x[key]=value;
  if(key==='ref')cast();else describe();
  change(wasPair||isCastPair(x))
 }
 describe();fields.append(status);
 const im=tag('img');if(x.ref){im.src=url(x.ref);im.alt=tr('배역 참조');im.onclick=()=>zoom(im.src,x.to);pic.append(im)}
 const row=tag('div',undefined,'row');
 row.append(button(tr('이미지 선택'),()=>attach('ref',k=>update('ref',k)),'mini'));
 if(x.ref)row.append(button(tr('해제'),()=>update('ref',''),'mini'));
 pic.append(row);
 for(const k of ['from','to']){
 const l=tag('label',k==='from'?tr('원본 배역 · 소품'):tr('교체할 대상'),'field'),el=tag(k==='from'?'input':'textarea');el.value=x[k];el.oninput=()=>update(k,el.value);l.append(el);fields.append(l)
 }
 const controls=tag('div',undefined,'row between');const sel=tag('select');sel.className='grow';
 optionList(sel,{'':tr('기존 참조에서 고르기'),...D.refs},x.ref in D.refs?x.ref:'');sel.onchange=()=>update('ref',sel.value);
 controls.append(sel,button(tr('항목 삭제'),async()=>{if(await ask(tr('이 항목을 교체 목록에서 뺄까요?'))){P.swaps.splice(i,1);cast();change(isCastPair(x))}},'mini'));fields.append(controls);
 box.append(pic,fields);return box
 }))
}
$('addCast').onclick=()=>{P.swaps.push({from:'',to:'',ref:''});cast();change();$('actors').lastChild.querySelector('input').focus()};
function records(data){
 Sketch.changes(data);
 $('brief').textContent=data.brief||tr('저장된 작업지시서가 없습니다.');
 $('path').textContent=D.output+'/HANDOFF.md'+(version?'\n'+D.output+'/exports/'+version+'/':'');
 $('history').replaceChildren(...data.versions.map(stamp=>{
 const row=tag('div',undefined,'row between');
 row.append(tag('span',stamp.slice(0,4)+'.'+stamp.slice(4,6)+'.'+stamp.slice(6,8)+'  '+stamp.slice(9,11)+':'+stamp.slice(11,13)+':'+stamp.slice(13,15)+(stamp===version?tr('   ·   최근 저장'):''),'mono'),
 button(tr('이 버전 열기'),async()=>{
 try{
  const next=await api('version?id='+stamp);
  if(await Sketch.replaceProject('저장하지 않은 편집을 닫고 불러올까요?'))loadState(next)
 }catch(e){error(e)}},'mini'));return row
 }))
}
$('save').onclick=async()=>{
 if(!P||$('save').disabled)return;
 delete $('save').dataset.failure;
 const keepDraft=Sketch.hasDraft()&&$('skApply').disabled;
 try{return await Sketch.saveVersion(async()=>{
 if(Sketch.active()&&!keepDraft&&!await Sketch.finish(false))return;
 await Sketch.flush();const before=snapshot(),r=await api('save',{state:P,version});version=r.version;Sketch.saved();saved=before;dirty=snapshot()!==saved;syncStatus();Sketch.remix.delivery();records(r);

 notify(tr('저장 완료 · ')+D.output+'/HANDOFF.md'+(keepDraft?' · '+tr('스케치')+' — '+tr('임시 저장'):''));return r
 })}catch(e){$('save').dataset.failure=e.message||String(e);notify(tr('버전 저장')+' · '+(e.message||String(e)))}
};
$('copyRequest').onclick=()=>$('save').dataset.transfer||$('save').dataset.saving?false:!version||dirty?notify(tr('먼저 버전 저장을 눌러 주세요.')):copy(Prefs.prompt('all')+'\n'+D.output+tr('/HANDOFF.md와 연결된 edit.json을 읽고 기존 제작 방식으로 변경할 구간만 준비해 줘. 미확인 키프레임은 먼저 보여 줘.'));
$('download').onclick=async()=>{try{
 if(window.__REA_DESKTOP__){
  const {path}=await api('export-json',{state:P});
  return showText(tr('저장 완료 · ')+D.name,path)
 }
 const data=await api('validate',{state:P});const a=tag('a');a.download=D.name+'-edit.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}catch(e){error(e)}};
$('import').onclick=()=>pick('.json',async f=>{const p=await api('validate',{state:JSON.parse(await f.text())});if(await Sketch.replaceProject('저장하지 않은 편집을 닫고 불러올까요?')){loadState(p)}});
$('reset').onclick=async()=>{if(await Sketch.replaceProject('현재 입력을 닫고 초기 설정으로 돌아갈까요? 저장된 기록은 유지됩니다.',true)){loadState(clone(D.initial))}};
window.onbeforeunload=e=>{if((dirty||Sketch.hasDraft())&&Prefs.get('confirm')){e.preventDefault();e.returnValue=''}};
let scannedRoot='',busy=false;
function setRoot(path,copyName=''){
 const field=$('rootPath');
 field.value=copyName||path;
 field.dataset.copy=copyName||field.value!==path?path:'';
 field.title=copyName?path:''
}
function currentRoot(){return $('rootPath').dataset.copy||$('rootPath').value}
function folderMessage(msg){
 $('folderMsg').hidden=!msg;$('folderMsg').textContent=msg
}
function resetOptions(){
 $('dropStatus').hidden=true;scannedRoot='';$('optionRow').hidden=true;$('doOpen').textContent=tr('목록 확인');folderMessage('')
}
function savingLabel(){$('savingLabel').textContent=$('savePath').value.trim()?tr('직접 선택'):tr('프로젝트별 자동 분리')}
async function folderAction(fn){
 if(busy)return;
 busy=true;const controls=all('#folders input,#folders button,#folders select');
 controls.forEach(x=>x.disabled=true);folderMessage('');$('doOpen').textContent=tr('확인 중…');
 try{await fn()}catch(e){folderMessage(e.message)}
 finally{busy=false;controls.forEach(x=>x.disabled=false);$('doOpen').textContent=scannedRoot?tr('열기'):tr('목록 확인')}
}
async function scan(){
 resetOptions();
 const root=currentRoot();
 if(!root)throw Error(tr('작업 폴더를 선택하거나 경로를 붙여 넣으세요.'));
 const r=await api('scan',{root});scannedRoot=root;
 optionList($('options'),r.options,'0');$('optionRow').hidden=false;
}
async function navigate(url){
 await Desk.flush();
 await Prefs.flush();await Prefs.session(true);
 if(P&&!await Sketch.replaceProject('저장하지 않은 편집이 있습니다. 내용을 버리고 폴더를 바꿀까요?'))return;
 dirty=false;location.assign(languageURL(url,LANGUAGE_CHOICE))
}
function showFolderOptions(){
 if($('folders').open)return;
 stop();resetOptions();setRoot(D?.root||'',D?.importName);$('savePath').value=D?.saveRoot||'';
 $('saveOptions').open=Boolean(D?.saveRoot);savingLabel();
 $('folders').showModal()
}
const startOptions=$('startOptions');
startOptions.hidden=!window.__REA_DESKTOP__;
startOptions.title=tr('작업 시작')+' · '+tr('저장 위치');
startOptions.setAttribute('aria-label',startOptions.title);
startOptions.onclick=showFolderOptions;
let pickingPath=false;
async function choosePath(mode,autoOpen=false,direct=false){
 if(pickingPath||busy)return;
 const fallback=()=>{
  browsingMovie=mode==='video';browsingSave=mode==='save';
  return listDir()
 };
 if(!window.__REA_DESKTOP__)return fallback();
 let path;
 pickingPath=true;
 try{
  path=await window.__TAURI_INTERNALS__.invoke('pick_path',{mode});
 }catch(e){
  console.warn('System picker unavailable',e);
  return fallback()
 }finally{pickingPath=false}
 return applyPickedPath(path,mode,autoOpen,direct)
}
async function applyPickedPath(path,mode,autoOpen,direct){
 if(!path){
  if(direct&&P)$('folders').close();
  return
 }
 if(mode==='save'){$('savePath').value=path;savingLabel();return}
 setRoot(path);
 return folderAction(async()=>{
  await scan();
  if(autoOpen&&$('options').length===1)await openScanned()
 })
}
$('openFolder').onclick=()=>{
 if(busy||pickingPath)return;
 showFolderOptions();
 if(window.__REA_DESKTOP__)return choosePath('project',true,true)
};
$('closeFolders').onclick=()=>$('folders').close();
$('folders').oncancel=e=>{if(busy)e.preventDefault()};
$('rootPath').oninput=()=>{delete $('rootPath').dataset.copy;$('rootPath').title='';resetOptions()};
$('savePath').oninput=savingLabel;
$('defaultSave').onclick=()=>{$('savePath').value='';savingLabel()};
let browsingSave=false, browsingMovie=false, folder='';
async function listDir(path=''){
 try{
  const d=await api('browse',{path});
  folder=d.path;
  $('where').textContent=folder;
  $('up').onclick=()=>listDir(d.parent);
  $('roots').replaceChildren(new Option('⌂',''),...d.roots.map(r=>new Option(r,r)));
  $('roots').onchange=e=>listDir(e.target.value);
  $('directories').replaceChildren(...d.folders.map(name=>button('▸  '+name,()=>listDir(folder+(folder.endsWith(d.sep)?'':d.sep)+name))));
  if(browsingMovie)for(const name of d.videos)$('directories').prepend(button('▶  '+name,()=>{
    $('browser').close();setRoot(d.path+(d.path.endsWith(d.sep)?'':d.sep)+name);
    folderAction(async()=>{await scan();await openScanned()})
  },'wfMovie'));
  $('confirmBrowse').hidden=browsingMovie;
  $('directories').scrollTop=0;
  $('browseError').textContent='';
  if(!$('browser').open)$('browser').showModal()
 }catch(e){if($('browser').open)$('browseError').textContent=e.message;else folderMessage(e.message)}
}
$('wfVideo').onclick=()=>choosePath('video',true);
$('pickRoot').onclick=()=>choosePath('folder');
$('pickSave').onclick=()=>choosePath('save');
$('cancelBrowse').onclick=()=>$('browser').close();
$('confirmBrowse').onclick=()=>{
 $('browser').close();
 if(browsingSave){$('savePath').value=folder;savingLabel()}
 else{setRoot(folder);folderAction(scan)}
};
async function quitEditor(fromWindow=false){
 const changed=dirty||Sketch.hasDraft();
 if(Prefs.get('confirm')&&(changed||!fromWindow)&&!await ask(changed?tr('저장하지 않은 편집을 버리고 종료할까요?'):tr('편집기를 종료할까요?')))return;
 stop();await Desk.flush();await Prefs.flush();await Prefs.session(true);
 if(changed){
  if(Prefs.get('confirm'))await Sketch.discardRecovery();
  else await Sketch.autosave()
 }
 await api('quit',{});dirty=false;P=null;
 document.body.replaceChildren(tag('h2',tr('종료했습니다. 이 탭을 닫아 주세요.')));
}
all('.quit').forEach(b=>b.onclick=()=>quitEditor().catch(error));
async function openScanned(){
 if(!scannedRoot||scannedRoot!==currentRoot()){await scan();return}
 const sel=$('options'), d=await api('open',{root:scannedRoot,index:Number(sel.value),label:sel.selectedOptions[0].textContent,saveRoot:$('savePath').value.trim()});
 await navigate(d.url)
}
$('doOpen').onclick=()=>folderAction(openScanned);
$('rootPath').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('doOpen').click()}};
