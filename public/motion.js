'use strict';
// All distances are relative to the rendered grid. A second move can interrupt the first.
function motionOn(){
 return data.motion!==false && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !!Element.prototype.animate
}
function animateTurn(before,after,won=false){
 if(!before||!motionOn())return;
 const grid=$('.grid'),tile=grid.getBoundingClientRect().width/9;
 let end=0;
 function pulse(target,color,delay){
  const ring=document.createElement('i');
  ring.className='ripple';ring.style.color=color;
  target.appendChild(ring);
  const a=ring.animate([{transform:'scale(.42)',opacity:0},{transform:'scale(.65)',opacity:.95,offset:.22},{transform:'scale(1.47)',opacity:0}],{delay,duration:350,fill:'both'});
  a.onfinish=()=>ring.remove()
 }
 for(let w of after.walls.filter(w=>!before.walls.includes(w))){
  const bar=grid.querySelector('[data-wall="'+w+'"]');
  if(!bar)continue;
  const scale=w[0]==='v'?'scaleY':'scaleX';
  bar.animate([{transform:scale+'(.15)',filter:'brightness(1.7)'},{transform:scale+'(1.04)',offset:.73},{transform:scale+'(1)',filter:'brightness(1)'}],{duration:270,easing:'ease-out'});
  bar.querySelectorAll('.sprig').forEach((el,i)=>el.animate([{transform:'scale(.42)'},{transform:'scale(1.22)',offset:.62},{transform:'scale(1)'}],{delay:75+i*22,duration:280,fill:'backwards'}));
  end=250
 }
 for(let k=0;k<2;k++){
  const from=before.p[k],to=after.p[k];
  if(from===to)continue;
  const piece=grid.querySelector(k?'.pawn.red':'.pawn.green'),cell=piece.parentElement;
  const dx=fileOf(from)-fileOf(to),dy=row(from)-row(to);
  const leap=Math.abs(dx)+Math.abs(dy)>1;
  const delay=end,duration=leap?430:275;
  // A sideways arc keeps a jumping pawn visible when the two pieces line up.
  const bend=leap&&dy!==0?(fileOf(from)>4?-.5:.5):0;
  const height=leap?(dy===0?.85:.53):.16;
  const frames=[],shade=[];
  for(let i=0;i<=24;i++){
   const t=i/24,advance=t*t*(3-2*t),lift=4*t*(1-t);
   const x=(dx*(1-advance)+bend*lift)*tile,y=dy*(1-advance)*tile;
   const sc=1+(leap?.17:.045)*lift;
   const turn=lift*(dx===0?bend*10:-Math.sign(dx)*6);
   frames.push({offset:.8*t,transform:'translate3d('+x+'px,'+(y-tile*height*lift)+'px,0) rotate('+turn+'deg) scale('+sc+')'});
   shade.push({offset:.8*t,opacity:.38-lift*.2,transform:'translate3d('+x+'px,'+y+'px,0) scale('+(1-.32*lift)+')'})
  }
  frames.push({offset:.86,transform:'scale(1.07,.91)'},{offset:.94,transform:'scale(.98,1.035)'},{offset:1,transform:'none'});
  shade.push({offset:1,opacity:0,transform:'none'});
  const shadow=document.createElement('i');shadow.className='footprint';cell.appendChild(shadow);
  piece.style.zIndex=k?'7':'8';
  const timing={duration,delay,fill:'backwards'};
  rotatePiece(piece,delay,duration,leap);
  const a=piece.animate(frames,timing);
  shadow.animate(shade,timing);
  a.onfinish=()=>{shadow.remove();piece.style.zIndex=''};
  pulse(cell,k?'#ff8b93':'#6fffe0',delay+duration*.71);
  end+=duration;
 }
 if(won){
  const k=win(after.p[0],0)?0:win(after.p[1],1)?1:-1;
  if(k<0)return;
  grid.querySelectorAll(k?'.bottomline':'.topline').forEach((el,i)=>{
   el.animate([{filter:'brightness(1)'},{filter:'brightness(1.85)'},{filter:'brightness(1)'}],{duration:460,delay:end*.78+Math.abs(fileOf(after.p[k])-i)*46})
  })
 }
}
