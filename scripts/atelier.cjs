'use strict';
// Exercise the shipped sprite selection with actual atlas dimensions.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({assert,console,fs,performance,window:{},document:{hidden:false},motionOn:()=>true,requestAnimationFrame:()=>1});
vm.runInContext(fs.readFileSync('public/studio.js','utf8'),context);
vm.runInContext(`
function imageFixture(key,w,h){
 const b=fs.readFileSync('public/atelier/'+key+'.webp');
 assert.equal(b.toString('ascii',8,12),'WEBP');
 const tag=b.toString('ascii',12,16);
 const size=tag==='VP8X'?[b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1]:[b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383];
 assert.deepEqual(size,[w,h]);
 atelier.set(key,{img:{key,complete:true,naturalWidth:w,naturalHeight:h}})
}
for(let i=0;i<7;i++){
 imageFixture('grid'+i,900,900);imageFixture('stage'+i,780,520)
}
imageFixture('walls',448,644);
imageFixture('models',400,1400);imageFixture('motion',1120,840);
imageFixture('spin0',1920,1280);imageFixture('spin1',1920,1280);
imageFixture('mark',512,512);
const used=new Set();
function probe(side){
 const c={clearRect(){},drawImage(img,x,y,w,h){
  assert(x>=0&&y>=0&&x+w<=img.naturalWidth&&y+h<=img.naturalHeight);
  used.add([img.key,x,y].join('-'))
 }};
 return {width:160,isConnected:true,dataset:{side},getContext:()=>c}
}
for(let n=0;n<7;n++)for(const side of [0,1]){
 const canvas=probe(side);paintModel(canvas,n,side);
 if(n)for(let f=1;f<=4;f++)paintModel(canvas,n,side,.35+f*.182);
}
assert.equal(used.size,14+48);
spinTargets=[probe(0),probe(1)];
for(let time=1;time<6300;time+=21)turntableTick(time);
assert.equal(used.size,14+48+192);
console.log('Pass: 7 boards, 7 stages, walls, 14 models, 48 motion frames, 192 neon views.');
`,context)
const manifest=JSON.parse(fs.readFileSync('public/blockus.webmanifest'));
assert.equal(manifest.name,'Blockus');
const html=fs.readFileSync('public/index.html','utf8');
assert(!html.includes('Sillage'));assert(html.includes('Blockus'));
for(const icon of manifest.icons)assert(fs.existsSync('public/'+icon.src.split('?')[0]));
