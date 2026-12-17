'use strict';
// Exercise the shipped application logic with a small DOM stand-in. No real user data.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const noop=()=>{},elements=new Map(),events={};
function element(q){
 if(!elements.has(q))elements.set(q,{
  classList:{toggle:noop,remove:noop},style:{setProperty:noop},dataset:{},addEventListener:noop,
  setAttribute:noop,querySelectorAll:()=>[],clientHeight:667,offsetHeight:320,
  showModal(){this.open=true},close(){this.open=false}
 });
 return elements.get(q)
}
const document={body:element('body'),documentElement:element('html'),querySelector:element,querySelectorAll:()=>[],addEventListener:noop};
const window={addEventListener:noop,scrollTo:noop,matchMedia:()=>({matches:true})};
const files=Array.from(fs.readFileSync('public/index.html','utf8').matchAll(/script src="([^?"]+)/g),m=>m[1]);
let storage=JSON.stringify({done:{'1-1':true},current:1,coords:false,records:[],sound:false,match:{level:1,turns:[[67,13]]}});
const localStorage={getItem:k=>k==='sillage2'?storage:null,setItem(k,v){assert.equal(k,'sillage2');storage=v}};
const context=vm.createContext({window,document,localStorage,assert,console,setTimeout(fn){events.fn=fn},clearTimeout:noop,events});
for(const f of files)vm.runInContext(fs.readFileSync('public/'+f,'utf8'),context,{filename:f});
vm.runInContext(`
assert.equal(data.current,1);
assert.equal(data.coords,false);
assert.equal(xp(),20);
act('resume');assert.equal(s.p.join(), '67,13');
act('undo');assert.equal(s.p.join(), '76,4');
submit(67);events.fn();const resumed=JSON.stringify(s);
lesson(0);act('resume');assert.equal(JSON.stringify(s),resumed);
act('hint');assert.equal(hint.soft,true);assert.equal(hint.a,undefined);act('hide');
for(let stepNo=0;!finished&&stepNo<100;stepNo++){
 submit(choose(s,0,1));if(wait)events.fn()
}
assert(finished);assert.equal(data.match,null);
act('review');assert.equal(mode,'review');act('better');
act('replay0');assert.equal(review,0);
assert(journal().includes('Duel 1'));
for(let i=0;i<themes.length;i++){act('look'+i);assert.equal(document.documentElement.dataset.look,themes[i][0])}
act('close');
for(const i of range(courses.length)){
 lesson(i);demo();demo(1);
 for(const j of range(sets+1)){
  act('study'+i+'-'+j);assert(!objective().includes('{'));
  const grid=boardHTML();act('hint');
  assert.equal(boardHTML(),grid,'hint changed board '+i+'-'+j);
  assert(!/\\b[a-i][1-9]\\b/i.test(feedback+' '+method()));assert(feedback.endsWith('?'));
  act('detail');assert(modal.innerHTML.includes('Montrer la solution'));
  act('reveal');assert(solutions(s,i).includes(hint.a));
  for(let n=0;!done&&n<24;n++)submit(solutions(s,i)[0]);
  assert(done);act('summary');assert(!modal.innerHTML.includes('undefined'));
 }
}
assert.equal(exerciseCount(),432);assert.equal(total(0),36);
assert.equal(xp(),468*20+(data.records[0].won?30:5));
assert(journal().includes('432 exercices sur 432'));assert(journal().includes('Exercice 12'));
lesson(2,7);submit(moves(s.g,...s.p).find(a=>!solutions(s,id).includes(a)));
stats();assert(modal.innerHTML.includes('study2-7'));
lesson(2,7);submit(solutions(s,id)[0]);stats();assert(!modal.innerHTML.includes('study2-7'));
const box={left:0,top:0,width:360,height:360};
for(const w of allWalls){const j=index(w.slice(1));assert.equal(locateWall(box,40*(fileOf(j)+1),40*(row(j)+1),w[0]),w)}
assert.equal(locateWall(box,-1,50,'h'),null);
console.log('Pass: saved duel, undo, replay, 5 themes, 468 hint/solution pairs, XP, Markdown, targeted retries, 128 wall targets.');
`,context)
vm.runInContext(`
const hashes=new Set();
for(let i=0;i<themes.length;i++)for(let side=0;side<2;side++){
 let buffer;
 const context={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:frame=>buffer=frame.data};
 const canvas={width:156,getContext:()=>context};
 paintModel(canvas,i,side);
 const hash=()=>buffer.reduce((a,b)=>(a*31+b)>>>0,7);
 const start=hash();
 assert(buffer.filter((v,j)=>j%4===3&&v>0).length>2500);
 hashes.add(start);
 paintModel(canvas,i,side,.8,.5);assert.notEqual(hash(),start);
 paintModel(canvas,i,side);assert.equal(hash(),start)
}
assert.equal(hashes.size,10);
console.log('Pass: 10 distinct 3D renders, movement frames and return to rest.');
`,context)
