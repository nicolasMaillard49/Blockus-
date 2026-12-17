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
  // Micro-drone with a ceramic shell, smoked visor and lit optical sensors.
  lathe([[0,0],[.28,0],[.35,.04],[.375,.1],[.34,.18],[.23,.225],[0,.225]],3);
  rim(.374,.076,2,.041);
  oval(0,.27,0,.248,.17,.22,0);
  oval(0,.604,0,.436,.392,.408,0,0,28);
  for(const k of [-1,1]){
   oval(k*.41,.59,0,.08,.146,.138,3);
   oval(k*.455,.6,0,.044,.096,.107,2);
  }
  oval(0,.695,.242,.356,.239,.21,3,.43,26);
  for(const k of [-1,1])oval(k*.14,.774,.409,.051,.092,.044,2,.43);
  oval(0,.985,-.055,.024,.094,.024,3);
  oval(0,1.08,-.055,.07,.07,.07,2)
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
 const size=canvas.width,context=canvas.getContext('2d');
 const key=[style,side,size].join('.');
 if(spin===.35&&restFrames.has(key)){context.putImageData(restFrames.get(key),0,0);return}
 const frame=context.createImageData(size,size),buf=frame.data,depth=new Float32Array(size*size).fill(-10);
 const color=rgb(themes[style][side+3]),metal=rgb(['a9c5e0','edb677','cddffb','ffd776','e3fcff','f1c562','efba61'][style]);
 const colors=[color,metal,color,[12,19,40],color,[255,224,165],[86,152,43],[12,7,5]],scale=size*.74;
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
   if(m===5||m===6)highlight*=.33;
   if(m===1)highlight+=25*Math.sin(ny*14+nx*4+spin)+35;
   if(m===2)highlight=65+spec*190+edge*62;
   if(m===4)highlight+=85*edge+56*Math.pow(Math.sin(ny*4+1),8);
   const i=pix*4;for(let j=0;j<3;j++)buf[i+j]=base[j]*lit+highlight;
   buf[i+3]=m===4?Math.min(255,150+edge*118+highlight):255
  }
 }
 context.putImageData(frame,0,0);
 if(spin===.35)restFrames.set(key,frame)
}
function modelHTML(style,side,preview=false){
 return '<canvas width="'+(preview?88:156)+'" height="'+(preview?88:156)+'" class="'+(preview?'sample':'pawn '+(side?'red':'green'))+'" data-model="'+style+'" data-side="'+side+'" aria-hidden="true"></canvas>'
}
function drawModels(scope=document){
 for(const el of scope.querySelectorAll('canvas[data-model]'))paintModel(el,+el.dataset.model,+el.dataset.side)
}
function rotatePiece(el,wait,duration,leap){
 const style=+el.dataset.model,side=+el.dataset.side,start=performance.now()+wait;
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
// Synthèse locale. Un instrument et une gamme par décor.
let ctx,bus,echo;
function unlock(){
 if(!data.sound)return;
 try{
  if(!ctx){
   ctx=new (window.AudioContext||window.webkitAudioContext)();
   bus=ctx.createGain();bus.connect(ctx.destination);
   const delay=ctx.createDelay(),wet=ctx.createGain();delay.delayTime.value=.114;wet.gain.value=.145;
   bus.connect(delay);delay.connect(wet);wet.connect(ctx.destination);
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{});
  bus.gain.value=data.volume/100
 }catch{}
}
function note(freq,time,length,amp,type='sine',end=freq,pan=0){
 const o=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner?.();
 o.type=type;o.frequency.setValueAtTime(freq,time);o.frequency.exponentialRampToValueAtTime(end,time+length*.72);
 g.gain.setValueAtTime(.00001,time);g.gain.linearRampToValueAtTime(amp,time+.009);g.gain.exponentialRampToValueAtTime(.00001,time+length);
 o.connect(g);if(p){p.pan.value=pan;g.connect(p);p.connect(bus)}else g.connect(bus);
 o.start(time);o.stop(time+length+.02)
}
function chime(good=1,event='',side=0){
 unlock();if(!data.sound||!ctx||!bus)return;
 const i=data.theme,root=[330,294,247,262,392,220,440][i],at=ctx.currentTime+.006;
 const b=side?.85:1,pan=side?.24:-.2;
 const tune=good===2?[0,4,7,12,16]:good===0?[2,-3]:event==='leap'?[0,7,12]:event==='wall'?[0,-5]:event==='test'?[0,7,12]:[0];
 tune.forEach((v,j)=>{
 const time=at+j*(event==='wall'?.05:.075),f=b*root*Math.pow(2,v/12),a=good===0?.12:.165;
 if(i===0){note(f*1.14,time,.29,a,'sine',f,pan);note(f*2,time,.21,a*.3)}
 if(i===1){note(f*.64,time,.19,a,'triangle',f*.44,pan);note(f*2.7,time,.35,.035);note(f*4.09,time,.17,.025)}
 if(i===2){note(f*1.65,time,.37,.11,'sine',f*.64,pan);note(f*.5,time,.4,a)}
 if(i===3){note(f,time,.56,a,'sine',f,pan);note(f*2.005,time,.29,.05);note(f*3.01,time,.19,.018)}
 if(i===6){
  note(f,time,.36,a,'sine',f*.994,pan);note(f*3,time,.11,.031,'triangle',f*2.7,pan);
  if(!j&&good&&(event==='wall'||event==='test'||good===2)){
   note(1150,time+.077,.14,.037,'sine',1780,pan);
   note(1550,time+.195,.19,.026,'sine',1240,pan)
  }
 }
 if(i===5){
  note(f,time,.73,a*.82,'sine',f,pan);
  note(f*2.002,time,.32,a*.41,'sine',f*2,pan);
  note(f*3.012,time,.16,a*.17,'sine',f*3,pan);
  note(198,time,.052,.045,'triangle',79,pan)
 }
 if(i===4){note(f*1.5,time,.68,.105,'sine',f*1.5,pan);note(f*3.17,time,.49,.032);note(f*4.62,time,.44,.015)}
 });
 if(event==='wall')note(144,at,.28,.26,'triangle',52);
 if(event==='leap')note(root*.6,at,.27,.078,'sine',root*2)
}
function moveSound(a,old,k){
 const jump=!iswall(a)&&Math.abs(fileOf(a)-fileOf(old.p[k]))+Math.abs(row(a)-row(old.p[k]))>1;
 chime(1,iswall(a)?'wall':jump?'leap':'step',k)
}
for(const event of ['pointerdown','touchend','keydown'])document.addEventListener(event,unlock,{passive:true});
