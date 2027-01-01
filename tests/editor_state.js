// node --test tests/editor_state.js
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const context={
 document:{addEventListener(){}},head:0,mode:'src',
 crosses:(s,t)=>s.a<t.b&&t.a<s.b
};
runInNewContext(readFileSync(require.resolve('../app/editor.js'),'utf8'),context);
const layer=id=>({id,commands:[{tool:'pen'}],visible:true,opacity:1});
const sketch=id=>({id,a:2,b:10,layers:[layer('a'),layer('b')]});
const scope={a:5,b:8};

test('cards are scoped by sketch, layer and time, including carried selections',()=>{
 const model=context.editorSelection(),s=sketch('main'),other=sketch('other');
 other.layers[0].b=5;other.layers[0].a=2;
 const rows=model.saved([s,other],scope);
 assert.equal(rows.length,3);
 model.set(rows[2].key,true);
 model.enter(s,rows,scope);
 assert.equal(model.shared().a,5);
 assert.equal(model.entries(s,rows).filter(r=>model.has(r.key)).length,1);
 model.set(rows[1].key,true);model.leave(true);
 assert.equal(model.has(rows[2].key),true);
 assert.equal(model.has(rows[1].key),false);
 model.reset();assert.equal(model.has(rows[2].key),false)
});
test('editing, hiding, restoring and reordering never recheck excluded marks',()=>{
 const model=context.editorSelection(),s=sketch('main');
 s.layers[1].visible=false;
 model.enter(s,[],scope);
 s.layers[1].visible=true;s.layers.reverse();s.layers[1].instruction='edit';
 const l=layer('new'),key=model.id(s,l);
 s.layers.push(l);model.added(s);
 assert.deepEqual([...model.choices(s).checked],['new']);
 model.set(key,false);s.layers.pop();model.added(s);
 s.layers.push(l);model.added(s);assert.equal(model.has(key),false);
 model.set(key,true);model.checkpoint();model.set(key,false);model.leave(true);
 assert.equal(model.has(key),true)
});
test('recover legacy selections, keep exclusions and round-trip the same format',()=>{
 const model=context.editorSelection(),s=sketch('main'),state={sketches:[sketch('main')]};
 s.layers[0].instruction='edited';s.layers.push(layer('new'));
 model.enter(s,[],scope,{state,choices:{checked:['b'],excluded:['a']}});
 model.added(s);
 const choices=JSON.parse(JSON.stringify(model.choices(s)));
 assert.deepEqual(choices,{checked:['b','new'],excluded:['a']});
 model.reset();model.enter(s,[],scope,{state,choices});model.added(s);
 assert.deepEqual([...model.choices(s).checked],['b','new'])
});
test('only one open while loading and no auto-target of a saved card',async()=>{
 let active=false;
 const calls=[],commands=context.editorCommands({
  state:()=>active,ready:()=>active,open:async id=>{calls.push(id);await Promise.resolve();active=true},
  choose:t=>calls.push(t),pick:k=>calls.push(k),stop(){},focus(){},manual(){}
 });
 await Promise.all([commands.brush('pen'),commands.kind('replace')]);
 await commands.kind('motion');assert.deepEqual(calls,['','pen','motion'])
});

test('legacy layers without IDs use the same visible indices as saved requests',()=>{
 const model=context.editorSelection(),s=sketch('old');
 s.layers.forEach(l=>delete l.id);s.layers[0].visible=false;
 const rows=model.saved([s],scope);
 assert.equal(rows[0].key,'sketch/old/layer/0')
});
test('save is shared across both modes, typing and hidden selections are protected',()=>{
 const calls=[];
 let active=false,visible=false,typing=false;
 const element={closest:q=>typing&&q.startsWith('textarea')?element:null};
 Object.assign(context,{
  P:{},tab:'partial',Prefs:{key:e=>e},Sketch:{active:()=>active,textDraft:()=>'',keydown:()=>calls.push('canvas')},
  document:{querySelector:()=>null},$:id=>({click:()=>calls.push(id)}),
  timelineSelection:()=>visible,timelineKey:e=>calls.push(e.code)
 });
 const press=(code,mods={})=>context.editorKeys({code,target:element,preventDefault(){},...mods});
 press('Delete');press('KeyS',{ctrlKey:true});
 visible=true;press('Delete');
 active=true;press('KeyS',{metaKey:true});press('Delete');
 typing=true;press('Delete');press('KeyB');press('KeyS',{metaKey:true});
 typing=false;press('KeyC',{metaKey:true,shiftKey:true});
 assert.deepEqual(calls,['save','Delete','save','canvas','save','rmSelected']);
 context.Sketch.textDraft=()=>'text';
 press('KeyC',{metaKey:true,shiftKey:true});
 assert.equal(calls.at(-1),'finishSketch')
});

test('next frame keeps excluded cards excluded and source selection independent',()=>{
 const m=context.editorSelection(),s=sketch('current'),next=sketch('next');
 m.enter(s,[],scope);m.set(m.id(s,s.layers[0]),true);
 m.fork(s,next.id);
 assert.deepEqual([...m.choices(next).checked],['a']);
 assert.deepEqual([...m.choices(next).excluded],['b']);
 m.set(m.id(next,next.layers[1]),true);
 assert.deepEqual([...m.choices(s).excluded],['b'])
});

test('the instruction scope label follows effective frame boundaries',()=>{
 const project={at:5,a:2,b:10},shot={a:3,b:9};
 const label=(a,b)=>context.editorScope(project,{a,b},shot,20);
 assert.equal(label(),'range');
 assert.equal(label(5,6),'frame');
 assert.equal(label(3,9),'shot');
 assert.equal(label(0,20),'all');
 assert.equal(label(2,10),'range');
 assert.equal(label(4,8),'custom')
});

test('blank tools and cleared text are not edits, saved removals and content are',()=>{
 const s=sketch('new');
 s.layers=[{id:'x',kind:'motion',commands:[],instruction:'  '}];
 assert.equal(context.editorHasDraft(s,'',false),false);
 assert.equal(context.editorHasDraft(s,'',true),true);
 for(const key of ['instruction','name','replacement','group','ref']){
  s.layers[0][key]='text';
  assert.equal(context.editorHasDraft(s,'',false),true,key);
  s.layers[0][key]=''
 }
 s.note='shot direction';assert.equal(context.editorHasDraft(s,'',false),true);
 s.note='';s.layers[0].commands.push({tool:'arrow'});
 assert.equal(context.editorHasDraft(s,'',false),true);
 assert.equal(context.editorHasDraft(s,JSON.stringify(s),true),false);
 assert.equal(context.editorHasDraft(null,'',false),false)
});

test('request preview clips the selected layers to the actual working range',()=>{
 const s=sketch('current'),a={s,l:{a:5,b:6}},b={s,l:{a:7,b:10}};
 const area=rows=>context.editorRequestRange(rows,{a:3,b:9});
 assert.deepEqual({...area([a])},{a:5,b:6});
 assert.deepEqual({...area([a,b])},{a:5,b:9});
 assert.deepEqual({...area([{s,l:{}}])},{a:3,b:9});
 assert.equal(area([{s,l:{a:10,b:11}}]),null)
});

test('content changes join the request, visibility and locks do not, explicit exclusions win',()=>{
 const m=context.editorSelection(),s=sketch('existing'),[a,b]=s.layers;
 m.enter(s,m.saved([s],scope),scope);
 b.locked=true;b.png='new thumbnail';m.update(s);
 assert.deepEqual([...m.choices(s).checked],[]);
 a.instruction='massage';m.update(s);
 assert.deepEqual([...m.choices(s).checked],['a']);
 delete a.instruction;m.update(s);
 assert.deepEqual([...m.choices(s).checked],[]);
 a.instruction='massage';m.update(s);
 const foam=layer('foam');s.layers.push(foam);m.added(s);m.update(s);
 assert.deepEqual([...m.choices(s).checked],['a','foam']);
 for(const l of [a,foam]){
  m.set(m.id(s,l),false);l.instruction='changed again';m.update(s);
  assert.equal(m.revised(s,l),true);assert.equal(m.has(m.id(s,l)),false)
 }
});
test('new sketch shows related rows without inheriting a previous handoff',()=>{
 const m=context.editorSelection(),s=sketch('new'),rows=m.saved([sketch('other')],scope);
 m.set(rows[0].key,true);m.enter(s,rows,scope);
 assert.equal(m.siblings().length,2);assert.equal(m.has(rows[0].key),false);
 m.leave(true);assert.equal(m.has(rows[0].key),true)
});
test('global history across an open layer follows undo and redo order',()=>{
 const doc={order:1},stroke={order:2,sketch:true};
 let local=null,ok=true;
 Object.assign(context,{past:[doc],redo:[doc],Sketch:{
  active:()=>true,step:()=>local,boundary:()=>1,canRestore:()=>ok
 }});
 assert.equal(context.nextCommand(true),doc);
 local=stroke;assert.equal(context.nextCommand(true),stroke);
 assert.equal(context.nextCommand(false),doc);
 ok=false;local=null;assert.ok(!context.nextCommand(true))
});

test('warnings survive apply and reopening, but clear on recheck, undo or reset',()=>{
 const m=context.editorSelection(),s=sketch('kept'),l=s.layers[0];
 const key=m.id(s,l);
 m.enter(s,[],scope);
 l.instruction='change';m.update(s);m.set(key,false);
 assert.equal(m.excludedChange(s,l),true);
 m.leave(false);l.png='rendered';l.locked=true;
 assert.equal(m.excludedChange(s,l),true);
 m.enter(s,m.saved([s],scope),scope);
 assert.equal(m.excludedChange(s,l),true);
 m.set(key,true);assert.equal(m.excludedChange(s,l),false);
 m.set(key,false);delete l.instruction;assert.equal(m.excludedChange(s,l),false);
 m.reset();l.instruction='different project';assert.equal(m.excludedChange(s,l),false)
});

test('review resumes linked returns across import versions but never swallows fresh edits',()=>{
 const job={version:'v1',task:'A',candidate:'k',bounds:{a:2,b:5,layers:['a','b']}};
 const args={seed:['b','a'],range:{a:2,b:5},version:'v2',modified:false,linked:true};
 const resume=patch=>context.editorResume(job,{...args,...patch});
 assert.equal(resume({}),true);
 for(const change of [{modified:true},{seed:['a']},{linked:false},{range:{a:2,b:6}}])assert.equal(resume(change),false);
 assert.equal(resume({version:'v1',linked:false}),true);
 assert.equal(resume({seed:[]}),true);
});
test('range selection skips other videos, preserving explicit choices until cleared',()=>{
 const rows=['current','old'].map(key=>({key})),keys=new Set();
 const plan=()=>context.editorBulk(rows,x=>x.key==='current',k=>keys.has(k));
 assert.deepEqual(Array.from(plan().keys),['current']);
 keys.add('old');assert.deepEqual(Array.from(plan().keys),['current']);
 keys.add('current');assert.equal(plan().clear,true);assert.equal(plan().keys.length,2);
 assert.equal(context.editorBulk(rows,()=>false,()=>false).keys.length,0)
});
test('unwritten, visual-only and text instructions remain distinct',()=>{
 const a=context.editorLayerContent;
 assert.equal(a({commands:[]}), 'empty');
 assert.equal(a({commands:[{tool:'erase'}]}),'empty');
 assert.equal(a({commands:[{tool:'pen',alpha:0}]}),'empty');
 assert.equal(a({commands:[{tool:'arrow'}],instruction:'  '}),'drawing');
 assert.equal(a({commands:[{tool:'arrow'}],instruction:'foam'}),'written')
});

test('handoff validates the version, interval and full ordered layer IDs, including text-only requests',()=>{
 const a={id:'sketch/a',part:'layer/1'},b={id:'sketch/b',part:'layer/1'};
 const data={version:'v1',scope,changes:[a,b]},ids=['sketch/a/layer/1','sketch/b/layer/1'];
 const valid=patch=>context.editorMatchesRequest({...data,...patch},'v1',scope,ids);
 assert.equal(valid({}),true);
 for(const patch of [{version:'v2'},{scope:{a:6,b:8}},{changes:[b,a]},{changes:[a,a]}])assert.equal(valid(patch),false);
 assert.equal(context.editorMatchesRequest({...data,changes:[]},'v1',scope,[]),true)
});

test('changes-only handoff accepts a nonempty subset within the original bounds',()=>{
 const a={id:'sketch/a',part:'layer/1'},ids=['sketch/a/layer/1','sketch/b/layer/2'];
 const valid=(changes,a=6)=>context.editorMatchesRequest({version:'v1',scope:{a,b:8},changes},'v1',scope,ids,true);
 assert.equal(valid([a]),true);
 for(const rows of [[],[a,a],[{...a,part:'layer/2'}]])assert.equal(valid(rows),false);
 assert.equal(valid([a],4),false)
});
