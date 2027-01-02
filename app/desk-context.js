'use strict';
// The values on screen and the values in a handoff share one frame convention.
const DeskContext=(()=>{
 const L=(ko,en)=>LANGUAGE==='ko'?ko:MESSAGES[ko]||en;
 const span=({a,b})=>a+'–'+(b-1)+' f · '+secs(a).toFixed(3)+'–'+secs(b).toFixed(3)+' s';
 const stamp=v=>(v||'').replace(/^(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)(\d\d).*$/,'$1-$2-$3 $4:$5:$6');
 const media=(frame,source=false)=>{
  const clip=source||off('video')?null:at('video',frame);
  const key=source||off('video')?'source':clip?.clip||P.base;
  return {key,n:clip?frame-clip.a+(clip.offset||0):frame,name:clip?.name||D.bases[key]||key}
 };
 function records(){
  return Sketch.remix.selectedEntries().map(x=>({...x,area:x.l.a==null?x.s:x.l}))
 }
 function selected(area,ids){
  return records().filter(x=>(!ids||ids.includes(x.key))&&x.area.a<area.b&&x.area.b>area.a)
 }
 function describe({s,l,area}){
  return [l.name,Sketch.kindLabel(l.kind),l.target,l.instruction,l.replacement,
   span(area),'@ '+s.at+' f',s.reference?.name,
   ...l.commands.slice(0,8).map(c=>[Sketch.toolLabel(c.tool),c.text,c.points?.length?[c.points[0],c.points.at(-1)].map(p=>p.slice(0,2).map(Math.round).join(',')).join(' → '):''].filter(Boolean).join(' '))].filter(Boolean).join(' · ')
 }
 function summary(area,rows,sourceOnly=false,candidate=null){
  const f=area.frame,base=media(f,sourceOnly);
  const relevant=D.shots.filter(s=>s.a<area.b&&area.a<s.b);
  const clips=sourceOnly||off('video')?[]:itemsIn('video').filter(x=>crosses(area,x));
  const original=sourceOnly||base.key==='source'&&clips.every(c=>(c.clip||P.base)==='source');
  const sources=[...new Set(clips.map(x=>x.name||D.bases[x.clip||P.base]||x.clip).filter(x=>x&&x!==base.name))];
  const result=[L('현재 기준 영상','Current footage')+' · '+base.name+' · '+base.n+' f',
   ...(sources.length?[L('구간 내 다른 영상','Other footage in range')+' · '+sources.join(', ')]:[]),
   L('원본 컷 번호','Source shots')+' · '+relevant.slice(0,80).map(s=>s.id).join(', ')];
  if(candidate)result.push(L('검수 대상은 후보 영상 또는 이미지입니다. 원본 컷 번호는 시간 참조용입니다.','Review the candidate. Source shot numbers are timing references only.'));
  else if(original)result.push(L('원본 분석','Source analysis'),...relevant.slice(0,12).map(s=>['CUT '+s.id,s.seen||s.title,s.camera].filter(Boolean).join(' · ').slice(0,450)));
  else result.push(L('원본 컷 번호는 시간 참조용입니다. 편집본의 모습은 첨부 화면에서만 확인하세요.','Source shot IDs are timing references. Use the attached image for edited content.'));
  if(rows.length)result.push(L('선택한 수정','Selected edits'),...rows.map(describe));
  return result.join('\n')
 }
 function imageURL(key,n){return 'sketch-frame?key='+encodeURIComponent(key)+'&n='+n}
 async function render(area,rows,sourceOnly,candidate){
  const frame=area.frame;
  const current=media(frame,sourceOnly);
  const same=sourceOnly?[]:rows.filter(x=>x.s.at===frame);
  const sketch=same[0]?.s,ref=sketch?.reference;
  const item=candidate?{key:candidate.key,n:frame-candidate.a,name:candidate.name}:
   ref?{key:ref.key,n:frame+(ref.offset||0),name:ref.name}:current;
  const src=candidate?.lane==='key'?url(item.key):sketch?.original?url(sketch.original):imageURL(item.key,item.n);
  const im=new Image();im.src=src;await im.decode();
  const canvas=tag('canvas');canvas.width=im.naturalWidth;canvas.height=im.naturalHeight;
  const g=canvas.getContext('2d');g.drawImage(im,0,0);
  const visible=same.filter(x=>x.s.reference?.key===ref?.key&&(x.s.reference?.offset||0)===(ref?.offset||0));
  if(!candidate)Sketch.drawSelection(g,visible);
  return {png:canvas.toDataURL('image/png').split(',')[1],attachment:{key:item.key,n:item.n},
   label:[item.name,frame+' f',rows.length?L('표시된 수정','Visible edits')+' '+visible.length+'/'+rows.length:''].filter(Boolean).join(' · ')}
 }
 function evidence(area){
  const shots=D.shots.filter(x=>x.a<area.b&&area.a<x.b);
  const collect=fn=>[...new Set(shots.map(fn).filter(s=>typeof s==='string'&&s.trim()))].join(' · ');
  const detail=(x,...keys)=>keys.map(k=>x.detail?.[k]||x[k]).find(v=>typeof v==='string'&&v.trim());
  const cast=(P.swaps||[]).filter(x=>x.from&&x.to).map(x=>x.from+' → '+x.to).join(', ');
  const values={hook:shots[0]?.seen||shots[0]?.title,
   structure:shots.map(x=>x.seen||x.title).filter(Boolean).join(' → '),
   rhythm:shots.filter(x=>x.a>area.a).map(x=>secs(x.a).toFixed(3)+' s').join(' · '),
   palette:collect(x=>detail(x,'palette','colors')),
   motion:collect(x=>detail(x,'action','subject_motion','motion')||
    (x.detail?.beats||[]).filter?.(b=>b?.time?.length&&b.time[0]>=secs(area.a)&&b.time[0]<secs(area.b)&&typeof b.what==='string'&&!['change','static','cut'].includes(b.what)).map(b=>b.what).join(' · ')),
   camera:collect(x=>detail(x,'camera')),cast,sound:collect(x=>detail(x,'sound','audio'))};
  const ids='CUT '+shots.map(x=>x.id).join(', ');
  return Object.entries(values).map(([key,value])=>{
   const section=({palette:'visual',sound:'audio'})[key]||key;
   const recipe=!value&&P.recipe?.sections?.[section];
   return {key,value:String(value||recipe||''),source:recipe?P.recipe.name||tr('레시피'):key==='cast'?tr('배역표'):ids,
    observed:!recipe&&['rhythm','cast','camera'].includes(key)}
  })
 }
 function card(el,j){
  const task=j.bounds||j.task||j,frame=Number.isInteger(j.frame)?j.frame:task.a;
  el.append(tag('small',span(task),'deskTime'));
  const image=tag('img');image.loading='lazy';image.alt='';image.src=imageURL('source',frame);
  image.title=L('원본 프레임','Source frame')+' · '+frame+' f';image.onerror=()=>image.remove();
  const meta=tag('small',[stamp(j.version),String(j.id).slice(0,8)].filter(Boolean).join(' · '));
  el.classList.add('deskCard');el.prepend(image);
  const description=(task.text||'').trim();
  if(description&&description!==task.title){const desc=tag('span',description,'deskExcerpt');desc.title=description;el.append(desc)}
  el.append(meta);el.title=[task.title,description,span(task),j.version,j.id].filter(Boolean).join('\n')
 }
 return {media,records,selected,describe,span,stamp,summary,render,evidence,card}
})();
