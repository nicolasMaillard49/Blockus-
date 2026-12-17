'use strict';
// Shift touch input before snapping. A vertical wall extends a whole tile
// below its centre, so give it a little extra clearance.
function fingerLift(rect,orientation){
 const cell=rect.height/9;
 const lift=Math.round(Math.min(orientation==='v'?108:88,Math.max(orientation==='v'?79:64,cell*(orientation==='v'?2.23:1.82))));
 // Keep the eighth intersection reachable above the iOS home indicator.
 const viewport=window.visualViewport?.height||window.innerHeight;
 if(!viewport)return lift;
 return Math.min(lift,Math.max(0,Math.floor(viewport-rect.top-cell*8-22)))
}
function aimedWall(rect,x,y,orientation,touch){
 const lift=touch?fingerLift(rect,orientation):0;
 return locateWall(rect,x,y-lift,orientation)
}
let drag=null;
function locateWall(rect,x,y,orientation){
 const cx=(x-rect.left)*9/rect.width,cy=(y-rect.top)*9/rect.height;
 if(cx<0||cy<0||cx>=9||cy>=9)return null;
 const axis=n=>Math.min(7,Math.max(0,Math.round(n)-1));
 return orientation+nameOf(sq(axis(cx),axis(cy)))
}
function clearSight(){
 document.querySelectorAll('.sight,.carry').forEach(el=>el.remove());
 document.querySelector('.aiming')?.classList.remove('aiming')
}
function drawSight(grid,w,touch){
 const current=grid.querySelector('.sight');
 if(current?.dataset.w===w)return;
 current?.remove();
 if(!w)return;
 const i=index(w.slice(1)),h=w[0]==='h',valid=!!place(s,w,0);
 const el=document.createElement('div');el.dataset.w=w;
 el.className='sight '+(h?'across':'along')+(valid?'':' blocked')+(touch?' finger':'')+(row(i)<2?' low':'')+(fileOf(i)>3?' rightHalf':'');
 el.setAttribute('aria-hidden','true');
 el.style.setProperty('--cx',fileOf(i)+1);el.style.setProperty('--cy',row(i)+1);
 const location=nameOf(i)+' · '+nameOf(i+(h?1:9));
 el.innerHTML='<i class="beam">'+(data.theme===6?hedge('h'+w.slice(1)):'')+'</i><i class="targetRing"></i><div class="scope"><i></i>'+(valid?location:'Interdit')+'</div>';
 grid.appendChild(el)
}
function aimAt(e){
 const d=drag,grid=d.grid;
 if(!grid.isConnected)return abortDrag();
 const rect=grid.getBoundingClientRect();
 const target=aimedWall(rect,e.clientX,e.clientY,d.orientation,d.touch);
 grid.classList.add('aiming');
 if(target){d.carry?.remove();d.carry=null}
 else{
  if(!d.carry){
   d.carry=document.createElement('div');
   d.carry.className='carry '+d.orientation;document.body.appendChild(d.carry)
  }
  d.carry.style.transform='translate3d('+e.clientX+'px,'+(e.clientY-(d.touch?fingerLift(rect,d.orientation):0))+'px,0)'
 }
 drawSight(grid,target,d.touch);
 d.target=target;d.lastX=e.clientX;d.lastY=e.clientY
}
function cancelAim(){
 const restore=drag?.active&&ori!=='p'&&!wallOnly();
 abortDrag();
 if(restore){ori='p';render()}
}
function abortDrag(){
 const d=drag;drag=null;
 if(d?.source.hasPointerCapture(d.pointer))d.source.releasePointerCapture(d.pointer);
 document.body.classList.remove('dragging');
 clearSight()
}
document.addEventListener('pointerdown',e=>{
 if(predicting()||!e.isPrimary||e.button!==0||wait||done||modal.open||drag)return;
 clearSight();
 const grid=document.querySelector('.focus .grid');
 if(!grid||!s.n[0])return;
 const tool=e.target.closest('.focus .orientation');
 if(!tool&&(!grid.contains(e.target)||ori==='p'))return;
 const source=tool||grid;
 drag={grid,source,touch:e.pointerType==='touch',pointer:e.pointerId,x:e.clientX,y:e.clientY,orientation:tool?tool.dataset.a:ori,active:!tool};
 source.setPointerCapture(e.pointerId);
 if(!tool){e.preventDefault();document.body.classList.add('dragging');aimAt(e)}
});
document.addEventListener('pointermove',e=>{
 if(!drag){
  if(predicting()||e.pointerType!=='mouse'||ori==='p'||wait||done||modal.open)return;
  const grid=e.target.closest('.focus .grid');
  if(!grid){clearSight();return}
  grid.classList.add('aiming');
  drawSight(grid,locateWall(grid.getBoundingClientRect(),e.clientX,e.clientY,ori),false);
  return
 }
 if(e.pointerId!==drag.pointer)return;
 if(!drag.active&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
 drag.active=true;document.body.classList.add('dragging');
 if(e.cancelable)e.preventDefault();
 aimAt(e)
},{passive:false});
let blockTap=null;
document.addEventListener('pointerup',e=>{
 if(!drag||drag.pointer!==e.pointerId)return;
 if(!drag.active&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){abortDrag();return}
 e.preventDefault();
 // A small release wobble must not move the preview to the next intersection.
 const last=drag.target;
 const released=aimedWall(drag.grid.getBoundingClientRect(),e.clientX,e.clientY,drag.orientation,drag.touch);
 let w=released;
 if(drag.touch){
  const stable=last===released||Math.hypot(e.clientX-drag.lastX,e.clientY-drag.lastY)<8;
  w=released&&stable?last:null
 }
 if(!w||!place(s,w,0))cancelAim();else abortDrag();
 blockTap={x:e.clientX,y:e.clientY,until:performance.now()+400};
 if(!w)return;
 if(!place(s,w,0))return toast(fits(s,w)?'Garde un passage pour chaque pion.':'Un mur occupe déjà cet emplacement.');
 submit(w)
});
document.addEventListener('click',e=>{
 if(!blockTap||!e.detail)return;
 const b=blockTap;blockTap=null;
 if(performance.now()<b.until&&Math.hypot(b.x-e.clientX,b.y-e.clientY)<16){e.preventDefault();e.stopImmediatePropagation()}
},true);
document.addEventListener('pointerdown',()=>{blockTap=null},true);
for(const event of ['pointercancel','lostpointercapture'])document.addEventListener(event,e=>{if(drag?.pointer===e.pointerId)cancelAim()});
window.addEventListener('blur',cancelAim);
document.addEventListener('visibilitychange',cancelAim);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drag){cancelAim();e.stopImmediatePropagation()}},true);
document.addEventListener('contextmenu',e=>{if(drag)e.preventDefault()});

document.addEventListener('pointerout',e=>{if(!drag&&!e.relatedTarget)clearSight()});
