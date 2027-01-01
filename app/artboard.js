'use strict';
// All editable coordinates are in image pixels. The CSS transform only affects navigation.
function artboard({canvas,el,draw,point,current,mark,message}){
 const paper=el('Paper'),g=canvas.getContext('2d');
 const currentSafe=()=>document.body.classList.contains('drawing');
 function fitBounds(){
  if(!paper.clientWidth||!paper.clientHeight)return;
  const ratio=Math.min(paper.clientWidth/canvas.width,paper.clientHeight/canvas.height);
  canvas.style.width=canvas.width*ratio+'px';canvas.style.height=canvas.height*ratio+'px'
 }
 new ResizeObserver(fitBounds).observe(paper);
 let scale=1,x=0,y=0,pan,space=false,selection,dragOrigin,preview=0,started=0,compare=false;
 function view(factor=1,dx=0,dy=0){
  const next=clamp(scale*factor,.25,12),ratio=next/scale;
  x=dx+(x-dx)*ratio;y=dy+(y-dy)*ratio;scale=next;
  const bx=(paper.clientWidth+canvas.clientWidth*scale)/2-42,by=(paper.clientHeight+canvas.clientHeight*scale)/2-42;
  x=clamp(x,-bx,bx);y=clamp(y,-by,by);
  canvas.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
  el('Fit').textContent=Math.round(scale*100)+'%'
 }
 el('Plus').onclick=()=>view(1.25);el('Minus').onclick=()=>view(.8);
 el('Fit').onclick=()=>{x=y=0;scale=1;view()};
 paper.onwheel=e=>{
  if(!currentSafe())return;
  e.preventDefault();
  if((e.altKey!==(Prefs.get('wheel')==='brush'))&&e.deltaY&&!el('Nib').hidden&&!el('Width').hidden){
   const field=el('Width'),delta=-Math.sign(e.deltaY)*Math.max(1,Math.round(+field.value*.08));
   field.value=+field.value+delta;field.dispatchEvent(new Event('input'));return
  }
  const r=paper.getBoundingClientRect();
  view(Math.exp(-.002*clamp(e.deltaY,-250,250)),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)
 };
 paper.addEventListener('pointerdown',e=>{
  if(!currentSafe())return;
  if(e.button!==1&&!space&&!paper.classList.contains('hand'))return;
  e.stopPropagation();e.preventDefault();pan=[e.clientX-x,e.clientY-y];paper.setPointerCapture(e.pointerId)
 },true);
 paper.addEventListener('pointermove',e=>{if(pan){x=e.clientX-pan[0];y=e.clientY-pan[1];view()}},true);
 paper.onlostpointercapture=()=>{pan=null};
 function wipe(on){compare=on;draw()}
 function cancel(){
  dragOrigin=selection=null;el('Angle').value=0;el('Scale').value=100;
  el('Deg').textContent='0°';el('Pct').textContent='100%';el('Angle').disabled=el('Scale').disabled=el('Commit').disabled=el('Cut').disabled=true
 }
 function closeShape(){
  if(!selection||selection.polygon.length<3)return;
  const xs=selection.polygon.map(p=>p[0]),ys=selection.polygon.map(p=>p[1]);
  selection.center=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2];
  el('Angle').disabled=el('Scale').disabled=el('Commit').disabled=false;el('Cut').disabled=true;draw()
 }
 function down(e,tool){
  if(!['polygon','lasso'].includes(tool))return false;
  const p=point(e);
  if(selection?.center)dragOrigin=[p[0]-selection.dx,p[1]-selection.dy];
  else{
   if(!selection||tool==='lasso')selection={polygon:[],layer:current(),dx:0,dy:0,angle:0,scale:1};
   const a=selection.polygon[0];
   if(tool==='polygon'&&a&&selection.polygon.length>=3&&(e.detail>1||Math.hypot(p[0]-a[0],p[1]-a[1])<9))closeShape();
   else selection.polygon.push(p);
   el('Cut').disabled=selection.polygon.length<3||!!selection.center
  }
  canvas.setPointerCapture(e.pointerId);draw();return true
 }
 function move(e,tool,end=false){
  if(!selection)return;
  const p=point(e);
  if(dragOrigin){selection.dx=p[0]-dragOrigin[0];selection.dy=p[1]-dragOrigin[1]}
  else if(tool==='lasso'&&!selection.center){
   const a=selection.polygon.at(-1);
   if(Math.hypot(a[0]-p[0],a[1]-p[1])>=1.5)selection.polygon.push(p);
   if(end)closeShape()
  }
  if(end)dragOrigin=null;
  draw()
 }
 function outline(c){
  const path=new Path2D();path.moveTo(...c.polygon[0]);
  for(const p of c.polygon.slice(1))path.lineTo(...p);
  if(c.center)path.closePath();
  return path
 }
 function transform(ctx,c){
  const [a,b]=c.center;
  ctx.translate(a+c.dx,b+c.dy);ctx.rotate(c.angle);ctx.scale(c.scale,c.scale);ctx.translate(-a,-b)
 }
 // A region command cuts only the selected pixels, without flattening the layer or losing its editable history.
 function region(ctx,c){
  if(c.scale===1&&!c.angle&&!c.dx&&!c.dy)return;
  const sheet=tag('canvas');sheet.width=canvas.width;sheet.height=canvas.height;
  const cut=sheet.getContext('2d'),path=outline(c);
  cut.clip(path);cut.drawImage(ctx.canvas,0,0);
  ctx.save();ctx.clip(path);ctx.clearRect(0,0,sheet.width,sheet.height);ctx.restore();
  ctx.save();transform(ctx,c);ctx.drawImage(sheet,0,0);ctx.restore()
 }
 function commit(){
  if(!selection?.center)return;
  const {layer,...c}=selection;
  if(layer.locked||layer!==current())return;
  mark('이동');
  layer.commands.push({...c,points:c.polygon,tool:'region',color:'#ffffff',width:1,text:''});
  cancel();draw()
 }
 el('Cut').onclick=closeShape;el('Commit').onclick=commit;el('Deselect').onclick=()=>{cancel();draw()};
 el('Angle').oninput=el('Scale').oninput=()=>{
  if(!selection?.center)return;
  selection.angle=+el('Angle').value*Math.PI/180;selection.scale=+el('Scale').value/100;
  el('Deg').textContent=el('Angle').value+'°';el('Pct').textContent=el('Scale').value+'%';draw()
 };
 function stop(){
  clearTimeout(preview);preview=0;el('Play').classList.remove('on')
 }
 el('Play').onclick=()=>{
  if(preview){stop();draw();return}
  started=performance.now();el('Play').classList.add('on');
  preview=-1;draw()
 };
 function animate(layers){
  if(!preview)return;
  let running=false,any=false;
  for(const l of layers){
   if(!l.visible||!l.opacity)continue;
   for(const c of l.commands){
    if(!['path','brush','arrow'].includes(c.tool)||!c.seconds||c.points.length<2)continue;
    any=true;
    const elapsed=(performance.now()-started)/1000/c.seconds,round=Math.floor(elapsed);
    if(elapsed>=c.repeat)continue;
    running=true;let t=elapsed-round;
    if(c.ease==='in')t*=t;
    if(c.ease==='out')t=1-(1-t)**2;
    if(c.ease==='in-out')t=(1-Math.cos(Math.PI*t))/2;
    if(c.ease==='hold'||c.movement==='fixed')t=0;
    if(c.movement==='ping-pong')t=1-Math.abs(2*t-1);
    const ps=c.points,lens=ps.slice(1).map(([x,y],i)=>Math.hypot(x-ps[i][0],y-ps[i][1]));
    let d=t*lens.reduce((a,b)=>a+b,0),i=0;
    while(i<lens.length-1&&d>lens[i])d-=lens[i++];
    const f=d/(lens[i]||1);
    let [mx,my]=ps[i].map((a,k)=>a+(ps[i+1][k]-a)*f);
    if(['clockwise','counterclockwise'].includes(c.movement)){
     const [a,b]=ps[0],r=Math.hypot(ps.at(-1)[0]-a,ps.at(-1)[1]-b)/2||c.width;
     const angle=t*Math.PI*2*(c.movement==='clockwise'?1:-1);
     mx=a+r*Math.cos(angle);my=b+r*Math.sin(angle)
    }
    g.save();g.beginPath();g.arc(mx,my,Math.max(7,c.width*.6),0,2*Math.PI);
    g.fillStyle=c.color;g.fill();g.strokeStyle='white';g.lineWidth=3;g.stroke();g.restore();
    el('Hint').textContent=tr('동작')+' · '+(round+1)+' / '+c.repeat+' · '+c.seconds+' s'
   }
  }
  clearTimeout(preview);
  if(running)preview=setTimeout(draw,1000/30);
  else{stop();if(!any)message(tr('모션 브러시')+' / '+tr('경로')+' / '+tr('화살표'))}
 }
 function overlay(guide,layers){
  if(selection){
   g.save();if(selection.center)transform(g,selection);
   const path=outline(selection);g.strokeStyle='#fff';g.lineWidth=2;g.setLineDash([7,5]);g.stroke(path);
   g.fillStyle='#76ebcd26';g.fill(path);g.restore()
  }
  animate(layers);
  if(compare&&guide){
   const w=canvas.width,h=canvas.height;
   g.save();g.beginPath();g.rect(0,0,w/2,h);g.clip();g.drawImage(guide,0,0,w,h);g.restore();
   g.fillStyle='#76ebcd';g.fillRect(w/2-1,0,2,h)
  }
 }
 function reset(){
  cancel();stop();fitBounds();space=false;compare=false;el('Fit').click()
 }
 return {wipe,down,move,overlay,region,commit,cancel,reset,stop,view,closeShape,
  space(v){space=v;paper.classList.toggle('panning',v)},
  pending:()=>!!selection,selected:()=>!!selection?.center,
  paint(l,ctx){if(l===selection?.layer&&selection.center)region(ctx,selection)}}
}
