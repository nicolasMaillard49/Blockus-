'use strict';
const themes=[
 ['neo','Néon','Circuit lumineux','09fbdc','ff296d','b878ff'],
 ['keep','Citadelle','Pierre et cuivre','69e1ab','ff6446','ffa446'],
 ['orbit','Orbite','Station en apesanteur','4effd5','ff5463','6dbeff'],
 ['club','Club privé','Noyer et laiton','22ce90','dc3652','f7c971'],
 ['glass','Verre','Cristal givré','4cf6cf','ff7699','cca9ff'],
 ['estate','Old Money','Ivoire, émeraude et or','078359','bd253d','bc924a'],
 ['forest','Nature','Clairière et haies fleuries','25dda3','ff4845','9bc747']
];
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));
function themeOn(){
 document.documentElement.dataset.look=themes[data.theme][0];
 document.querySelector('meta[name=theme-color]').content=['#080c1a','#191713','#060c1b','#081b17','#1a3150','#f4eedd','#082826'][data.theme]
}
// Blender/Cycles plates are orthographic, exactly one pitch per tile. The DOM
// owns all input, legal moves and hints, including while a new style is loading.
const atelier=new Map();
function plate(name){
 if(!atelier.has(name)){
  const img=new Image();
  const task=new Promise(resolve=>{
   img.onload=()=>resolve(img);
   img.onerror=()=>resolve(null);
   img.src='atelier/'+name+'.webp'
  });
  atelier.set(name,{img,task})
 }
 return atelier.get(name).task
}
function readyImage(name){
 const img=atelier.get(name)?.img;
 return img?.complete&&img.naturalWidth?img:null
}
function prepareStage(){
 if(typeof Image==='undefined')return;
 const style=data.theme,root=document.documentElement;
 const home=main.classList.contains('lobby');
 const key=(home?'stage':'grid')+style;
 // Keep only the selected board in the JS cache. CSS keeps the last image
 // visible until its new counterpart is available on the next visit.
 for(const k of atelier.keys())if(/^(grid|stage)/.test(k)&&k!==key)atelier.delete(k);
 const target=home?main.querySelector('.deck'):main.querySelector('.grid');
 if(!target)return;
 const attach=img=>{
  if(!img||!target.isConnected||style!==data.theme)return;
  target.style.setProperty('--plate','url("'+img.src+'")');
  target.classList.add('carved')
 };
 if(readyImage(key))attach(readyImage(key));else plate(key).then(attach);
 if(!home){
  root.style.setProperty('--wall-row',style*100/6+'%');
  if(!readyImage('walls'))plate('walls').then(img=>root.classList.toggle('hasRails',!!img))
 }
 if(style!==0&&motionOn()&&!home)plate('motion')
}
function blit(canvas,img,col,row,cell){
 const size=canvas.width,ctx=canvas.getContext('2d');
 ctx.clearRect(0,0,size,size);
 ctx.drawImage(img,col*cell,row*cell,cell,cell,0,0,size,size)
}
function sculpt(canvas,style,side,spin=.35){
 const sheet=readyImage('models');
 if(!sheet)return false;
 const step=style!==0&&spin>.35?Math.min(4,Math.round((spin-.35)/.182)):0;
 const arc=step&&readyImage('motion');
 if(arc)blit(canvas,arc,side*4+step-1,style-1,140);
 else blit(canvas,sheet,side,style,200);
 return true
}
// Orthographic software renderer. The same geometry runs without a GPU context on iOS.
const models=new Map(),restFrames=new Map();
function makeMesh(style){
 if(models.has(style))return models.get(style);
 const faces=[],pi=Math.PI,TAU=2*pi;
 // Materials 0 lacquer, 1 alloy, 2 light, 3 graphite, 4 glass.
 function lathe(profile,mat=0,sides=36,start=0,arc=TAU){
  for(let n=1;n<profile.length;n++){
   const [r,h]=profile[n-1],[r2,h2]=profile[n];
   const tilt=Math.atan2(r-r2,h2-h);
   function vertex(x,r,y,facet){
    const ang=start+arc*x/sides,normal=sides<=10&&arc===TAU?start+arc*(facet+.5)/sides:ang;
    return [r*Math.cos(ang),y,r*Math.sin(ang),Math.cos(tilt)*Math.cos(normal),Math.sin(tilt),Math.cos(tilt)*Math.sin(normal)]
   }
   for(let j=0;j<sides;j++){
    const a=vertex(j,r,h,j),b=vertex(j+1,r,h,j),c=vertex(j+1,r2,h2,j),d=vertex(j,r2,h2,j);
    if(r>0)faces.push([a,b,c,mat]);if(r2>0)faces.push([a,c,d,mat])
   }
  }
 }
 function ball(r,y,m){lathe(Array.from({length:25},(_,j)=>[r*Math.sin(j*pi/24),y-r*Math.cos(j*pi/24)]),m,36)}
 function rim(r,y,m=1,t=.035){lathe([[r-.025,y],[r,y+.012],[r,y+t],[r-.025,y+t+.016],[0,y+t+.016]],m)}
 const body=[[.29,.03],[.36,.06],[.37,.11],[.35,.15],[.29,.19],[.24,.24],[.19,.3],[.14,.42],[.136,.5],[.18,.55],[.23,.56],[.23,.61],[.16,.65],[0,.66]];
 // Local coordinates face the player at the resting angle. Pitch tilts towards the camera.
 function oval(x,y,z,rx,ry,rz,m,pitch=0,steps=14){
  const co=Math.cos(.35),si=Math.sin(.35),c=Math.cos(pitch),t=Math.sin(pitch);
  const orient=(x,y,z)=>[x*co-z*si,y,x*si+z*co];
  function vertex(i,j){
   const h=i*pi/(steps/2),a=j*TAU/steps;
   const u=Math.cos(a)*Math.sin(h),v=Math.cos(h),w=Math.sin(a)*Math.sin(h);
   const length=Math.hypot(u/rx,v/ry,w/rz);
   return [...orient(x+u*rx,y+v*ry*c+w*rz*t,z+w*rz*c-v*ry*t),
    ...orient(u/rx/length,(v/ry*c+w/rz*t)/length,(w/rz*c-v/ry*t)/length)]
  }
  for(let i=0;i<steps/2;i++)for(let j=0;j<steps;j++){
   const a=vertex(i,j),b=vertex(i,j+1),d=vertex(i+1,j),e=vertex(i+1,j+1);
   if(i)faces.push([a,b,d,m]);if(i+1<steps/2)faces.push([b,e,d,m])
  }
 }
 if(style===0){
  // Floating pilot. The lens, the rear turbine and the ear caps have their own geometry.
  lathe([[0,0],[.26,0],[.355,.044],[.372,.087],[.349,.146],[.28,.181],[0,.18]],3);
  rim(.368,.066,2,.023);
  lathe([[.318,.134],[.282,.174],[.214,.196],[.173,.192]],1);
  for(let n=0;n<6;n++)lathe([[.345,.145],[.302,.18],[.261,.187]],0,6,n*TAU/6,.53);
  oval(0,.27,0,.209,.118,.194,2);
  oval(0,.62,0,.428,.404,.403,0,0,32);
  // Dark gasket and polished visor with a curved luminous upper edge.
  oval(0,.686,.227,.39,.273,.225,1,.41,28);
  oval(0,.685,.247,.382,.261,.227,3,.41,30);
  for(const k of [-1,1]){
   oval(k*.144,.773,.432,.054,.096,.038,2,.43,18);
   oval(k*.144,.796,.461,.024,.051,.016,8,.43,12);
   oval(k*.401,.604,0,.109,.177,.169,3,0,18);
   oval(k*.456,.617,0,.076,.143,.138,1,0,18);
   oval(k*.486,.621,0,.059,.11,.105,0);
   oval(k*.516,.628,0,.036,.067,.067,2);
  }
  // Rear jet: nested rings catch the light when the pilot turns its back.
  oval(0,.679,-.32,.259,.256,.128,3,-.24,22);
  oval(0,.696,-.368,.224,.223,.097,1,-.24,22);
  oval(0,.701,-.4,.187,.186,.08,2,-.24,22);
  oval(0,.708,-.43,.144,.143,.067,3,-.24,20);
  oval(0,.719,-.466,.085,.085,.046,2,-.24,20);
  oval(0,.72,-.497,.05,.05,.023,8,-.24);
  for(const k of [-1,1])oval(k*.279,.84,-.16,.045,.089,.129,1,-.47);
  oval(0,.998,-.03,.099,.048,.095,3);
  oval(0,1.05,-.03,.025,.089,.025,1);
  oval(0,1.123,-.03,.065,.065,.065,2);
 }else if(style===1){
  lathe([[.36,0],[.41,.05],[.41,.16],[.35,.2],[.29,.24],[.24,.66],[.36,.76],[.36,.85],[0,.85]],0,18);
  rim(.4,.1);rim(.31,.69);rim(.37,.8);lathe([[0,.86],[.215,.86]],3);
  for(let j=0;j<7;j++)lathe([[.36,.84],[.36,1.025],[.33,1.05],[.21,1.05],[.21,.84]],0,4,j*TAU/7,TAU*.092);
  oval(0,.424,.255,.144,.208,.052,1);oval(0,.424,.274,.087,.15,.049,3);
  oval(0,.408,.317,.055,.092,.03,2)
 }else if(style===2){
  // A small ringed planet above a magnetic stand.
  lathe([[0,0],[.28,.018],[.34,.074],[.29,.16],[.14,.21],[0,.21]],3);
  rim(.33,.077,1);rim(.22,.18,2);
  ball(.367,.65,0);
  lathe([[.38,.644],[.486,.644],[.514,.66],[.514,.69],[.38,.69]],1);
  lathe([[.514,.665],[.54,.675],[.54,.696],[.516,.698]],2);
  oval(-.344,.936,-.084,.092,.092,.092,1);
  oval(.312,1.007,.115,.06,.06,.06,2)
 }else if(style===6){
  // Forest companions, ivory stems with a wide, spotted mushroom cap.
  oval(0,.078,0,.35,.088,.31,6);
  for(const k of [-1,1])oval(.145*k,.127,.123,.114,.098,.155,1);
  oval(0,.365,0,.255,.312,.254,5,0,24);
  for(const k of [-1,1])oval(.097*k,.374,.238,.033,.062,.025,7,.2);
  lathe([[0,.552],[.27,.568],[.398,.62],[.449,.682],[0,.688]],5);
  lathe([[.37,.618],[.43,.638],[.457,.682],[.445,.781],[.395,.888],[.31,.98],[.205,1.037],[.12,1.061],[0,1.07]],0);
  for(let n=0;n<7;n++){
   const a=n*TAU/7;
   oval(.371*Math.sin(a),.868,.371*Math.cos(a),.074,.074,.074,5,0,10)
  }
  oval(-.092,1.045,.074,.109,.041,.096,5);
  oval(.158,1.021,-.08,.063,.042,.076,5)
 }else if(style===5){
  // Turned enamel pawn with a stepped foot and a gold finial.
  lathe([[0,0],[.34,0],[.39,.06],[.39,.12],[.36,.16],[.27,.20],[.24,.23],[.25,.27],[.18,.34],[.13,.46],[.115,.55],[.17,.60],[.22,.63],[0,.65]]);
  rim(.394,.075,1,.04);rim(.28,.205,1,.018);rim(.239,.585,1,.04);
  lathe([[0,.635],[.19,.67],[.269,.757],[.27,.83],[.205,.925],[.09,.984],[0,1.005]],0,10);
  rim(.146,.96,1,.014);ball(.077,1.034,1)
 }else{
  const m=style===4?4:0;
  lathe(body,m);rim(.37,.07,1);rim(.23,.55,1);
  if(style===3){
   rim(.265,.2,1,.014);ball(.293,.822,m);
   rim(.30,.805,1,.023);ball(.068,1.109,1)
  }else{
   lathe([[0,.55],[.16,.60],[.277,.68],[.305,.776],[.281,.885],[.193,.985],[.074,1.064],[0,1.166]],4,28);
   oval(-.108,.87,.179,.04,.11,.033,2,.38);rim(.315,.18,2,.018)
  }
 }
 models.set(style,faces);return faces
}
function paintModel(canvas,style,side,spin=.35,lift=0){
 if(sculpt(canvas,style,side,spin))return;
 const size=canvas.width,context=canvas.getContext('2d');
 const key=[style,side,size].join('.');
 if(spin===.35&&restFrames.has(key)){context.putImageData(restFrames.get(key),0,0);return}
 const frame=context.createImageData(size,size);
 rasterize(frame.data,size,style,side,spin,lift);
 context.putImageData(frame,0,0);
 if(spin===.35)restFrames.set(key,frame)
}
function rasterize(buf,size,style,side,spin,lift=0){
 const depth=new Float32Array(size*size).fill(-10);
 const color=rgb(themes[style][side+3]),metal=rgb(['a9c5e0','edb677','cddffb','ffd776','e3fcff','f1c562','efba61'][style]);
 const colors=[color,metal,color,[12,19,40],color,[255,224,165],[86,152,43],[12,7,5],[222,248,255]],scale=size*(style===0?.717:.74);
 const az=Math.cos(spin),bz=Math.sin(spin),el=.45+lift*.18,c=Math.cos(el),t=Math.sin(el);
 function project([x,y,z,nx,ny,nz]){
  const X=x*az+z*bz,Z=z*az-x*bz,NX=nx*az+nz*bz,NZ=nz*az-nx*bz;
  return [size*.5+X*scale,size*.829-(y*c-Z*t)*scale,y*t+Z*c,NX,ny,NZ]
 }
 for(const [a,b,d,m] of makeMesh(style)){
  const [x0,y0,z0,n0,h0,k0]=project(a),[x1,y1,z1,n1,h1,k1]=project(b),[x2,y2,z2,n2,h2,k2]=project(d);
  const ax=x1-x0,ay=y1-y0,bx=x2-x0,by=y2-y0,det=ax*by-ay*bx;
  if(Math.abs(det)<.001)continue;
  const left=Math.max(0,Math.floor(Math.min(x0,x1,x2))),right=Math.min(size-1,Math.ceil(Math.max(x0,x1,x2)));
  const top=Math.max(0,Math.floor(Math.min(y0,y1,y2))),bottom=Math.min(size-1,Math.ceil(Math.max(y0,y1,y2)));
  const base=colors[m];
  for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
   const u=((x+.5-x0)*by-(y+.5-y0)*bx)/det,v=((y+.5-y0)*ax-(x+.5-x0)*ay)/det,f=1-u-v;
   if(u<-.00001||v<-.00001||f<-.00001)continue;
   const pix=y*size+x,z=f*z0+u*z1+v*z2;
   if(z<depth[pix])continue;depth[pix]=z;
   let nx=n0*f+n1*u+n2*v,ny=h0*f+h1*u+h2*v,nz=k0*f+k1*u+k2*v;
   const norm=1/Math.sqrt(nx*nx+ny*ny+nz*nz);nx*=norm;ny*=norm;nz*=norm;
   const facing=Math.max(0,ny*t+nz*c);
   const edge=Math.pow(1-facing,3);
   const diff=Math.max(0,-.55*nx+.72*ny+.42*nz);
   const spec=Math.pow(Math.max(0,-.345*nx+.678*ny+.649*nz),m===1?52:26);
   const rim=Math.max(0,.84*nx+.35*ny-.4*nz);
   const glint=Math.pow(Math.max(0,.68*nx+.33*ny+.65*nz),18);
   const lit=m===2?1.35:m===4?.37+.42*diff+edge: .35+.75*diff+.27*rim+.27*edge;
   let highlight=spec*176+glint*84+edge*44+rim*17;
   if(m===0&&style===0)highlight+=20*diff+edge*55;
   if(m===3||m===7)highlight=spec*70+glint*36+edge*21;
   if(style===0&&m===3){
    const glass=Math.max(0,ny*c-nz*t);
    highlight+=glass*glass*83+Math.max(0,glass-.46)*27;
   }
   if(m===8)highlight+=145;
   if(m===5||m===6)highlight*=.33;
   if(m===1)highlight+=25*Math.sin(ny*14+nx*4+spin)+35;
   if(m===2)highlight=65+spec*190+edge*62;
   if(m===4)highlight+=85*edge+56*Math.pow(Math.sin(ny*4+1),8);
   const i=pix*4;for(let j=0;j<3;j++)buf[i+j]=base[j]*lit+highlight;
   buf[i+3]=m===4?Math.min(255,150+edge*118+highlight):255
  }
 }
}
const TAU_SPIN=2*Math.PI,spinFrames=160,spinSize=120;
function modelHTML(style,side,preview=false){
 const size=preview?112:style===0?(failedSpin?spinSize:160):200;
 return '<canvas width="'+size+'" height="'+size+'" class="'+(preview?'sample':'pawn '+(side?'red':'green'))+'" data-model="'+style+'" data-side="'+side+'" aria-hidden="true"></canvas>'
}
function drawModels(scope=document){
 for(const el of scope.querySelectorAll('canvas[data-model]'))paintModel(el,+el.dataset.model,+el.dataset.side);
 if(typeof Image!=='undefined'&&!readyImage('models')){
  plate('models').then(sheet=>{
   if(!sheet)return;
   for(const el of scope.querySelectorAll('canvas[data-model]')){
    if(el.isConnected&&el.lastFrame==null)sculpt(el,+el.dataset.model,+el.dataset.side)
   }
  })
 }
 if(scope===main){prepareStage();syncSpin()}
}
function rotatePiece(el,wait,duration,leap){
 const style=+el.dataset.model,side=+el.dataset.side,start=performance.now()+wait;
 if(style===0)return; // The idle turntable keeps turning throughout the jump.
 let last=0;
 function spin(now){
  if(!el.isConnected)return;
  const f=(now-start)/duration;
  if(f>=1){paintModel(el,style,side);return}
  if(f>0&&now-last>32){last=now;const arc=Math.sin(Math.PI*f);paintModel(el,style,side,.35+arc*(leap?.92:.42),arc*(leap?.8:.25))}
  requestAnimationFrame(spin)
 }
 requestAnimationFrame(spin)
}
// The same phase survives rerendering, jumping, and the bot's reply.
// Limit the cache to one shared pair of 120px turntables (about 18 MiB).
let failedSpin=false,spinning=false;
let spinWorker=null,spinHandle=0,spinTime=0,spinLast=0,spinTargets=[];
const spinCache=new Map();
function syncSpin(){
 if(spinHandle){cancelAnimationFrame(spinHandle);spinHandle=0}
 spinTargets=[];
 const active=data.theme===0&&motionOn()&&!document.hidden;
 if(spinWorker)spinWorker.postMessage(active);
 if(data.theme!==0){
  atelier.delete('spin0');atelier.delete('spin1');spinning=false
 }
 if(!active)return;
 spinTargets=Array.from(main.querySelectorAll('.pawn[data-model="0"]'));
 if(!spinTargets.length)return;
 if(!failedSpin&&typeof Image!=='undefined'){
  if(!readyImage('spin0')||!readyImage('spin1')){
   if(!spinning){
    spinning=true;
    Promise.all([plate('spin0'),plate('spin1')]).then(pair=>{
     if(data.theme!==0)return;
     spinning=false;failedSpin=pair.some(img=>!img);
     if(failedSpin)for(const el of spinTargets){
      el.width=el.height=spinSize;
      paintModel(el,0,Number(el.dataset.side))
     }
     syncSpin()
    })
   }
   return
  }
  spinLast=0;spinHandle=requestAnimationFrame(turntableTick);return
 }
 if(!spinWorker&&spinCache.size<spinFrames&&typeof Worker!=='undefined'){
  try{
   const worker=new Worker('turntable.js?v=8');spinWorker=worker;
   worker.onmessage=({data:{frame,buffers}})=>{
    spinCache.set(frame,buffers.map(buffer=>new ImageData(new Uint8ClampedArray(buffer),spinSize,spinSize)));
    if(spinCache.size===spinFrames){worker.terminate();spinWorker=null}
   };
   worker.onerror=()=>{worker.terminate();spinWorker=null};
   worker.postMessage(true)
  }catch{spinWorker=null}
 }
 spinLast=0;spinHandle=requestAnimationFrame(turntableTick)
}
function turntableTick(now){
 spinHandle=0;
 if(document.hidden||!motionOn()||!spinTargets[0]?.isConnected)return;
 const elapsed=spinLast?now-spinLast:0;
 const baked=!failedSpin&&readyImage('spin0')&&readyImage('spin1');
 if(!spinLast||elapsed>=(baked||spinWorker||spinCache.size===spinFrames?20:52)){
  spinTime+=Math.min(90,elapsed);spinLast=now;
  for(const el of spinTargets){
   const side=Number(el.dataset.side);
   const phase=2*Math.PI*spinTime/(side?6100:5600);
   const angle=(side?-1:1)*(phase-.37*Math.sin(phase));
   if(baked){
    const j=Math.round(96*(phase-.46*Math.sin(phase))/TAU_SPIN)%96;
    if(el.lastFrame!==j){blit(el,readyImage('spin'+side),j%12,Math.floor(j/12),160);el.lastFrame=j}
    continue
   }
   const frame=(Math.round(angle*spinFrames/(2*Math.PI))%spinFrames+spinFrames)%spinFrames;
   // While the worker fills in the intermediate views, display a cached
   // nearby angle instead of racing it with another render on the UI thread.
   const view=spinWorker?[1,2,4,8].map(n=>Math.round(frame/n)*n%spinFrames).find(n=>spinCache.has(n)):frame;
   if(view===undefined||el.lastFrame===view)continue;
   el.lastFrame=view;
   const pixels=spinCache.get(view)?.[side];
   if(pixels)el.getContext('2d').putImageData(pixels,0,0);
   else paintModel(el,0,side,.35+angle)
  }
 }
 spinHandle=requestAnimationFrame(turntableTick)
}
