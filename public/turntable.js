'use strict';
// Build actual 3D views progressively. A coarse full turn is usable first.
importScripts('studio.js?v=11');
let wake,stride=8,frame=0,paused=true;
function build(){
 if(paused)return;
 const buffers=[];
 for(let side=0;side<2;side++){
  const pixels=new Uint8ClampedArray(spinSize*spinSize*4);
  rasterize(pixels,spinSize,0,side,.35+Math.PI*2*frame/spinFrames);
  buffers.push(pixels.buffer)
 }
 postMessage({frame,buffers},buffers);
 frame+=stride===8?stride:stride*2;
 if(frame>=spinFrames){
  if(stride===1){close();return}
  stride/=2;frame=stride
 }
 wake=setTimeout(build,4)
}
onmessage=e=>{
 if(!e.data){paused=true;clearTimeout(wake);return}
 if(paused){paused=false;build()}
}
