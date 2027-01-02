'use strict';
// File handoff and optional read-only discussion.
const Workflow=(()=>{
 const dialog=$('wfDialog'),body=$('wfBody'),bar=$('wfBar');
 const ko=LANGUAGE==='ko', L=(k,e)=>ko?k:(MESSAGES[k]||e);
 const names=[L('영상 열기','Open video'),L('영상 이해하기','Understand'),L('바꿀 부분 지정','Choose edits'),L('제작하기','Produce'),L('결과 비교','Compare'),L('완성하기','Export')];
 const labels={analysis:L('원본 분석','Source analysis'),plan:L('리메이크 계획','Remake plan'),key:tr('키프레임'),video:tr('영상')};
 const statuses={collecting:L('분석 자료 저장 중','Saving package'),partial:L('일부 결과 도착','Partial results'),invalid:L('결과 확인 필요','Check result'),prepared:L('복사 전','Prepared'),waiting:L('결과 대기','Waiting for files'),ready:L('결과 도착','Result ready'),
  failed:L('다시 요청 필요','Failed'),done:L('불러옴','Imported'),compare:tr('결과 비교'),approve:tr('승인'),reject:tr('반려'),restore:tr('복원'),
  edit:L('편집 중','Editing'),analysis:L('분석 전','Before analysis'),final:L('내보냄','Exported')};
 const modeNames={flow:'PC + Google Flow',desktop:L('PC 클라이언트에서 지정','Choose in desktop client'),manual:L('외부 결과 직접 가져오기','Import existing results')};
 const call=(op,fields={})=>api('workflow',{op,version,...fields});
 let info,env,running=false,polling=false,view='',action,epoch=0;
 const active=()=>info?.jobs.find(j=>j.id===info.active);
 const line=(...children)=>{const el=tag('div',undefined,'row');el.append(...children);return el};
 const add=(...els)=>body.append(...els);
 const text=(s,cls)=>add(tag('p',s,cls));
 function panel(title,key=''){
  view=key;body.replaceChildren();$('wfError').textContent='';$('wfTitle').textContent=title;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0
 }
 let returnToDesk=null;
 function close(){returnToDesk=null;dialog.close();view=''}
 function dismiss(){
  const back=returnToDesk;
  close();if(back)back()
 }
 async function run(fn){
  if(running)return;
  running=true;epoch++;$('wfError').textContent='';
  try{await fn()}catch(e){
   if(dialog.open)$('wfError').textContent=e.message;
   else if($('folders').open)folderMessage(e.message);
   else error(e)
  }finally{running=false}
 }
 const btn=(s,fn,primary=false)=>button(s,()=>run(fn),primary?'primary':'');
 function pickRow(label,detail,fn,selected=false){
  const el=btn(label,fn);el.className='wfPick'+(selected?' selected':'');el.append(tag('small',detail));return el
 }
 function options(values,value,fn){
  const el=tag('select');optionList(el,values,value);el.onchange=()=>run(()=>fn(el.value));return el
 }
 async function start(){
  env=await call('home');
  const recent=$('wfRecent');recent.replaceChildren();
  if(env.recent.length)recent.append(tag('small',L('최근 프로젝트 · 이어서 작업','Recent projects · Resume')));
  for(const r of env.recent){
   const row=pickRow(r.name,statuses[r.stage]||r.stage,async()=>navigate((await api('resume-project',{id:r.id,save:r.save})).url));
   row.title=r.target;recent.append(row)
  }
 }
 function configure(){
  panel(L('AI 작업 환경','Desktop setup'));
  text(L('별도 API 키 없이 요청문을 복사해 PC 앱에서 실행합니다.','Copy the request into your desktop client. No separate API key is needed.'),'wfNote');
  add(options({'Codex Desktop':'Codex Desktop','Claude Code':'Claude Code',Other:L('기타','Other')},env.client,async client=>{env=await call('client',{client});configure()}));
  text(L('이 컴퓨터의 Codex 스킬 폴더와 FFmpeg를 확인합니다. 선택한 앱 안에서 실행 가능한지는 해당 앱에서 확인하세요.','Checks the local Codex skills directory and FFmpeg. Verify availability inside your chosen client.'));
  const missing=[];
  for(const [name,ok] of Object.entries(env.skills)){
   add(line(tag('b',(ok?'✓ ':'○ ')+name,'grow'),tag('small',ok?L('발견','Found'):L('확인 필요','Check'))));
   if(!ok)missing.push(name)
  }
  if(missing.length)add(btn(L('설치 요청문 복사','Copy setup request'),()=>copy(L('이 PC에서 다음 도구를 확인하고 공식 출처와 설치 위치를 알려 주세요. 설치 전 확인을 받고 API 키나 유료 서비스를 사용하지 마세요. ','Check these tools locally. Verify their official sources and installation locations, ask before installing and do not use paid services or API keys. ')+missing.join(', '))));
  add(line(btn(L('다시 확인','Check again'),async()=>{await start();configure()}),btn(L('설정 완료','Done'),close,true)))
 }
 function progress(){
  if(!info||!P)return;
  const j=active(),final=info.final&&!dirty&&!Sketch.hasDraft(),hasAnalysis=D.kind==='REA Video';
  let i=hasAnalysis?2:1,desc=hasAnalysis?D.shots.length+' '+tr('컷'):L('아직 장면을 분석하지 않았습니다.','Scenes have not been analyzed.');
  let label=hasAnalysis?L('리메이크 설정','Remake setup'):L('분석 요청 준비','Prepare analysis');
  action=hasAnalysis?setup:source;
  if((hasAnalysis&&Object.keys(D.bases).length>1)||P.sketches.length||Sketch.hasDraft()||P.review?.tasks?.length){
   i=3;desc=D.bases[P.base];label=L('수정 요청 준비','Prepare edits');action=production
  }
  if(j){
   i=({analysis:1,plan:2,key:3,video:3})[j.kind];
   desc=labels[j.kind]+' · '+statuses[j.status];
   label=tr('작업 상세');action=()=>details(j);
   if(j.kind==='analysis'&&['ready','partial'].includes(j.status)){
    label=L('분석 결과 확인','Review analysis');action=()=>inspect(j)
   }else if(['ready','compare'].includes(j.status)){
    if(i===3)i=4;
    label=j.kind==='analysis'?L('분석 적용','Load analysis'):j.kind==='plan'?L('계획 검토','Review plan'):tr('결과 비교');
    action=()=>receive(j)
   }else if(j.status==='done'){
    i=j.kind==='analysis'?2:3;label=i===2?names[2]:L('키프레임 준비','Prepare keyframe');action=i===2?setup:production
   }else if(j.status==='approve'){
    i=j.kind==='key'?3:5;label=i===3?L('영상 요청 준비','Prepare video'):L('내보내기 검토','Review export');
    action=i===3?()=>prepare('video',{parent:j.id}):finish
   }else if(['failed','reject','restore'].includes(j.status)){label=L('다시 요청','Retry')}
  }
  if(final&&!j){i=5;desc=statuses.final;label=L('완성본 보기','View export');action=finish}
  // The job status lives on the right. The current step describes the open editor.
  if(Sketch.active())i=2;
  const steps=$('wfSteps');
  const marker=[i,j?.status,Sketch.active()].join('-');
  if(steps.dataset.step!==marker){
   steps.dataset.step=marker;
   steps.replaceChildren(...names.map((title,n)=>{
    const fn=[()=>$('openFolder').click(),source,setup,production,review,finish][n];
    const b=btn('',fn);
    const pending=!Sketch.active()&&n===i&&['waiting','collecting'].includes(j?.status);
    const past=n<i&&(n!==1||hasAnalysis);
    b.title=title;b.setAttribute('aria-label',title);
    if(n===i)b.setAttribute('aria-current','step');
    b.className=pending?'pending':past?'past':'';
    b.append(tag('b',pending?'◷':past?'✓':String(n+1)),tag('span',title));return b
   }))
  }
  $('wfHint').textContent=desc;$('wfHint').classList.toggle('pending',j?.status==='waiting');
  $('wfNext').textContent=label
 }
 async function sync(op='init',fields={}){
  info=await call(op,fields);progress();Review.refreshJobs()
 }
 async function poll(){
  if(!P||running||polling||document.hidden||!info)return;
  if(!info.jobs.length&&!info.final){progress();return}
  polling=true;const token=epoch;
  try{
   const data=await call('poll');
   if(token!==epoch)return;
   const before=active()?.status;
   const changed=info.jobs.length!==data.jobs.length||info.jobs.some((j,i)=>j.status!==data.jobs[i].status||j.id!==data.jobs[i].id)||info.active!==data.active;
   info=data;progress();
   if(changed)Review.refreshJobs();
   if(view==='jobs'&&dialog.open)for(const el of body.querySelectorAll('[data-job]')){
    const job=info.jobs.find(x=>x.id===el.dataset.job);
    if(job)el.querySelector('small').textContent=statuses[job.status]
   }
   if(before!==active()?.status){
    if(view==='detail'&&dialog.open&&active())details(active());
    if(active()?.status==='partial')notify(L('일부 결과 도착','Partial results'));
    if(active()?.status==='ready')notify(L('요청 결과가 도착했습니다. 검토 후 적용하세요.','Result received. Review before applying.'))
   }
  }catch(e){$('wfHint').textContent=e.message}finally{polling=false}
 }
 function source(){
  panel(labels.analysis);
  text(info.source);
  if(D.kind==='REA Video'){
   const evidence=tag('p',D.shots.length+' '+tr('컷')+' · '+tr(D.kind),'wfNote');
   add(evidence);
   call('analysis-status').then(result=>{
    if(!evidence.isConnected)return;
    evidence.textContent=Analysis.contextText(result);
    if(result.missing?.length)evidence.textContent+=' · '+tr('누락된 기본 자료')+' '+result.missingCount;
    evidence.classList.toggle('rvWarning',result.status!=='complete')
   }).catch(()=>{evidence.textContent=tr('분석 자료 확인 필요')});
   add(btn(L('전체 분석 자료 보기','Explore analysis'),()=>Analysis.open(),true),
       btn(names[2],setup),btn(L('타임라인 보기','View timeline'),close));
   if(info.linked)add(btn(L('전체 분석 다시 요청','Request a fresh analysis'),()=>prepare('analysis')));
   return
  }
  text(L('PC 에이전트에 REA Video 형식의 전체 분석과 직접 검토를 요청합니다. 보고서와 근거 자료는 프로젝트에 함께 보관됩니다.','Ask your desktop agent for a complete REA Video analysis and direct review. Reports and evidence stay in this project.'),'wfNote');
  const pending=active();
  if(pending?.kind==='analysis'&&pending.status!=='done'){
   add(btn(statuses[pending.status]+' · '+tr('작업 상세'),()=>details(pending),true));return
  }
  add(btn(L('분석 요청문 만들기','Create analysis request'),()=>prepare('analysis'),true),
      btn(L('기존 분석 폴더 연결','Link an existing analysis'),()=>link()),
      btn(L('분석 없이 직접 편집','Edit without analysis'),close),btn(L('AI 작업 환경','Desktop setup'),configure))
 }
 function link(j){
  panel(L('분석 폴더 연결','Link analysis'));
  text(L('VIDEO.md 또는 package/VIDEO.md가 있는 폴더 경로를 입력하세요. 원본이 같은지 확인합니다.','Enter the folder containing VIDEO.md or package/VIDEO.md. The original must match.'));
  const path=tag('input');path.placeholder=L('폴더 경로','Folder path');
  add(path,btn(L('연결하기','Link'),async()=>{
   const folder=path.value.trim();if(!folder)return;
   if(!j){if(!await checkpoint())return;await sync('prepare',{kind:'analysis'});j=active()}
   await receive(j,folder)
  },true))
 }
 function setup(){
  panel(names[2]);
  text(L('유지할 항목은 그대로 두세요. 바꾸고 싶은 요소와 배역만 정하면 됩니다.','Keep the defaults for everything you want to preserve. Specify changes and cast replacements only.'),'wfNote');
  const goals=tag('textarea');goals.maxLength=16000;goals.value=P.memo;goals.placeholder=L('예시 · 캐릭터를 바꾸고 배경은 두피살롱으로','Example · Change the cast and set the story in a salon.');
  goals.oninput=()=>{P.memo=goals.value;change(true)};
  const page=id=>{close();document.querySelector('button[data-page="'+id+'"]').click()};
  const changed=Object.keys(P.rules).filter(k=>P.rules[k].mode!=='유지');
  text(L('① 어떤 리메이크를 원하세요?','① What would you like to change?'));
  add(goals,pickRow('② '+tr('전체 설정'),changed.map(tr).join(', ')||tr('유지'),()=>page('general')),
   pickRow('③ '+tr('배역표'),String(P.swaps.filter(isCastPair).length)+' · '+tr('교체 적용'),()=>page('cast')));
  text(L('설정과 배역은 이 프로젝트에 저장되며 다음 요청에도 사용됩니다.','Settings and cast are saved with this project and reused on future requests.'));
  add(btn(L('리메이크 계획 요청 준비','Prepare remake plan'),()=>prepare('plan'),true),btn(L('계획을 건너뛰고 제작','Skip plan and continue'),production))
 }
 function production(){
  panel(names[3]);
  add(options(modeNames,info.mode,async mode=>{await sync('mode',{mode});production()}));
  text(L('외부 API 호출 없음 · 업로드와 크레딧 사용은 PC 앱에서 별도 확인하세요.','No API calls. Confirm uploads and credit use separately in the desktop app.'));
  if(info.mode==='manual'){add(btn(tr('요청과 결과'),review,true));return}
  if(P.swaps.some(x=>!x.from.trim()&&x.to.trim()))text(tr('원본 배역이 없어 교체 요청에서 제외됩니다.'),'wfNote');
  const current=active();
  if(current?.kind==='key'&&current.status==='approve')add(btn(L('승인한 키프레임으로 영상 요청','Request video from approved frame'),()=>prepare('video',{parent:current.id}),true));
  const layers=Review.cards(),range=Sketch.remix.requestScope();
  if(!range){text(tr('구간 충돌'));return}
  if(Sketch.active()&&!layers.length)text(L('체크한 표시가 없어 문장만 전달됩니다. 전달할 표시를 체크하거나 직접 지시를 입력하세요.','No checked marks. Select marks or enter a text-only direction.'));
  const instructions=tag('textarea');instructions.maxLength=4000;
  instructions.placeholder=L('예시 · 과자를 거품으로 교체하고 두피를 마사지해 주세요.','Example · Replace the snack with foam and massage the scalp.');
  text(L('선택 구간','Range')+' · '+rangeLabel(range)+'  /  '+L('선택한 표시','Selected marks')+' '+layers.length,'wfNote');
  add(instructions);
  const task=(id,full=false)=>{
   const area=full?{a:0,b:N}:range;
   const text=instructions.value.trim();
   if(!id&&!full&&!layers.length&&!text)throw Error(L('수정 내용을 입력하거나 스케치 항목을 체크하세요.','Describe a change or check one or more sketch layers.'));
   return prepare('key',{task:id,text,scope:{a:area.a,b:area.b},layers:full||id?[]:layers,frame:clamp(head,area.a,area.b-1),title:text.slice(0,120)||D.name.slice(0,140)})
  };
  add(btn(L('선택 구간 · 키프레임 요청 준비','Prepare selected edits'),()=>task(null),true));
  if(!layers.length)add(btn(L('전체 영상 · 대표 키프레임 요청','Request one frame for the full project'),()=>task(null,true)));
  if(P.review?.tasks.length){
   text(L('저장한 요청으로 제작 · 아래 항목은 각각의 저장된 지시와 구간을 사용합니다.','Use an existing request with its own saved instructions and range.'));
   for(const t of P.review.tasks)add(pickRow(t.title,rangeLabel(t),()=>task(t.id)))
  }
  add(btn(L('고급 제작 설정 · 모델과 레시피','Advanced · Models and recipes'),()=>{close();document.querySelector('[data-page="production"]').click()}))
 }
 async function checkpoint(){
  if(Sketch.active()&&!await Sketch.finish(false))return false;
  if((dirty||!version)&&!await $('save').onclick()){
   if(dialog.open)$('wfError').textContent=$('alert').textContent||tr('먼저 버전 저장을 눌러 주세요.');
   return false
  }
  return !dirty&&!Sketch.hasDraft()
 }
 async function prepare(kind,fields={}){
  if(!await checkpoint())return;
  await sync('prepare',{kind,...fields});details(active())
 }
 function promptFor(j){
  const step=j.kind==='analysis'||j.kind==='plan'?'setup':j.kind==='video'?'media':j.task.layers.length?'sketch':'keyframes';
  const params={project:D.name,stage:labels[j.kind],version:j.version,units:j.units?.join(', ')||'—'};
  const custom=(D.requests?.[step]||'').replace(/\{(project|stage|units|version)\}/g,(_,k)=>params[k]);
  const task={
   analysis:L('REA Video 형식으로 원본 전체를 분석하고 직접 검토한 결과까지 반영하세요.','Deliver a full REA Video analysis incorporating direct review.'),
   plan:L('기존 분석을 활용해 리메이크 계획과 제작 제안만 작성하세요.','Use the existing analysis to prepare a remake plan and production brief only.'),
   key:L('지정한 키프레임을 준비하고 영상 제작 전에 멈추세요.','Prepare the requested keyframe and stop before video production.'),
   video:L('승인된 키프레임으로 요청 구간만 제작하고 조립·검수 결과를 보존하세요.','Use the approved keyframe for the requested interval only. Keep assembly and QA results.')
  };
  const report=j.delivery&&!['en','zh'].includes(LANGUAGE)?
   L('원본 보고서를 보존하고 report_ko.md를 추가하세요.','Retain original reports and add report_'+LANGUAGE+'.md in '+LANGUAGE+'.'):'';
  // Older immutable jobs may not describe their return format or failure handling.
  const legacy=j.contract>=3?[]:[
   !j.contract&&j.kind==='plan'?'rea.plan/1 JSON · requests [{title,text,a,b}] · [a,b)':'',
   j.kind==='video'?(j.task.b-j.task.a)+' frames · '+fps+' fps':'',
   j.kind==='video'&&j.mode==='flow'?'Google Flow · browser only':'',
   L('실패 사유는 요청 파일 옆 error.txt에 남기세요.','Write failures to error.txt beside the request.')];
  return [task[j.kind],Prefs.prompt(step,custom),custom,report,...legacy,j.kind==='analysis'?'':Desk.rules(),j.path].filter(Boolean).join('\n')
 }
 async function inspect(j){
  await Analysis.open(j.id,j.status==='done'?null:()=>run(()=>receive(j,'',j.status==='partial')))
 }
 function details(j){
  panel(labels[j.kind]+' · '+j.id.slice(0,8),'detail');
  text(statuses[j.status]+'  ·  '+DeskContext.span(j.task),'wfNote');
  if(j.analysisStatus)text(Analysis.contextText(j.analysisStatus,j.clarifications),'wfNote');
  if(j.kind==='analysis'&&['done','ready','partial'].includes(j.status)){
   add(btn(L('전체 분석 자료 보기','Explore analysis'),()=>inspect(j),j.status!=='done'))
  }else if(j.status==='ready'||j.status==='compare')add(btn(j.kind==='analysis'?L('분석 적용','Load analysis'):j.kind==='plan'?L('계획 검토','Review plan'):tr('결과 비교'),()=>receive(j),true));
  if(j.status==='done')add(btn(j.kind==='analysis'?names[2]:names[3],j.kind==='analysis'?setup:production,true));
  if(j.status==='approve')add(btn(j.kind==='key'?L('승인본으로 영상 요청','Use approved frame'):names[5],j.kind==='key'?()=>prepare('video',{parent:j.id}):finish,true));
  if(j.warnings?.length)text(Review.warnings(j.warnings).join('\n'));
  if(j.candidate&&!['compare','ready'].includes(j.status))add(btn(tr('결과 비교'),()=>receive(j)));
  if(j.status==='collecting')text(L('VIDEO.md가 도착했습니다. 모든 파일 저장과 검토가 끝나면 complete.json을 확인합니다.','VIDEO.md received. Waiting for the final complete.json after review.'));
  if(j.status==='invalid')text(j.selectionKey?L('요청과 현재 편집본, 반환된 PNG 크기를 확인하세요.','Check the request, current edit and PNG dimensions.'):L('요청 번호, 원본 해시, 보고서 또는 컷 자료가 맞지 않습니다. 정상 파일을 돌려받은 뒤 다시 확인하세요.','Check the request ID, source hash, reports and shot files. Retry after correcting the package.'));
  if(j.status==='partial')text(L('검토 기록이나 기본 자료가 일부 누락됐습니다. 자료 목록을 확인한 뒤 부분 적용하거나 다시 요청하세요.','Some standard files or review records are missing. Inspect the package, then import partial results or retry.'));
  if(j.status==='failed')text(L('에이전트가 중단 사유를 남겼습니다.','The client reported a problem.')+' '+j.path.replace(/request\.json$/,'error.txt'));
  if(['prepared','waiting','failed','invalid','collecting'].includes(j.status)){
   if(j.version!==version)text(L('이전 요청','Previous request')+' '+j.version+' · '+L('현재 버전','Current version')+' '+version+' · '+L('현재 편집본을 사용하려면 새 번호로 재요청하세요.','Retry with a new ID to use the current edit.'),'wfNote');
   const area=tag('textarea');area.value=promptFor(j);area.readOnly=true;area.setAttribute('aria-label',labels[j.kind]);add(area);
   add(btn(L('AI 검토','AI review')+' · '+labels[j.kind],()=>Desk.open({thread:j.task?.id||j.id,requestVersion:j.version,frame:j.frame,role:({key:'production',video:'production',analysis:'analysis',plan:'direction'})[j.kind],text:j.version===version?area.value:j.task.text||j.task.title,area:j.task})));
   const help=L('① 요청문을 복사합니다.\n② '+env.client+'에서 이 폴더에 접근 가능한 대화에 붙여넣고 직접 전송하세요.\n③ 완료되면 이 프로젝트로 돌아오세요. 결과 파일을 자동으로 찾습니다.',
    '1. Copy the request.\n2. Paste and send it in a '+env.client+' chat with folder access.\n3. Return here when done. The result file is detected automatically.');
   text(help);
   if(j.copied)text(L('✓ 복사됨 · 전송 여부는 PC 앱에서 확인하세요.','✓ Copied · Check delivery in the desktop client.'),'wfNote');
   add(btn(j.copied?L('다시 복사','Copy again'):env.client+' · '+L('요청문 복사','Copy request'),async()=>{
    if(j.version!==version&&!await ask(L('이전 버전의 제작 요청을 복사할까요?','Copy this earlier production request?')+' '+j.version,tr('복사')))return;
    try{await navigator.clipboard.writeText(area.value)}
    catch{area.focus();area.select();throw Error(L('선택된 요청문을 직접 복사하세요.','Copy the selected request manually.'))}
    await sync('copied',{id:j.id});details(active())
   },true))
  }
  add(tag('small',j.delivery?.directory||j.output));
  const actions=line(btn(L('다시 확인','Check again'),async()=>{await sync();details(active())}));
  if(j.kind==='analysis'&&j.status!=='done')actions.append(btn(L('다른 폴더 연결','Link folder'),()=>link(j)));
  if(!['done','approve'].includes(j.status))actions.append(btn(L('새 번호로 재요청','Retry with new ID'),()=>prepare(j.kind,{parent:j.id})));
  actions.append(btn(L('작업 목록','Requests'),jobs));add(actions)
 }
 async function receive(j,folder='',allowPartial=false){
  if(j.candidate){Sketch.pauseView();close();return Review.show(j.task.id,j.candidate)}
  if(!await checkpoint())return;
  Sketch.pauseView();
  let r;
  try{r=await call('receive',{id:j.id,folder,allowPartial})}
  catch(e){
   if(!dialog.open)details(j);
   throw e
  }
  if(r.reload){close();return navigate((await api('reload-analysis',{})).url)}
  await Review.commit(r);await sync();close();await Review.show(r.task,r.candidate)
 }
 function jobs(){
  panel(L('작업 목록','Requests'),'jobs');
  if(!info.jobs.length)text(L('아직 요청이 없습니다. 상단 단계에서 작업을 시작하세요.','No requests yet. Start with a step above.'));
  for(const j of [...info.jobs].reverse()){
   const row=pickRow(labels[j.kind]+' · '+j.task.title.slice(0,36),statuses[j.status],async()=>{
   await sync('select',{id:j.id});details(active())
  },j.id===info.active);
   row.dataset.job=j.id;DeskContext.card(row,j);add(row)
  }
  add(line(btn(L('새 수정 요청','New edit'),production),btn(L('AI 작업 환경','Desktop setup'),configure),
    btn(L('편집으로 돌아가기','Back to editing'),async()=>{await sync('dismiss');close()})))
 }
 async function review(){
  const j=active();
  if(j?.kind==='analysis'&&['partial','ready'].includes(j.status))return inspect(j);
  if(j&&['ready','compare'].includes(j.status))return receive(j);
  close();
  if(Object.keys(D.bases).length>1){
   panel(names[4]);
   add(pickRow(L('버전 비교','Compare versions'),L('동기 재생 · 컷별 비교 · 스케치','Synced playback · shot comparison · sketch'),()=>{close();return Editions.open()}),
    pickRow(tr('요청과 결과'),L('가져온 결과를 검토합니다.','Review imported candidates.'),()=>{close();return $('reviewOpen').onclick()}));return
  }
  await $('reviewOpen').onclick()
 }
 function finish(){
  panel(L('최종 영상 내보내기','Export final video'));
  const pending=info.jobs.filter(j=>['ready','waiting','compare','failed','partial','invalid','collecting'].includes(j.status)).length;
  if(pending)text(L('확인할 요청','Open requests')+' · '+pending);
  text(L('현재 편집 영상과 음원을 MP4로 조립하고 검수합니다. 미승인 후보와 스케치 표시는 렌더링하지 않습니다. 키프레임 승인은 영상 교체와 별개입니다.',
    'Render and check the current video and audio tracks as MP4. Unapproved results and sketch marks are excluded. Approving a keyframe does not replace the video.'),'wfNote');
  text(D.output+'/renders/');
  if(info.final){
   const file=info.final.file;
   add(btn('▶ '+file,()=>{close();zoom('preview?key='+encodeURIComponent(file),file,true)}),
    btn(L('저장 경로 복사','Copy path'),()=>copy(D.output+'/renders/'+file)))
  }
  add(btn(tr('전체 조립 · 자동 검수'),async()=>{
   if(!await checkpoint())return;
   const v=version;close();
   const r=await render(false);
   if(!r||version!==v||dirty)return;
   await sync('finish',{file:r.file});notify(tr('저장 완료 · ')+D.output+'/renders/'+r.file)
  },true))
 }
 function guide(){
  panel(L('사용 가이드','User guide'));
  text(L('작업마다 필요한 단계만 선택하세요. 요청문은 PC 에이전트에 직접 붙여넣고, 완료되면 여기서 결과를 확인하세요.','Pick any step. Paste copied requests into your desktop assistant and return here to review its output.'),'wfNote');
  const help=[
   L('영상 파일로 시작하거나 작업 폴더를 다시 엽니다.','Start with a file or reopen a project folder.'),
   L('장면과 연출을 분석합니다. 기존 분석 폴더도 연결할 수 있습니다.','Analyze shots and direction, or link an existing analysis folder.'),
   L('바꿀 배역과 지시를 작성하고 구간은 편집 화면에 그립니다.','Specify cast and changes. Draw on the frames in the editor.'),
   L('요청문을 전달하고 키프레임을 승인한 후 영상을 요청합니다.','Send a request and approve the keyframe before requesting video.'),
   L('두 버전을 같은 시각에 재생하고 수정할 컷을 고릅니다.','Play two versions together and choose a shot to revise.'),
   L('검수하고 승인한 결과를 내보냅니다.','Review and export approved results.')];
  const steps=[()=>$('openFolder').click(),source,setup,production,()=>Editions.open(),finish];
  help.forEach((note,i)=>add(pickRow((i+1)+' · '+names[i],note,()=>{close();return steps[i]()},$('wfSteps').children[i]?.hasAttribute('aria-current'))))
 }
 async function mount(){
  $('edGuide').onclick=()=>run(guide);
  for(const [id,tab] of [['edCompare','compare'],['edAnalysis','analysis'],['edRules','rules']]){
   $(id).textContent=({compare:L('버전 비교','Compare versions'),analysis:L('분석 · 번역','Analysis & translation'),rules:L('승인 규칙','Approved rules')})[tab];
   $(id).onclick=()=>Editions.open(tab).catch(error)
  }
  $('wfClose').onclick=dismiss;$('wfClose').setAttribute('aria-label',tr('닫기'));
  dialog.oncancel=e=>{e.preventDefault();dismiss()};
  dialog.onclose=()=>{if(!dialog.open){view='';returnToDesk=null}};
  $('wfNext').onclick=()=>run(action);$('wfJobs').onclick=()=>run(jobs);
  $('wfJobs').title=L('작업 목록 · AI 작업 환경','Requests · Desktop setup');
  $('wfJobs').textContent='☰ '+L('작업','Jobs');
  document.querySelector('nav [data-page="production"]').textContent=L('고급 제작','Advanced');
  $('wfVideo').textContent=L('＋ 원본 영상으로 시작','＋ Start with video');
  $('wfFolder').textContent=L('기존 프로젝트 열기','Open project');
  $('wfFolder').onclick=()=>choosePath('folder',true);
  $('wfSetup').textContent=L('AI 작업 환경','Desktop setup');$('wfSetup').onclick=()=>run(configure);
  $('wfSample').textContent=L('샘플로 체험하기','Try sample');
  $('wfSample').onclick=()=>run(async()=>navigate((await api('sample-project',{})).url));
  $('folderTitle').textContent=L('작업 시작','Get started');
  $('folderDrop').querySelector('strong').textContent=L('영상 파일이나 프로젝트 폴더를 놓으세요','Drop a video or project folder');
  if(window.__REA_DESKTOP__)$('folderDrop').querySelector('small').textContent=L('원본 경로에서 복사 없이 엽니다.','Open directly without copying.');
  const rootLabel=document.querySelector('label[for="rootPath"]');
  rootLabel.textContent=L('영상 또는 작업 폴더','Video or project folder');
  $('rootPath').placeholder=L('영상 또는 폴더 경로','Video or folder path');
  for(const id of ['openFolder','startOptions'])$(id).addEventListener('click',()=>start().catch(error));
  await start();if(!P)return;
  await sync();document.body.classList.add('withWorkflow');bar.hidden=false;
  $('reviewDesk').addEventListener('close',()=>sync().catch(error));
  document.addEventListener('visibilitychange',poll);
  setInterval(poll,3500);
  window.dispatchEvent(new Event('resize'))
 }
 async function track(data,path,prompt){
  if(!data.delivery?.trackable||dirty||version!==data.version||!prompt.includes(path))return;
  epoch++;
  try{await sync('track-selection',{token:path.split(/[\\/]/).at(-2)})}
  catch(e){$('wfHint').textContent=L('자동 감지 등록 실패','Tracking failed')+' · '+e.message}
 }
 // Share workflow records without creating duplicate review tasks or re-sending prompts.
 function reviewJobs(){
  return (info?.jobs||[]).filter(j=>['key','video'].includes(j.kind)).slice().reverse().map(j=>({
   id:j.id,task:j.task.id,frame:j.frame,active:info.active===j.id,
   title:j.task.title||labels[j.kind],bounds:j.task,version:j.version,
   label:labels[j.kind]+' · '+statuses[j.status],candidate:j.candidate
  }))
 }
 async function jobDetails(id,back){
  await run(async()=>{
   if(active()?.id!==id)await sync('select',{id});
   if(active()?.id===id){details(active());returnToDesk=back}
  });
  return dialog.open
 }
 return {mount,track,reviewJobs,jobDetails,progress}
})();
