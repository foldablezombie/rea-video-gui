'use strict';
(()=>{
 const modal=$('folders'),zone=$('folderDrop'),status=$('dropStatus');
 const invalid='폴더를 읽지 못했습니다. 폴더 선택을 사용해 주세요.';
 const one='작업 폴더 한 개만 놓으세요.';
 const empty='이 폴더에서 VIDEO.md 또는 동영상을 찾지 못했습니다. 영상이 들어 있는 폴더를 선택하세요.';
 const video=/\.(mp4|mov|m4v|webm|mkv)$/i,image=/\.(png|jpe?g|webp)$/i;
 const show=text=>{status.textContent=text;status.hidden=false};
 const filesOf=entry=>new Promise((resolve,reject)=>entry.file(resolve,reject));
 async function children(directory){
  const reader=directory.createReader(),out=[];
  for(;;){
   const batch=await new Promise((resolve,reject)=>reader.readEntries(resolve,reject));
   if(!batch.length)return out;
   out.push(...batch.filter(item=>!item.name.startsWith('.')))
  }
 }
 // Limit traversal to recognized REA package directories and media types.
 async function collect(root){
  const found=new Map(),listing=new Map();
  const read=dir=>{
   if(!listing.has(dir))listing.set(dir,children(dir));
   return listing.get(dir)
  };
  async function at(dir,path){
   for(const part of path.split('/').filter(Boolean)){
    dir=(await read(dir)).find(x=>x.isDirectory&&x.name===part);
    if(!dir)return []
   }
   return read(dir)
  }
  async function include(dir,prefix,path,accept){
   for(const e of await at(dir,path)){
    if(e.isFile&&accept(e.name))found.set([prefix,path,e.name].filter(Boolean).join('/'),e)
   }
  }
  const has=(list,name)=>list.some(x=>x.isFile&&x.name===name);
  async function project(dir,prefix){
   const pkg=has(await at(dir,'package'),'VIDEO.md')?'package':has(await read(dir),'VIDEO.md')?'':null;
   if(pkg!==null){
    const base=path=>[pkg,path].filter(Boolean).join('/');
    await include(dir,prefix,pkg,n=>n==='VIDEO.md'||n==='breakdown.json'||video.test(n)||image.test(n)||
      /^(?:report(?:_[a-z-]+)?\.(?:html|md|pdf)|(?:review_answers|review_tasks|progress|completion)\.json|(?:metadata|analysis|timeline|storyboard|manifest|survey|summary|intent|remake_brief|recipe_options)\.(?:json|md)|README\.md|transcript\.(?:vtt|srt|txt))$/i.test(n));
    async function artifacts(rel,depth=1){
     for(const e of await at(dir,rel)){
      if(e.isDirectory&&depth<9)await artifacts(rel+'/'+e.name,depth+1);
      if(e.isFile&&/\.(?:md|json|yaml|yml|vtt|srt|log|txt|csv|jsonl|png|jpe?g|webp|gif|mp3|wav|m4a|aac|flac|ogg|opus|mp4|mov|m4v|webm|html|pdf)$/i.test(e.name)){
       found.set([prefix,rel,e.name].filter(Boolean).join('/'),e)
      }
     }
    }
    for(const path of ['video','shots','frames','survey','review','stems','sfx','moments','packaging','remake','audio','subtitles','transcript','materials','storyboard','captions','keyframes','assets'])await artifacts(base(path));
    for(const path of ['keyframes','in',base('remake/refs')])await include(dir,prefix,path,n=>image.test(n));
    await include(dir,prefix,base('video'),n=>/^(content|cast|rhythm|sound|packaging|remake|moments)\.md$/.test(n));
    await include(dir,prefix,base('video/shots'),n=>/^\d+\.md$/.test(n));
    await include(dir,prefix,base('shots'),n=>/^shot_\d+_first\.jpg$/.test(n));
    await include(dir,prefix,base('remake'),n=>n==='intent.yaml');
    await include(dir,prefix,'work',n=>n==='ref.json');
    const outputs=['out','output',...(await read(dir)).filter(e=>e.isDirectory).map(e=>e.name+'/output')];
    for(const path of outputs)await include(dir,prefix,path,n=>video.test(n)&&!/compare/i.test(n));
    return true
   }
   if(prefix&&!has(await at(dir,'output/flow'),'timeline.json'))return false;
   for(const path of ['output/flow','flow','out','output','']){
    if((await at(dir,path)).some(x=>x.isFile&&video.test(x.name))){
     await include(dir,prefix,path,n=>video.test(n)||n==='timeline.json');break
    }
   }
   return false
  }
  if(!await project(root,'')){
   for(const entry of await read(root))if(entry.isDirectory)await project(entry,entry.name)
  }
  if(!found.size)throw Error(tr(empty));
  const files=[];
  for(const path of [...found.keys()].sort())files.push([path,await filesOf(found.get(path))]);
  return files
 }
 async function importDirectory(directory){
  resetOptions();setRoot('');
  show(tr('폴더 확인 중…')+' '+directory.name);
  try{
   const files=directory.isFile?[[directory.name,await filesOf(directory)]]:await collect(directory);
   const header=new Blob([JSON.stringify({name:directory.name,files:files.map(([path,f])=>[path,f.size])})]);
   const payload=new Blob([header,...files.map(([,f])=>f)],{type:'application/octet-stream'});
   const result=await new Promise((resolve,reject)=>{
    const request=new XMLHttpRequest();
    request.open('POST','drop?header='+header.size);
    request.setRequestHeader('X-REA','local');
    request.setRequestHeader('X-REA-Language',LANGUAGE);
    request.responseType='json';
    request.upload.onprogress=e=>{
     if(e.lengthComputable)show(tr('로컬 복사 중…')+' '+Math.floor(100*e.loaded/e.total)+'% · '+directory.name)
    };
    request.onerror=request.onabort=()=>reject(Error(tr(invalid)));
    request.onload=()=>request.status===200&&request.response?.root?resolve(request.response):reject(Error(request.response?.error||tr(invalid)));
    request.send(payload)
   });
   setRoot(result.root,directory.name);
   await scan();
   show(tr('로컬 사본')+' · '+directory.name);
  }catch(e){status.hidden=true;throw e instanceof DOMException?Error(tr(invalid)):e}
 }
 const active=()=>!$('browser').open&&(modal.open||document.body.classList.contains('empty'));
 const isFile=e=>Array.from(e.dataTransfer?.types||[]).includes('Files')||e.dataTransfer?.files?.length;
 // Native drops are delivered by the Tauri window. Never read the FileList
 // or fall back to importing a copy in the desktop build.
 if(window.__REA_DESKTOP__){
  zone.querySelector('small').textContent=tr('복사 없이 원본 폴더를 엽니다. 클릭해서 선택할 수도 있습니다.');
  zone.onclick=()=>$('pickRoot').click();
  for(const type of ['dragover','drop'])document.addEventListener(type,e=>e.preventDefault());
  window.reaDrag=(state,paths=[])=>{
    if(state==='drop')AgentControl.pause();
   modal.classList.toggle('receiving',state==='enter'&&active()&&!busy);
   if(state!=='drop'||!active()||busy||pickingPath)return;
   if(!modal.open)showFolderOptions();
   resetOptions();setRoot('');
   if(paths.length!==1){folderMessage(tr(one));return}
   if(!paths[0]){folderMessage(tr(invalid));return}
   setRoot(paths[0]);
   return folderAction(async()=>{
    await scan();
    if($('options').length===1)await openScanned()
   })
  };
  return
 }
 let clear;
 function highlight(on){
  clearTimeout(clear);modal.classList.toggle('receiving',on);
  if(on)clear=setTimeout(()=>highlight(false),450)
 }
 zone.onclick=()=>$('pickRoot').click();
 for(const type of ['dragenter','dragover'])document.addEventListener(type,e=>{
  if(!active()||!isFile(e))return;
  e.preventDefault();e.dataTransfer.dropEffect=busy?'none':'copy';
  if(!busy)highlight(true)
 });
 document.addEventListener('dragleave',e=>{if(!e.relatedTarget)highlight(false)});
 document.addEventListener('drop',e=>{
  highlight(false);
  if(!active()||!isFile(e))return;
  e.preventDefault();
  if(busy)return;
  if(!modal.open)$('openFolder').click();
  // The browser revokes access to the drag data after the event handler returns.
  const items=Array.from(e.dataTransfer.items||[]).filter(x=>x.kind==='file');
  if(items.length!==1){folderMessage(tr(one));return}
  const entry=items[0].webkitGetAsEntry?.();
  if(!entry){folderMessage(tr(invalid));return}
  if(!entry.isDirectory&&!(entry.isFile&&video.test(entry.name))){folderMessage(tr(one));return}
  folderAction(()=>importDirectory(entry))
 })
})();
