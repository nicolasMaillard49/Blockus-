'use strict';
// Gate tactical praise with the same one-ply ranking used in the review.
function highlight(prev,t,a){
 const wall=iswall(a),e=effects(prev,t);
 const danger=moves(prev.g,prev.p[1],prev.p[0]).some(i=>win(i,1));
 if(wall?(!danger&&e.net<3):e.me>-2)return '';
 const list=ranked(prev,0),score=list.find(o=>o.a===a)?.score;
 if(score==null||score===-100||score<list[0].score-.045)return '';
 if(wall&&danger&&list.filter(o=>o.score>-100).length===1)return 'Seule parade possible';
 if(wall&&e.net>=3)return 'Détour net de '+e.net+' pas';
 if(!wall&&e.me<=-2)return 'Deux pas en un saut';
 return ''
}
let momentTimer;
function clearMoment(){
 clearTimeout(momentTimer);
 const badge=$('#moment');
 if(badge)badge.textContent=''
}
function showMoment(why){
 clearMoment();
 const badge=$('#moment');
 if(!badge?.isConnected)return;
 badge.innerHTML='<div class="award">'+icon('star',32)+'<div><strong>Coup brillant !</strong><span>'+why+'</span></div></div>';
 if(motionOn())badge.firstChild.animate([
  {transform:'translateY(-13px) scale(.67)',opacity:0},
  {transform:'scale(1.09)',opacity:1,offset:.12},
  {transform:'scale(1)',opacity:1,offset:.21},
  {transform:'scale(1)',opacity:1,offset:.86},
  {transform:'translateY(-14px)',opacity:0}
 ],{duration:1860,fill:'both'});
 momentTimer=setTimeout(clearMoment,1870)
}
function wallImpact(grid,bar,w,tile){
 const i=index(w.slice(1)),v=w[0]==='v';
 const origin=document.createElement('div');
 origin.className='blast';
 origin.style.left=(fileOf(i)+1)*100/9+'%';
 origin.style.top=(row(i)+1)*100/9+'%';
 origin.style.transform=v?'rotate(90deg)':'none';
 grid.appendChild(origin);
 function add(cls,frames,duration,delay=0){
  const el=document.createElement('i');el.className=cls;origin.appendChild(el);
  return el.animate(frames,{duration,delay,fill:'both',easing:'cubic-bezier(.15,.64,.31,1)'})
 }
 const shock=add('shock',[{opacity:1,transform:'scale(.16,.06)'},{opacity:0,transform:'scale(1.16,.83)'}],600,42);
 shock.onfinish=()=>origin.remove();
 add('shock',[{opacity:.86,transform:'scale(.1)'},{opacity:0,transform:'scale(.88,.52)'}],420,110);
 add('flash',[{opacity:0,transform:'scale(.05,3)'},{opacity:1,offset:.32,transform:'scale(1.15,1.4)'},{opacity:0,transform:'scale(1,.15)'}],345);
 for(let j=0;j<18;j++){
  const phi=(j*137.5+17)*Math.PI/180;
  const r=tile*(.68+.86*(j%5)/4);
  const x=Math.cos(phi)*r,y=Math.sin(phi)*r*.83;
  const start='rotate('+phi+'rad)';
  add('ember',[{opacity:1,transform:'translate('+x*.2+'px,0) '+start+' scale(.6)'},
    {opacity:.94,transform:'translate('+x*.78+'px,'+y*.75+'px) '+start+' scale(1)',offset:.39},
    {opacity:0,transform:'translate('+x+'px,'+y+'px) '+start+' scale(.12)'}],330+(j%4)*69,48+(j%3)*16)
 }
 const along=v?'scaleY':'scaleX',across=v?'scaleX':'scaleY';
 bar.animate([{transform:along+'(.05) '+across+'(2.4)',filter:'brightness(2)'},{transform:along+'(1.07) '+across+'(1.38)',filter:'brightness(1.85)',offset:.26},{transform:along+'(.96) '+across+'(.91)',offset:.53},{transform:'none',filter:'brightness(1)'}],{duration:385,easing:'ease-out'});
 const axis=v?'translateX':'translateY';
 grid.animate([0,2.8,-1.9,1,-.4,0].map(n=>({transform:axis+'('+n+'px)'})),{delay:53,duration:185});
 const cells=grid.querySelectorAll('.cell');
 for(const k of [i,i+1,i+9,i+10]){
  const el=cells[k];
  if(!el||el.querySelector('.pawn'))continue;
  el.animate([{filter:'brightness(1)'},{filter:'brightness(1.58)',offset:.26},{filter:'brightness(1)'}],{delay:60,duration:325})
 }
}
