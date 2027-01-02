'use strict';
// A selection consists of stable handoff IDs. UI nodes are projections only.
// The project document and the old {checked,excluded} recovery format stay intact.
function editorSelection(){
 const ids=new Set(),known=new Set(),excluded=new Set(),originals=new Map();
 const drawn=new Set(),automatic=new Set(),firstContent=new Map();
 function excludedChange(s,l){
  const key=id(s,l);
  return excluded.has(key)&&firstContent.has(key)&&firstContent.get(key)!==content(s,l)
 }
 let priorExclusions;
 // Only authored content participates. Visibility, locks and thumbnails are UI state.
 function content(s,l){
  const {visible,locked,png,...data}=l;
  return JSON.stringify([data,s.a,s.b,s.at,s.reference?.key,s.keep])
 }
 function revised(s,l){
  const key=id(s,l);
  return drawn.has(key)||originals.has(key)&&content(s,l)!==originals.get(key)
 }
 function update(s){
  for(const l of s.layers){
   const key=id(s,l);
   if(!live(l)||excluded.has(key))continue;
   if(revised(s,l)){
    if(!ids.has(key))automatic.add(key);
    ids.add(key)
   }else if(automatic.delete(key))ids.delete(key)
  }
 }
 let siblings=[],scope=null,prior=null;
 const id=(s,l)=>'sketch/'+s.id+'/layer/'+l.id;
 const live=l=>!!(l.visible&&l.opacity>0&&l.commands.length);
 const set=(key,on)=>{if(on)ids.add(key);else ids.delete(key)};
 function saved(sketches,area){
  const entries=[];
  for(const s of sketches){
   if(!crosses(s,area))continue;
   // Match enumerate(sketches.live(s)) in changes.py and reviewflow.py.
   for(const [n,l] of s.layers.filter(live).entries()){
    const key=id(s,{id:l.id??n});
    if(crosses(l.a==null?s:l,area))entries.push({s,l,key})
   }
  }
  return entries
 }
 function enter(s,rows,area,recovery){
  prior=new Set(ids);priorExclusions=new Set(excluded);originals.clear();
  scope={a:area.a,b:area.b};
  siblings=rows.filter(r=>r.s.id!==s.id&&crosses(r.l.a==null?r.s:r.l,area));
  // Starting a separate sketch must not implicitly send an earlier request.
  // Keep those rows available for an explicit range selection.
  if(!rows.some(r=>r.s.id===s.id))for(const r of siblings)ids.delete(r.key);
  known.clear();drawn.clear();automatic.clear();
  for(const l of s.layers){
   const key=id(s,l);
   if(l.commands.length)known.add(key);
   originals.set(key,content(s,l));
   if(!firstContent.has(key)){
    const old=recovery?.state?.sketches?.find(x=>x.id===s.id);
    const priorLayer=old?.layers.find(x=>x.id===l.id);
    firstContent.set(key,recovery?(priorLayer?content(old,priorLayer):null):content(s,l))
   }
   if(recovery){
    const c=recovery.choices,wasChecked=c?.checked?.includes(l.id);
    const wasExcluded=c?.excluded?.includes(l.id);
    const prev=recovery.state?.sketches?.find(x=>x.id===s.id)?.layers.find(x=>x.id===l.id);
    // 0.3.17 recorded only explicit choices. Infer its default once on recovery.
    if(wasExcluded)excluded.add(key);else excluded.delete(key);
    set(key,!wasExcluded&&(wasChecked||JSON.stringify(prev)!==JSON.stringify(l)))
   }
  }
 }
 function added(s){
  // A newly drawn mark starts included once. Revising an existing one never
  // changes a decision the user made by checking or unchecking a card.
  for(const l of s.layers){
   const key=id(s,l);
   if(live(l)&&!known.has(key)){known.add(key);drawn.add(key);if(!firstContent.has(key))firstContent.set(key,null);if(!excluded.has(key))ids.add(key)}
  }
 }
 function fork(s,nextId){
  // A frame copy has new request IDs, but the same explicit choices.
  for(const l of s.layers){
   const key=id({id:nextId},l);
   if(l.commands.length)known.add(key);
   const previous=id(s,l);firstContent.set(key,null);
   if(excluded.has(previous))excluded.add(key);
   if(drawn.has(previous))drawn.add(key);
   if(originals.has(previous))originals.set(key,originals.get(previous));
   set(key,ids.has(previous))
  }
 }
 function entries(s,rows){
  if(!s)return rows;
  return [...siblings,...s.layers.filter(live).map(l=>({s,l,key:id(s,l)}))]
 }
 function choices(s){
  const out={checked:[],excluded:[]};
  for(const l of s.layers)out[ids.has(id(s,l))?'checked':'excluded'].push(l.id);
  return out
 }
 function leave(discard){
  if(discard&&prior){excluded.clear();for(const k of priorExclusions)excluded.add(k);ids.clear();for(const key of prior)ids.add(key)}
  prior=null;siblings=[];scope=null;known.clear()
 }
 function reset(){leave(false);ids.clear();excluded.clear();originals.clear();firstContent.clear()}
 return {id,live,saved,enter,added,fork,entries,choices,leave,reset,update,revised,excludedChange,
  set(key,on){automatic.delete(key);if(on)excluded.delete(key);else excluded.add(key);set(key,on)},
  has:key=>ids.has(key),checkpoint(){automatic.clear();prior=new Set(ids);priorExclusions=new Set(excluded)},
  siblings:()=>siblings,shared:()=>siblings.some(x=>ids.has(x.key))?scope:null}
}

// A tool preset or an empty placeholder is not an edit. An empty existing
// sketch, however, may be a pending deletion that still needs confirmation.
function editorHasDraft(s,baseline,persisted){
 if(!s)return false;
 if(!persisted&&!s.note?.trim()&&!s.layers.some(l=>l.commands.length||l.name?.trim()||
   l.instruction?.trim()||l.replacement?.trim()||l.group?.trim()||l.ref||s.titles?.[l.id]?.trim()))return false;
 return JSON.stringify(s)!==baseline
}

// Match reviewflow.prepare: intersect the selected layers' envelope with
// the working range. Never expand an edit to include the anchor frame.
function editorRequestRange(records,area){
 const ranges=records.map(({s,l})=>l.a==null?s:l);
 const a=Math.max(area.a,Math.min(...ranges.map(x=>x.a)));
 const b=Math.min(area.b,Math.max(...ranges.map(x=>x.b)));
 return a<b?{a,b}:null
}

// A full request follows the review order. Changes-only requests may narrow
// the time range and omit unchanged IDs, but must not introduce other layers.
function editorMatchesRequest(data,version,area,expected,delta=false){
 const bounds=data.scope;
 if(data.version!==version||!bounds||!(bounds.a<bounds.b)||!Array.isArray(data.changes))return false;
 const actual=data.changes.map(row=>row.id+'/'+row.part);
 if(!delta)return bounds.a===area.a&&bounds.b===area.b&&actual.length===expected.length&&
  actual.every((key,i)=>key===expected[i]);
 const selected=new Set(expected);
 return bounds.a>=area.a&&bounds.b<=area.b&&actual.length>0&&new Set(actual).size===actual.length&&
  actual.every(key=>selected.has(key))
}

// Labels follow the effective, half-open frame interval, including after undo.
function editorScope(sketch,layer,shot,frames){
 if(layer.a==null)return 'range';
 const {a,b}=layer;
 if(a===0&&b===frames)return 'all';
 if(a===sketch.at&&b===a+1)return 'frame';
 if(shot&&a===shot.a&&b===shot.b)return 'shot';
 if(a===sketch.a&&b===sketch.b)return 'range';
 return 'custom'
}

// Toolbar choices and mapped shortcuts use the same transition. Opening a
// palette is a view operation. Only a card can target an existing sketch.
function editorCommands({state,ready,open,choose,pick,manual,stop,focus}){
 let opening=false;
 async function edit(action){
  if(opening)return;
  if(!state()){
   opening=true;
   try{await open('',head,null,mode==='src')}finally{opening=false}
  }
  if(!ready()||!state())return;
  stop();return action()
 }
 function brush(t){
  return edit(()=>{manual();choose(t);focus()})
 }
 function kind(k){return edit(()=>{pick(k);focus()})}
 return {brush,kind,edit}
}

// Dispatch a keystroke once. Text fields and modal dialogs own their native
// shortcuts. A hidden timeline selection must never consume canvas deletion.
let commandOrder=0;
// Order the two existing histories without putting full project snapshots in
// brush events. A version commit is a boundary for document-level recovery.
function nextCommand(back){
 const doc=(back?past:redo).at(-1);
 if(!Sketch.active())return doc;
 const local=Sketch.step(back);
 // Browsing a layer never cuts off earlier scene or cast edits.
 const eligible=doc&&(doc.order>Sketch.boundary()||((!back||!local)&&Sketch.canRestore(doc)));
 if(eligible&&(!local||(back?doc.order>local.order:doc.order<local.order)))return doc;
 return local
}
function runCommand(back){
 const step=nextCommand(back);
 if(!step||$('save').dataset.saving||$('save').dataset.transfer||Sketch.active()&&Sketch.remix.previewing())return;
 if(step.sketch){inspectTab('partial');Sketch.stepHistory(back)}
 else {if(Sketch.active()&&!Sketch.prepareRestore(step,back))return;return restore(back)}
}
// Native dialogs in WebKit do not always restore text focus after shortcuts.
function editorReturnFocus(fallback){
 const field=document.activeElement;
 const range=field?.matches('textarea,input[type=text]')?[field.selectionStart,field.selectionEnd,field.selectionDirection]:null;
 return ()=>{
  if(document.querySelector('dialog[open]:not(.deskDock)'))return;
  const usable=node=>node?.isConnected&&!node.disabled&&!node.closest('[inert]')&&node.getClientRects().length;
  const target=usable(field)&&field.matches('button,input,textarea,select,[tabindex]')?field:fallback;
  if(!usable(target))return;
  target.focus({preventScroll:true});
  if(range&&target===field)target.setSelectionRange(...range)
 }
}
function editorKeys(e){
 if(!P||e.defaultPrevented||e.isComposing||e.keyCode===229||e.altKey)return;
 if(typeof Desk!=='undefined'&&Desk.keys(e))return;
 const modal=document.querySelector('dialog[open]:not(.deskDock)');
 const input=e.target.closest('textarea,input:not([type=range]),select,[contenteditable=true]');
 const drawing=Sketch.active(),raw=e;
 const instruction=input&&['skInstruction','rmFirstText'].includes(input.id);
 const shortcut=modal||input&&!(instruction&&(raw.metaKey||raw.ctrlKey))?raw:Prefs.key(raw,drawing?'draw':'edit');
 const cmd=shortcut.ctrlKey||shortcut.metaKey,k=shortcut.code;
 if(modal){
  if(cmd&&k==='KeyS'&&$('pages').open&&!$('question')){
   e.preventDefault();if(!$('save').disabled){$('pages').close();$('save').click()}
  }
  return
 }
 if(cmd&&k==='KeyS'){
  e.preventDefault();if(!e.repeat)$('save').click();return
 }
 if((!input||instruction)&&cmd&&shortcut.shiftKey&&k==='KeyC'&&(drawing||tab==='partial')){
  e.preventDefault();
  if(!raw.repeat){
   const action=input?.id==='rmFirstText'?$('textRequest'):Sketch.textDraft()?$('finishSketch'):$('rmSelected');
   if(action.disabled)notify(action.title);else action.click()
  }
  return
 }
 if(input){
  if(k==='Escape'||cmd&&k==='Enter'&&input.id==='skInstruction'){
   if(input.closest('#rmBubble'))return;
   e.preventDefault();input.blur();if(drawing)$('skLayout').focus({preventScroll:true})
  }
  return
 }
 if(cmd&&(k==='KeyZ'||k==='KeyY')){
  e.preventDefault();if(!raw.repeat)runCommand(k==='KeyZ'&&!shortcut.shiftKey);return
 }
 if(!cmd&&k==='Tab'&&!shortcut.shiftKey&&!raw.target.closest('button,a,summary')){
  e.preventDefault();if(!raw.repeat)$('rmLayout').click();return
 }
 if(drawing){
  if(tab!=='partial'&&['Delete','Backspace','KeyD'].includes(k))return;
  Sketch.keydown(shortcut,raw);return
 }
 if(k==='Escape'){
  if(!Sketch.remix.dismiss()&&$('menu').hidden)Sketch.release();
  $('menu').hidden=true;return
 }
 if(!cmd&&['Delete','Backspace'].includes(k)&&!timelineSelection()){
  e.preventDefault();return
 }
 timelineKey(shortcut,raw)
}
document.addEventListener('keydown',editorKeys);

// Importing a candidate saves a new project version. An exact task/candidate
// link survives this save. A changed selection or unsaved draft takes priority.
function editorResume(job,{seed,range,version,modified,linked}){
 if(!job)return false;
 if(!seed.length)return true;
 const t=job.bounds;
 return !modified&&(version===job.version||!!(linked&&job.candidate))&&
  t.a===range.a&&t.b===range.b&&seed.length===t.layers.length&&seed.every(id=>t.layers.includes(id))
}
function editorBulk(entries,compatible,checked){
 const eligible=entries.filter(compatible);
 const clear=eligible.length?eligible.every(x=>checked(x.key)):entries.some(x=>checked(x.key));
 return {clear,keys:(clear?entries:eligible).map(x=>x.key)}
}
function editorLayerContent(l){
 if(!l.commands?.some(c=>c.tool!=='erase'&&c.alpha!==0))return 'empty';
 return [l.name,l.target,l.replacement,l.instruction,l.ref].some(v=>v?.trim())?'written':'drawing'
}
