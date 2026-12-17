'use strict';
// A single local mix for Web Audio and the HTML media fallback. Include audible
// midrange harmonics so a phone speaker can reproduce the impact without a sub.
const hz=24000;
const sounds=new Map();
function synth(theme,good,event,side){
 const key=[theme,good,event,side].join('/');
 if(sounds.has(key))return sounds.get(key);
 const samples=new Float32Array(hz*(event==='brilliant'||good===2?1.32:event==='wall'||event==='test'?.96:.76));
 const root=[330,294,247,262,392,220,440][theme]*(side?.83:1);
 const tau=2*Math.PI;
 let end=0;
 function tone(f,start,duration,level,finish=f,metal=0){
  const n=Math.floor(duration*hz),offset=Math.floor(start*hz);
  const factor=Math.pow(finish/f,1/n);
  let phase=0;
  for(let i=0;i<n&&i+offset<samples.length;i++){
   const env=Math.min(1,i/76)*Math.exp(-5*i/n)*Math.min(1,(n-i)/110);
   phase+=tau*f/hz;f*=factor;
   samples[offset+i]+=level*env*(Math.sin(phase)+metal*Math.sin(phase*2.013)+metal*.44*Math.sin(phase*3.07))
  }
  end=Math.max(end,offset+n)
 }
 function noise(start,duration,level){
  let x=0,seed=571;
  const n=Math.floor(duration*hz),off=Math.floor(start*hz);
  for(let i=0;i<n;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   x=.7*x+.3*(seed/2147483648-1);
   samples[off+i]+=x*level*Math.min(1,i/24)*Math.exp(-7*i/n)
  }
  end=Math.max(end,off+n)
 }
 const voices=[1,.72,1.35,1,1.5,1,1];
 function strike(f,start,level){
  const p=f*voices[theme],duration=[.31,.27,.39,.5,.61,.68,.32][theme];
  tone(p*(theme===0?1.12:1),start,duration,level,theme===2?p*.65:p,[.16,.33,.13,.22,.07,.29,.12][theme]);
  tone(p*[2,2.71,1.5,3.01,2.13,2.004,3][theme],start+.006,duration*.55,level*.28);
  if(theme===1||theme===5)noise(start,.072,.15)
 }
 if(event==='tap'){
  tone(root*1.6,0,.105,.23,root*1.3,.24)
 }else if(event==='brilliant'){
  for(const [j,n] of [0,7,12,16,19].entries())strike(root*2**(n/12),.068*j,.28);
  tone(root*.5,.17,.9,.29,root*.5,.3);
  tone(root*2,.3,.85,.16);tone(root*3,.32,.78,.13)
 }else if(event==='wall'){
  // Charging sweep, contact, low body, then a short metallic tail.
  tone(245,0,.104,.21,1310,.18);
  noise(.045,.31,.94);tone(435,.044,.23,.49,105,.34);
  tone(191,.045,.53,.44,63,.31);tone(670,.05,.19,.23,365,.1);
  strike(root*1.5,.091,.26);strike(root,.161,.21);
  if(theme===6){tone(1120,.19,.15,.13,1690);tone(1680,.3,.18,.12,1180)}
 }else if(good===0){
  tone(349,0,.21,.33,311,.14);tone(261,.103,.31,.31,217,.16)
 }else if(good===2||event==='test'){
  const notes=good===2?[0,4,7,12,16]:[0,7,12];
  notes.forEach((v,i)=>strike(root*2**(v/12),i*.093,.33))
 }else{
  noise(0,.068,.25);tone(309,0,.137,.24,141,.13);
  strike(root*1.35,.007,.39);
  if(event==='leap'){tone(root,.02,.23,.21,root*2);strike(root*2,.153,.28)}
 }
 end=Math.min(end,samples.length);
 const out=samples.slice(0,Math.min(samples.length,end+Math.round(.09*hz)));
 for(let j=0;j<out.length;j++){
  const echo=j>2160?out[j-2160]*.115:0;
  out[j]=Math.tanh((out[j]+echo)*1.48)*.89
 }
 for(let i=1;i<=128;i++)out[out.length-i]*=i/128;
 if(sounds.size>=32)sounds.delete(sounds.keys().next().value);
 sounds.set(key,out);return out
}
function wavBlob(pcm,volume){
 const buf=new ArrayBuffer(44+pcm.length*2),view=new DataView(buf);
 const u16=(at,n)=>view.setUint16(at,n,true),u32=(at,n)=>view.setUint32(at,n,true);
 const str=(at,s)=>{for(let i=0;i<s.length;i++)view.setUint8(at+i,s.charCodeAt(i))};
 str(0,'RIFF');u32(4,buf.byteLength-8);str(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,1);
 u32(24,hz);u32(28,hz*2);u16(32,2);u16(34,16);str(36,'data');u32(40,pcm.length*2);
 for(let i=0;i<pcm.length;i++)view.setInt16(44+2*i,pcm[i]*32767*volume,true);
 return new Blob([buf],{type:'audio/wav'})
}
let ctx=null,bus=null,unlocked=false,mediaOnly=false;
const sources=new Set();
let player=null,track=null;
function sessionType(type){
 try{if(navigator.audioSession&&navigator.audioSession.type!==type)navigator.audioSession.type=type}catch{}
}
function soundStatus(msg){
 const el=document.querySelector('[data-sound-status]');
 if(el)el.textContent=msg
}
function hush(){
 if(bus)bus.gain.value=0;
 for(const source of sources)try{source.stop()}catch{}
 sources.clear();
 if(player)player.pause();
 if(track){URL.revokeObjectURL(track);track=null}
 sessionType('auto')
}
function unlock(){
 if(!data.sound||!data.volume||document.hidden)return false;
 unlocked=true;
 sessionType('playback');
 if(data.useMedia||mediaOnly)return false;
 try{
  if(!ctx||ctx.state==='closed'){
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!Context)return false;
   ctx=new Context();
   bus=ctx.createGain();bus.connect(ctx.destination);
   const silent=ctx.createBufferSource();
   silent.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
   silent.connect(bus);silent.start()
  }
  bus.gain.value=data.volume/100;
  if(ctx.state!=='running')ctx.resume()?.catch(()=>{});
  return true
 }catch{return false}
}
function playMedia(pcm){
 try{
  if(!player){player=new Audio();player.preload='auto'}
  player.pause();
  if(track)URL.revokeObjectURL(track);
  const url=track=URL.createObjectURL(wavBlob(pcm,data.volume/100));
  player.src=url;
  player.play()?.then(()=>{if(url===track)soundStatus('Lecture multimédia en cours.')})
   .catch(()=>{if(url===track)soundStatus('Lecture bloquée. Touche Tester le son.')})
 }catch{soundStatus('Lecture indisponible sur ce navigateur.')}
}
function chime(good=1,event='',side=0,accent=''){
 if(!data.sound||!data.volume||document.hidden)return;
 const ready=unlock();
 let pcm=synth(data.theme,good,event,side);
 if(accent){
  const cue=synth(data.theme,accent==='win'?2:1,accent==='star'?'brilliant':'win',side);
  const delay=Math.round(hz*(event==='wall'?.18:.125));
  const mix=new Float32Array(Math.max(pcm.length,delay+cue.length));
  mix.set(pcm);
  for(let i=0;i<cue.length;i++)mix[i+delay]=Math.tanh(mix[i+delay]+cue[i]);
  pcm=mix
 }
 if(!ready||ctx.state!=='running')return playMedia(pcm);
 try{
  const source=ctx.createBufferSource(),buffer=ctx.createBuffer(1,pcm.length,hz);
  buffer.getChannelData(0).set(pcm);source.buffer=buffer;
  const pan=ctx.createStereoPanner?.();
  if(pan){pan.pan.value=side?.16:-.12;source.connect(pan);pan.connect(bus)}else source.connect(bus);
  sources.add(source);source.onended=()=>{sources.delete(source);source.disconnect();pan?.disconnect()};
  source.start();
  if(event==='test')soundStatus('Test lancé. Si tu n’entends rien, essaie la sortie multimédia.')
 }catch{mediaOnly=true;playMedia(pcm)}
}
function testSound(){
 if(!data.sound||!data.volume){data.sound=true;data.volume=data.volume||70;save();settings()}
 mediaOnly=false;chime(1,'test')
}
function moveSound(a,old,k,accent=''){
 const jump=!iswall(a)&&Math.abs(fileOf(a)-fileOf(old.p[k]))+Math.abs(row(a)-row(old.p[k]))>1;
 chime(1,iswall(a)?'wall':jump?'leap':'step',k,accent)
}
for(const event of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(event,unlock,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)hush();else if(unlocked)unlock();
 syncSpin()
});
window.addEventListener('pageshow',()=>{if(unlocked)unlock();syncSpin()});
window.addEventListener('pagehide',hush);
