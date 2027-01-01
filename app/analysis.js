'use strict';
// The viewer is read-only. A request ID and a package-relative name are the only media locators.
const Analysis=(()=>{
 const L=(k,e)=>LANGUAGE==='ko'?k:MESSAGES[k]||e;
 const dlg=tag('dialog');dlg.id='analysisViewer';
 dlg.setAttribute('aria-labelledby','analysisTitle');document.body.append(dlg);
 const bytes=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.ceil(n/1024))+' KB';
 const formats={image:L('이미지','Images'),video:tr('영상'),audio:L('음원','Audio'),text:L('문서','Documents'),html:'HTML',pdf:'PDF'};
 const names={['report_'+LANGUAGE+'.md']:L('한국어 보고서','Report · '+LANGUAGE),'report.html':L('전체 보고서','Report'),'report.md':L('보고서 원문','Report text'),
  'VIDEO.md':L('분석 요약','Overview'),'breakdown.json':L('전체 분석 데이터','Breakdown'),
  'storyboard.jpg':L('스토리보드','Storyboard'),'audio.png':L('음향 분석','Audio chart'),
  'video/timeline.md':L('타임라인','Timeline'),'video/cast.md':tr('배역표'),'video/content.md':L('이야기','Story'),
  'video/rhythm.md':tr('편집 리듬'),'video/sound.md':L('음향','Sound'),'video/look.md':L('화면 연출','Visuals'),
  'video/remake.md':L('리메이크 계획','Remake plan'),'review_answers.json':L('컷별 검토','Shot review')};
 let token=0;
 dlg.onclose=()=>{token++;dlg.replaceChildren()};
 async function open(id='',apply=null){
  const call=(op,params={})=>api('analysis-data',{op,id,...params});
  const r=await call('list');
  const title=tag('h2',L('분석 결과','Analysis files'));title.id='analysisTitle';
  const head=tag('div',undefined,'row avHead'),close=button('×',()=>dlg.close());
  close.setAttribute('aria-label',tr('닫기'));
  const status=tag('b',r.full?(r.verified?L('전체 분석 확인','Complete'):L('기존 분석 패키지','Existing package')):L('일부 자료만 있음','Partial package'),r.full?'avGood':'avWarn');
  const summary=tag('span',r.shots+' '+tr('컷')+' · '+r.files.length+' '+L('파일','files')+' · '+bytes(r.bytes),'grow');
  head.append(title,status,summary,close);
  const details=tag('details'),caption=tag('summary',L('검토 기록','Review evidence')+' '+r.reviewed+' / '+r.shots+'  ·  '+L('파일 점검','Check files'));
  details.append(caption);
  if(!r.verified)details.append(tag('p',L('완료 확인서가 없는 기존 패키지입니다.','This package has no completion receipt.')));
  if(r.notes)details.append(tag('p',r.notes));
  if(r.missing.length)details.append(tag('p',L('누락된 기본 자료','Missing standard files')+' · '+r.missing.join(', '),'avWarn'));
  if(r.optional.length)details.append(tag('p',L('영상과 환경에 따라 생략되는 자료','Conditional outputs not found')+' · '+r.optional.join(', ')));
  details.append(tag('small',r.folder));
  const layout=tag('div',undefined,'avLayout'),rail=tag('div',undefined,'avRail'),list=tag('div',undefined,'avList');
  const search=tag('input'),filter=tag('select'),viewer=tag('div',undefined,'avViewer'),doc=tag('div',undefined,'avDoc');
  const path=tag('strong'),msg=tag('small','','grow');
  search.type='search';search.placeholder=L('파일명 검색','Search files');search.setAttribute('aria-label',search.placeholder);
  filter.setAttribute('aria-label',L('자료 종류','Type'));
  filter.add(new Option(L('모든 자료','All files'),''));
  for(const [kind,label] of Object.entries(formats)){
   const n=r.files.filter(x=>x.kind===kind).length;
   if(n)filter.add(new Option(label+' · '+n,kind))
  }
  rail.append(search,filter,list);viewer.append(path,doc);layout.append(rail,viewer);
  const footer=tag('div',undefined,'row avFooter');
  const zip=button(L('분석 ZIP 저장','Save analysis ZIP'),async()=>{
   zip.disabled=true;msg.textContent=L('저장 중…','Saving…');
   try{
    const result=await call('export');
    msg.textContent=result.path;
    location.onclick=()=>copy(result.path);
    location.textContent=L('ZIP 경로 복사','Copy ZIP path')
   }catch(e){msg.textContent=e.message}finally{zip.disabled=false}
  });
  const location=button(L('폴더 경로 복사','Copy folder path'),()=>copy(r.folder));
  msg.textContent=L('ZIP에는 원본 영상과 실행 파일을 제외한 분석 자료가 들어갑니다.','The ZIP contains analysis files, excluding source video and executables.');
  footer.append(msg,location,zip);
  if(apply)footer.append(button(r.full?L('분석 적용','Load analysis'):L('일부 결과 적용','Load partial results'),()=>{
   dlg.close();apply()
  },'primary'));
  dlg.replaceChildren(head,details,layout,footer);dlg.showModal();
  const order=Object.keys(names),rank=x=>order.includes(x.name)?order.indexOf(x.name):order.length;
  const files=r.files.sort((a,b)=>rank(a)-rank(b));
  let current='';
  function display(file,offset=0){
   const ticket=++token;
   current=file.name;
   for(const b of list.children)b.classList.toggle('active',b.dataset.path===current);
   path.textContent=current+' · '+bytes(file.size);
   doc.replaceChildren();doc.scrollTop=0;
   if(['image','video','audio'].includes(file.kind)){
    const media=tag(file.kind==='image'?'img':file.kind);
    media.controls=true;media.alt=current;
    media.onerror=()=>doc.replaceChildren(tag('p',L('미리보기 불가 · ZIP에서 원본을 확인하세요.','Preview unavailable. See the original in the ZIP.')));
    media.src='analysis-media?'+new URLSearchParams({id,name:current});
    doc.append(media);return
   }
   if(file.kind==='pdf'){doc.append(tag('p',L('PDF는 ZIP에 포함됩니다.','The PDF is included in the ZIP.')));return}
   const name=current;
   doc.append(tag('p',L('불러오는 중','Loading…')));
   call('preview',{name,offset}).then(result=>{
    if(ticket!==token)return;
    const pane=tag(file.kind==='html'?'article':'pre');
    // The server retains just the text and a fixed set of structural tags, with no attributes.
    if(file.kind==='html')pane.innerHTML=result.text;
    else pane.textContent=result.text;
    doc.replaceChildren(pane);
    if(result.more!==null)doc.append(button(L('다음 부분 읽기','Read next part'),()=>display(file,result.more)));
    if(offset)doc.append(button(L('처음으로','Start'),()=>display(file)))
   }).catch(e=>{if(ticket===token)doc.textContent=e.message})
  }
  function refresh(){
   const term=search.value.toLowerCase().trim();
   const matched=files.filter(f=>(!filter.value||f.kind===filter.value)&&[f.name,names[f.name]||''].join(' ').toLowerCase().includes(term));
   list.replaceChildren();let start=0;
   function more(){
    const end=Math.min(start+120,matched.length);
    for(;start<end;start++){
     const f=matched[start],b=button(names[f.name]||f.name,()=>display(f));
     b.dataset.path=f.name;b.title=f.name;b.classList.toggle('active',f.name===current);
     if(names[f.name])b.append(tag('small',f.name));
     list.append(b)
    }
    if(end<matched.length){
     const next=button(L('더 보기','More'),()=>{next.remove();more()});list.append(next)
    }
   }
   more();
   if(matched.length)display(matched[0]);
   else{token++;doc.replaceChildren();path.textContent=L('일치하는 자료가 없습니다.','No matching files.')}
  }
  search.oninput=refresh;filter.onchange=refresh;refresh()
 }
 function contextText(info,issues=[]){
  const status={complete:'전체 분석 확인',partial:'일부 자료만 있음',unverified:'완료 미확인',invalid:'분석 자료 확인 필요',unlinked:'연결된 분석 없음'};
  const lines=[tr('분석')+' · '+tr(status[info.status]||status.invalid)];
  if(info.shotCount)lines.push(tr('검토 기록')+' '+info.reviewed+' / '+info.shotCount);
  if(info.shotCount&&!info.verified&&info.status!=='unverified')lines.push(tr('완료 미확인'));
  if(info.shots?.length)lines.push(tr('컷')+' '+info.shots.slice(0,6).map(s=>s.id).join(', ')+(info.shots.length>6?'…':''));
  if(issues.some(x=>x.code==='unnamedTarget'))lines.push(tr('대상 미지정'));
  if(issues.some(x=>x.code==='unclearInstruction'))lines.push(tr('수정 지시를 구체적으로 적어 주세요.'));
  return lines.join(' · ')
 }
 function showContext(data){
  const box=$('itemContext'),info=data.analysisContext;
  box.hidden=!info;
  if(!info)return;
  const issues=data.clarifications||[];
  box.classList.toggle('rvWarning',info.status!=='complete'||!!issues.length);
  box.textContent=contextText(info,issues);
  box.title=(info.missing||[]).join('\n')
 }
 return {open,showContext,contextText}
})();
