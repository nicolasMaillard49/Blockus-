'use strict';
// Exercise the shipped application logic with a small DOM stand-in. No real user data.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const noop=()=>{},elements=new Map(),events={};
function element(q){
 if(!elements.has(q))elements.set(q,{
  classList:{toggle:noop,remove:noop,add:noop},style:{setProperty:noop},dataset:{},addEventListener:noop,
  setAttribute:noop,querySelectorAll:()=>[],clientHeight:667,offsetHeight:320,
  showModal(){this.open=true},close(){this.open=false}
 });
 return elements.get(q)
}
const document={body:element('body'),documentElement:element('html'),querySelector:element,querySelectorAll:()=>[],addEventListener(type,fn){(events[type]??=[]).push(fn)}};
const window={addEventListener:noop,scrollTo:noop,matchMedia:()=>({matches:true})};
const files=Array.from(fs.readFileSync('public/index.html','utf8').matchAll(/script src="([^?"]+)/g),m=>m[1]);
let storage=JSON.stringify({done:{'1-1':true},current:1,coords:false,records:[],sound:false,match:{level:1,turns:[[67,13]]}});
const localStorage={getItem:k=>k==='sillage2'?storage:null,setItem(k,v){assert.equal(k,'sillage2');storage=v}};
const context=vm.createContext({performance,window,document,localStorage,assert,console,setTimeout(fn){events.fn=fn},clearTimeout:noop,events});
for(const f of files)vm.runInContext(fs.readFileSync('public/'+f,'utf8'),context,{filename:f});
vm.runInContext(`
assert.equal(data.current,1);
assert.equal(data.coords,false);
assert.equal(xp(),20);
assert.equal(mode,'duel');assert.equal(s.p.join(), '67,13');
assert.equal((selector().match(/<button/g)||[]).length,2);
assert(!selector().includes('Pion'));
assert(boardHTML().includes('Aller en'));
act('h');assert.equal(ori,'h');act('h');assert.equal(ori,'p');
act('v');assert.equal(ori,'v');act('v');assert.equal(ori,'p');
act('undo');assert.equal(s.p.join(), '76,4');
submit(67);assert(wait);assert.equal(data.match.turns.length,1);
data=JSON.parse(localStorage.getItem('sillage2'));restoreSession();
assert(wait);assert.equal(s.p[0],67);events.fn();assert(!wait);
assert.equal(data.match.turns.length,1);assert(data.match.turns[0][1]!=null);
const resumed=JSON.stringify(s);
lesson(0,4);act('skipMath');act('hint');act('hide');submit(solutions(s,id)[0]);assert(!done);
const savedExercise=JSON.stringify(s);
data=JSON.parse(localStorage.getItem('sillage2'));restoreSession();
assert.equal(v,4);assert.equal(assisted,true);assert.equal(JSON.stringify(s),savedExercise);
assert.equal(historyTurns.length,1);
act('resume');assert.equal(JSON.stringify(s),resumed);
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
  if(predicting()){
   const q=prediction;assert(q.options.includes(q.answer));assert.equal(q.options.length,4);assert(!/undefined|NaN|Infinity/.test(q.why));
   assert(!boardHTML().includes('Aller en'));assert(!selector().includes('Pion'));
   act('guess'+q.answer);assert(!predicting());assert(modal.innerHTML.includes('Bien calculé'));act('close')
  }
  const grid=boardHTML();act('hint');
  assert.equal(boardHTML(),grid,'hint changed board '+i+'-'+j);
  assert(!/\\b[a-i][1-9]\\b/i.test(feedback+' '+method()));assert(feedback.endsWith('?'));
  act('detail');assert(modal.innerHTML.includes('Montrer la solution'));
  act('reveal');assert(solutions(s,i).includes(hint.a));
  for(let n=0;!done&&n<24;n++)submit(solutions(s,i)[0]);
  assert(done);act('summary');assert(!modal.innerHTML.includes('undefined'));
 }
}
assert.equal(exerciseCount(),660);assert.equal(total(0),44);
assert.equal(xp(),704*20+(data.records[0].won?30:5));
assert(journal().includes('660 exercices sur 660'));assert(journal().includes('Exercice 12'));
lesson(2,7);act('skipMath');submit(moves(s.g,...s.p).find(a=>!solutions(s,id).includes(a)));
stats();assert(modal.innerHTML.includes('study2-7'));
lesson(2,7);act('skipMath');submit(solutions(s,id)[0]);stats();assert(!modal.innerHTML.includes('study2-7'));
const box={left:0,top:0,width:360,height:360};
for(const w of allWalls){const j=index(w.slice(1));assert.equal(locateWall(box,40*(fileOf(j)+1),40*(row(j)+1),w[0]),w)}
assert.equal(locateWall(box,-1,50,'h'),null);
console.log('Pass: saved duel, undo, replay, 7 themes, 704 hint/solution pairs, XP, Markdown, targeted retries, 128 wall targets.');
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
assert.equal(hashes.size,2*themes.length);
console.log('Pass: 14 distinct 3D renders, movement frames and return to rest.');
`,context)
vm.runInContext(`
lesson(4);const startGrid=boardHTML(),initialCount=data.hints[key(4,0)];
assert(main.innerHTML.includes('Astuce de Milo'));
act('peek');assert(modal.open);assert.equal(boardHTML(),startGrid);
assert(modal.innerHTML.includes('L’astuce de Milo'));assert(modal.innerHTML.includes(method()));
assert(modal.innerHTML.includes('Montrer la solution'));
act('close');act('peek');assert.equal(data.hints[key(4,0)],initialCount+1);
act('reveal');assert(solutions(s,id).includes(hint.a));assert(!modal.open);
act('hide');data.assist=false;startGame();assert(!main.innerHTML.includes('Astuce de Milo'));
assert(fingerLift(box,'v')>=89);assert(fingerLift(box,'h')>=72);
window.innerHeight=332;
const wide={left:0,top:39,width:250,height:250};
for(const o of ['h','v']){
 const y=wide.top+wide.height*8/9+fingerLift(wide,o);
 assert(y<=310);assert.equal(aimedWall(wide,100,y,o,true),locateWall(wide,100,wide.top+wide.height*8/9,o))
}
delete window.innerHeight;
assert.equal(new Set(themes.map((_,i)=>landscape(i))).size,7);
assert.equal(data.theme,6);assert(hedge('vb3').includes('rotate(90)'));
let tries=0;
for(let size of [235,284,343,389,402,760]){
 const rect={left:15,top:82,width:size,height:size};
 for(let w of allWalls){
  const n=index(w.slice(1)),x=rect.left+size*(fileOf(n)+1)/9,y=rect.top+size*(row(n)+1)/9;
  const offset=fingerLift(rect,w[0]);
  assert(offset>0);
  assert.equal(aimedWall(rect,x,y+offset,w[0],true),w);
  assert.equal(aimedWall(rect,x,y,w[0],false),w);
  assert.equal(aimedWall(rect,x,rect.top-1,w[0],true),null);
  assert.equal(aimedWall(rect,x,rect.top+size+offset+1,w[0],true),null);
  tries++
 }
}
console.log('Pass: Milo hint, one count on reopening, disabled assistance, '+tries+' touch and mouse targets, off-grid cancellation.');
`,context)
vm.runInContext(`
const testGrid=document.querySelector('.focus .grid');
testGrid.isConnected=true;
testGrid.getBoundingClientRect=()=>box;
testGrid.querySelector=()=>null;
let preview;
testGrid.appendChild=el=>{preview=el.dataset.w};
document.createElement=()=>({dataset:{},setAttribute(){},style:{setProperty(){}},remove(){}});
document.body.appendChild=()=>{};
const handle={dataset:{a:'h'},closest(){return this},setPointerCapture(){},hasPointerCapture(){return false}};
function fire(type,x,y){
 for(const fn of events[type])fn({pointerType:'touch',pointerId:6,isPrimary:true,button:0,target:handle,clientX:x,clientY:y,preventDefault(){}})
}
for(const orientation of ['h','v']){
 handle.dataset.a=orientation;
 const dy=fingerLift(box,orientation);
 for(const y of [40,160,320]){
  startGame();fire('pointerdown',180,490);fire('pointermove',160,y+dy);
  const w=locateWall(box,160,y,orientation);assert.equal(preview,w);
  assert.equal(s.walls.length,0);fire('pointerup',160,y+dy);
  assert.equal(s.walls.join(),w);assert.equal(drag,null);
  assert.equal(ori,'p');assert(boardHTML().includes('class="hedge"'));
 }
 startGame();fire('pointerdown',180,490);fire('pointermove',160,160+dy);
 fire('pointerup',-3,160+dy);assert.equal(s.walls.length,0);
 fire('pointerdown',180,490);fire('pointermove',160,160+dy);
 fire('pointercancel',160,160+dy);assert.equal(drag,null);assert.equal(s.walls.length,0);
}
console.log('Pass: simulated touch drags, matching release, outside release, pointer cancellation.');
`,context)
vm.runInContext(`
const allDone=data.done;
data.done={};
for(let i=0;i<44;i++)data.done[key(i,0)]=true;
assert.equal(total(0),44);assert.equal(exerciseCount(),0);
catalog(true);assert(modal.innerHTML.includes('Commencer · Exercice 1'));
for(let i=0;i<660;i++){
 const j=nextExercise();assert.equal(seriesInfo(...j).number,i+1);
 data.done[key(...j)]=true
}
assert.equal(nextExercise(),null);
delete data.done[key(14,3)];
act('continue');assert.equal(id,14);assert.equal(v,3);
data.done=allDone;
assert.equal(eloResult(1000,1000,true).delta,16);
assert.equal(eloResult(1000,1000,false).delta,-16);
assert(eloResult(1000,1600,true).delta>16);
assert(eloResult(1000,600,false).delta< -16);
const currentRating=data.elo;
assert.equal(currentRating,data.records[0].elo.after);
act('replay0');assert(modal.innerHTML.includes('Précision estimée'));
for(let i=0;i<historyTurns.length;i++){
 act('turn'+i);assert.equal(review,i);
 const report=reviewTurn(historyTurns[i]);
 assert(report.grade>=0&&report.grade<=3);
 if(report.grade){act('better');assert.equal(hint.a,report.best.a)}
 if(historyTurns[i].b!=null){
  act('reply');assert(showReply);assert.deepEqual(s,play(report.actual.t,historyTurns[i].b,1))
 }
 act('overview')
}
assert.equal(data.elo,currentRating);
data.records.unshift({level:0,turns:[[67,13]],won:false});
act('replay0');assert(!modal.innerHTML.includes('undefined'));assert.equal(data.elo,currentRating);
const savedRecords=data.records;data.records=[];
const target=adaptiveRating();data.records=[{won:true},{won:true}];assert(adaptiveRating()>target);
data.records=[{won:false},{won:false}];assert(adaptiveRating()<target);data.records=savedRecords;
assert.equal(roster.length,13);
for(const n of [...ordered,adaptive]){
 setup(n);assert(modal.innerHTML.includes(bots[n]));
 for(const pos of [state(),state('d4','e4','he6 vb4'),state('a7','e2','',[0,0])]){
  const a=rivalMove(pos,n,rating(n));
  assert(actionList(pos,1).some(o=>o.a===a));
  if(pos.p[1]===index('e2'))assert.equal(a,index('e1'))
 }
}
ladder();assert(modal.innerHTML.includes('Rang '));
console.log('Pass: sequential 660 exercises, saved Elo, 13 rivals, adaptive difficulty, review and legacy replays.')
`,context)
vm.runInContext(`
for(let i=0;i<44;i++)for(let pack=0;pack<3;pack++){
 act('pack'+i+'-'+pack);
 assert.equal((modal.innerHTML.match(/exerciseItem/g)||[]).length,5);
 assert(modal.innerHTML.includes('Facile')&&modal.innerHTML.includes('Expert'))
}
for(let i=36;i<40;i++)for(let j=0;j<=15;j++){
 lesson(i,j);act('skipMath');
 let count=0;
 while(!done&&count++<15){
  const a=solutions(s,i)[0];
  submit(a);
  if(count===1){
   const check=JSON.stringify(s);
   data=JSON.parse(localStorage.getItem('sillage2'));restoreSession();
   assert.equal(JSON.stringify(s),check)
  }
 }
 assert(done);act('summary');assert(modal.innerHTML.includes('Comparer les défenses'));
 for(let k=0;k<historyTurns.length-1;k++){
  act('branch'+k);
  assert(!/NaN|undefined|Infinity/.test(modal.innerHTML));
  assert(modal.innerHTML.includes('class="used"'))
 }
}
console.log('Pass: 132 series, all advanced checkpoints and defensive branch comparisons.');
`,context)
vm.runInContext(`
let questionsTested=0,secondWalls=0;
for(let i=0;i<courses.length;i++)for(let j=1;j<=15;j++){
 const q=forecast(position(i,j),i,j);
 assert.equal(!!q,seriesInfo(i,j).step>=3);
 if(q){
  questionsTested++;assert.equal(new Set(q.options).size,4);
  assert(q.options.includes(q.answer));assert(Number.isInteger(q.answer));
  if(q.mark!=null)assert(actionList(position(i,j),0).some(o=>o.a===q.mark))
 }
}
lesson(43,15);
assert(predicting());
data=JSON.parse(localStorage.getItem('sillage2'));restoreSession();
assert(predicting());act('mathHelp');act('close');
act('guess'+prediction.options.find(n=>n!==prediction.answer));
assert(assisted&&!predicting());assert(modal.innerHTML.includes('À revoir'));act('close');
for(let i=40;i<44;i++)for(let j=0;j<=15;j++){
 lesson(i,j);act('skipMath');
 const p=s;
 submit(p.pair.trap[0]);assert(bad);assert(!done);assert(feedback.includes('réponse'));
 submit(p.pair.a);assert(!done&&s.n[0]===1);
 assert.equal(s.p[1],p.pair.lines[0].b);
 const here=JSON.stringify(s);data=JSON.parse(localStorage.getItem('sillage2'));restoreSession();
 assert.equal(JSON.stringify(s),here);
 submit(solutions(s,i)[0]);assert(done);act('summary');
 assert(modal.innerHTML.includes('Essaie une autre défense'));
 const points=xp();
 for(const l of p.pair.lines.slice(1)){
  act('defense'+l.b);assert.equal(s.p[1],l.b);assert(!done);assert.equal(s.n[0],1);
  data=JSON.parse(localStorage.getItem('sillage2'));restoreSession();assert.equal(s.p[1],l.b);
  submit(l.choices[0]);assert(done);assert.equal(xp(),points);secondWalls++
 }
}
console.log(questionsTested+' predictions, '+secondWalls+' alternate defences and saved reply checks passed.');
`,context)
