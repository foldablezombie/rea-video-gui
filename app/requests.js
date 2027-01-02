'use strict';
// Copy only after a user has reviewed the exact, server-generated selection.
const Requests=(()=>{
 let generation=0;
 const labels={action:'동작',prop:'소품',cast:'배역',sound:'효과음',voice:'대사',key:'키프레임',audio:'음원',video:'편집 영상',note:'연출',frame:'기준 영상'};
 function describe(v,kinds){
  if(!v)return '—';
  const kind=tr(kinds[v.kind]?.[0]||labels[v.kind]||'');
  if(v.candidate)return [v.title,tr(({approve:'승인',reject:'반려',restore:'복원'})[v.kind]),v.reason].filter(Boolean).join(' · ');
  if(v.kind)return [kind,drawingHint(v),v.target,v.replacement&&"→ "+v.replacement,v.text].filter(Boolean).join(' · ');
  const omit=['a','b','start','end','units'];
  return Object.entries(v).filter(([k])=>!omit.includes(k)&&!k.endsWith('_path'))
     .map(([k,x])=>tr(labels[k]||k)+' '+(typeof x==='object'?JSON.stringify(x):x)).join(' · ')||'—'
 }
 function when(v){
  return v?.start==null?'':[v.start+'–'+v.end+' s',(v.units||[]).join(', '),v.base,v.frame==null?'':v.frame+' f'].filter(Boolean).join(' · ')
 }
 async function load(ver,stage,kinds,stages,compose){
  const gen=++generation,rows=$('itemRows'),selected=$('itemSelected'),allBtn=$('itemAll');
  rows.textContent='…';selected.disabled=allBtn.disabled=true;$('itemCount').textContent='';
  let list;
  try{list=await api('change-items?id='+encodeURIComponent(ver)+'&stage='+encodeURIComponent(stage))}
  catch(e){if(gen===generation)rows.textContent=e.message;return}
  if(gen!==generation)return;
  const checks=[],values=()=>checks.flatMap((b,i)=>b.checked?[i]:[]);
  function count(){
   const n=values().length;selected.disabled=!n;allBtn.disabled=!list.length;allBtn.textContent=tr(n&&n===list.length?'선택 해제':'전체 선택');
   $('itemCount').textContent=n+' / '+list.length
  }
  async function review(indices){
   if(!indices.length||gen!==generation)return;
   if(dirty)return showText(tr('변경 내역'),tr('먼저 버전 저장을 눌러 주세요.'));
   const modal=$('itemReview'),field=$('itemPrompt'),confirm=$('itemConfirm'),images=$('itemImages'),status=$('itemMessage');
   $('rmMeta')?.remove();$('rmBrief').hidden=true;$('rmTechnical').querySelector('summary').textContent=tr('복사 미리보기');$('rmTechnical').open=true;$('rmTechnical').hidden=false;
   const template=$('requestText').value.trim();
   $('itemDelta').hidden=true;$('itemContext').hidden=true;$('itemFlags').hidden=true;field.value='';status.textContent='…';confirm.disabled=true;images.replaceChildren();modal.showModal();
   try{
    const {path,data}=await api('select-changes',{version:ver,stage,indices});
    if(!modal.open||gen!==generation)return;
    Analysis.showContext(data);previews(data,path,images);
    const lines=[];
    indices.forEach((i,j)=>{
     const r=list[i],v=r.after||r.before;
     if(j<3){
      const brief=describe(v,kinds);
      lines.push([r.op,when(v),brief.length>150?brief.slice(0,150)+'…':brief].filter(Boolean).join(' · '))
     }
     for(const s of [r.before,r.after])if(s?.image){
      const im=tag('img');im.src=url(s.image);im.alt=describe(s,kinds);im.title=im.alt;images.append(im)
     }
    });
    field.value=compose(data.units,path,lines.join('\n'));field.scrollTop=0;
    status.textContent=indices.length+' / '+list.length;confirm.disabled=false;
    confirm.onclick=async()=>{
     if(!field.value.trim()||dirty||gen!==generation)return;
     try{await navigator.clipboard.writeText(field.value)}
     catch{showText(tr('텍스트를 복사하세요.'),field.value);return}
     await Workflow.track(data,path,field.value);
     modal.close();$('requestStatus').textContent=tr('복사했습니다.')+' · '+indices.length;
     if($('requestText').dataset.edited==='1'&&template!==D.requests[stage]){
      try{await api('request-template',{stage,text:template});D.requests[stage]=template}
      catch(e){error(e)}
     }
    }
   }catch(e){status.textContent=e.message}
  }
  rows.replaceChildren(...list.map((r,i)=>{
   const line=tag('div',undefined,'itemRow'),label=tag('label'),box=tag('input'),summary=tag('div');
   box.type='checkbox';box.onchange=count;checks.push(box);
   const v=r.after||r.before;
   summary.append(tag('b',describe(v,kinds)),tag('small',[tr(stages[r.stage]),r.op,when(v)].filter(Boolean).join(' · ')));
   if(v.image){const im=tag('img');im.src=url(v.image);im.loading='lazy';label.append(box,im,summary)}
   else label.append(box,summary);
   line.append(label);return line
  }));
  selected.onclick=()=>review(values());allBtn.onclick=()=>{const on=checks.some(b=>!b.checked);for(const b of checks)b.checked=on;count()};count()
 }
 $('itemReview').addEventListener('close',()=>{$('deskSend').hidden=true});
 $('itemClose').onclick=()=>$('itemReview').close();
 function previews(data,path,images){
  const token=path.split(/[\\/]/).at(-2);
  for(const row of data.changes)for(const side of [row.after,row.before]){
   if(!side?.preview)continue;
   const name=side.preview.split(/[\\/]/).pop(),im=tag('img');
   im.className='selectionPreview';im.loading=images.childElementCount?'lazy':'eager';
   im.alt=im.title=[tr('선택 영역 미리보기'),side.layer?.target,side.layer?.replacement].filter(Boolean).join(' · ');
   im.src='selection-preview?'+new URLSearchParams({version:data.version,token,name});
   im.onclick=()=>zoom(im.src,im.title);
   images.append(im)
  }
 }
 return {load,previews,cancel(){generation++}}
})();
