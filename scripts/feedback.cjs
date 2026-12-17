'use strict';
// Local checks for guest isolation, duel lifecycle, audio routing and 3D views.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const noop=()=>{},elements=new Map(),session=new Map(),local=new Map(),events={},calls=[];
function element(q){
 if(!elements.has(q))elements.set(q,{
  classList:{toggle:noop,remove:noop,add:noop},style:{setProperty:noop},dataset:{},addEventListener:noop,
  setAttribute:noop,querySelectorAll:()=>[],clientHeight:667,offsetHeight:320,
  showModal(){this.open=true},close(){this.open=false}
 });
 return elements.get(q)
}
function storage(map){
 return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}
}
const document={body:element('body'),documentElement:element('html'),querySelector:element,querySelectorAll:()=>[],addEventListener(type,fn){events[type]=fn}};
class AudioContext{
 state='running'; sampleRate=48000;
 createGain(){return {gain:{},connect:noop}}
 createBuffer(_,len){const pcm=new Float32Array(len);return {getChannelData:()=>pcm}}
 createBufferSource(){return {connect:noop,stop:noop,start(){if(this.buffer.getChannelData().length>1)calls.push('web')}}}
 resume(){calls.push('resume');return Promise.resolve()}
}
class Audio{pause(){}play(){calls.push('media');return Promise.resolve()}}
const window={location:{href:'https://example.test/'},history:{replaceState(a,b,url){window.location.href=url}},AudioContext,addEventListener:noop,scrollTo:noop,matchMedia:()=>({matches:true})};
const files=Array.from(fs.readFileSync('public/index.html','utf8').matchAll(/script src="([^?"]+)/g),m=>m[1]);
function boot(){
 const c=vm.createContext({window,document,URL,Blob,Audio,navigator:{audioSession:{}},calls,localStorage:storage(local),sessionStorage:storage(session),assert,console,setTimeout(fn){events.fn=fn},clearTimeout:noop,events});
 for(const f of files)vm.runInContext(fs.readFileSync('public/'+f,'utf8'),c,{filename:f});
 return code=>vm.runInContext(code,c)
}
let run=boot();
run(`
assert.equal(mode,'home');assert(main.innerHTML.includes('Jouer un duel'));
data.elo=1428;data.done['0-2']=true;data.theme=3;data.sound=false;
startGame();
assert.equal((boardHTML().match(/myRing/g)||[]).length,1);
assert(!boardHTML().includes('class="player '));assert(boardHTML().includes('Ton pion en e1'));
assert(selector().includes('10 murs restants'));act('detail');assert(modal.innerHTML.includes('8 pas'));act('close');
submit(67);events.fn();assert(boardHTML().includes('Ton pion en e2'));act('home');
assert(main.innerHTML.includes('Reprendre contre Nova'));
act('resume');assert.equal(historyTurns.length,1);
`);
const snapshot=local.get('sillage2');
run(`
act('guest');act('switchGuest');assert(guest);
assert.equal(mode,'home');assert.equal(xp(),0);assert.equal(data.elo,1000);assert.equal(data.theme,3);
assert.equal(data.match,null);assert.equal(data.sound,false);
act('new');act('menu');act('resign');act('confirmResign');assert.equal(mode,'home');
assert.equal(data.elo,1000);assert.equal(data.records.length,0);
act('new');submit('hd8');events.fn();act('menu');act('resign');act('close');
assert.equal(done,false);act('resign');act('confirmResign');
assert(done&&finished&&record.resigned);assert.equal(data.elo,971);assert.equal(data.match,null);
assert.equal(data.records.length,1);assert.equal(xp(),0);assert(journal().includes('Abandon'));
assert(['Analyser','Menu','Rejouer'].every(t=>main.innerHTML.includes(t)));
act('confirmResign');assert.equal(data.records.length,1);
act('again');assert.equal(mode,'duel');assert.equal(historyTurns.length,0);
submit(67);events.fn();act('home');data.done['0-3']=true;save();
`);
assert.equal(local.get('sillage2'),snapshot);assert(window.location.href.includes('invite=1'));
run=boot();
run(`
assert(guest);assert.equal(data.elo,971);assert.equal(mode,'home');assert.equal(xp(),20);
act('resume');assert.equal(historyTurns.length,1);
act('switchGuest');assert.equal(guest,false);assert.equal(data.elo,1428);
assert.equal(data.done['0-2'],true);assert(!data.done['0-3']);assert.equal(mode,'home');
`);
assert.equal(local.get('sillage2'),snapshot);assert.equal(session.size,0);
run(`
act('resume');assert.equal(s.p[0],67);
act('home');act('level0');act('new');assert(modal.innerHTML.includes('abandon'));
act('replace');assert.equal(data.records.length,1);assert.equal(data.level,0);
assert.equal(data.records[0].level,1);assert(data.records[0].resigned);assert.equal(historyTurns.length,0);
console.log('Pass: abandon, replay, home, replacement, guest reload, byte-identical owner save.');
const first=state();
assert.equal(highlight(first,play(first,67,0),67),'');
const jump=state('e4','e5','',[0,0]);
assert(highlight(jump,play(jump,index('e6'),0),index('e6')).includes('saut'));
const defence=state('i4','a2');
assert.equal(highlight(defence,play(defence,'ha2',0),'ha2'),'Seule parade possible');
const block=state('i2','a9','hc8');
assert(highlight(block,play(block,'ha8',0),'ha8').includes('4 pas'));
assert.equal(highlight(defence,play(defence,'ha8',0),'ha8'),'');
console.log('Pass: tactical jump, forced parry and detour, no reward for a normal or losing move.');
for(let theme=0;theme<7;theme++)for(const type of ['wall','leap','step','tap','test','brilliant','loss','win'])for(const side of [0,1]){
 const pcm=synth(theme,type==='loss'?0:type==='win'?2:1,type,side);
 let power=0;
 for(const v of pcm){assert(Number.isFinite(v)&&Math.abs(v)<.9);power+=v*v}
 assert(Math.sqrt(power/pcm.length)>.016,type);assert.equal(wavBlob(pcm,.7).size,44+2*pcm.length)
}
testSound();assert.equal(calls.at(-1),'web');assert.equal(navigator.audioSession.type,'playback');
ctx.state='interrupted';moveSound('he8',first,0,'star');
assert.equal(calls.at(-2),'resume');assert.equal(calls.at(-1),'media');
ctx.state='running';moveSound(67,first,0);assert.equal(calls.at(-1),'web');
act('useMedia');assert.equal(calls.at(-1),'media');
act('sound');assert.equal(navigator.audioSession.type,'auto');
const count=calls.length;chime(1,'wall');assert.equal(calls.length,count);
console.log('Pass: 112 sound samples, PCM levels, WAV, simulated interruption, routing and mute.');
`);
const frames=new Set(),jobs=[];
const worker=vm.createContext({importScripts:noop,onmessage:null,close:noop,clearTimeout:i=>jobs[i]=noop,setTimeout:f=>jobs.push(f)-1,postMessage({frame,buffers}){
 assert(!frames.has(frame));frames.add(frame);
 for(const buf of buffers){
  assert.equal(buf.byteLength,120*120*4);
  const a=new Uint32Array(buf);assert(a.filter(Boolean).length>2000)
 }
}});
for(const file of ['studio','turntable'])vm.runInContext(fs.readFileSync('public/'+file+'.js','utf8'),worker);
worker.onmessage({data:true});worker.onmessage({data:false});worker.onmessage({data:true});
for(let n=0;n<jobs.length;n++)jobs[n]();
assert.equal(frames.size,160);console.log('Pass: 320 rendered frames for two spinning pawns with worker pause/resume.');

// A challenge may be suspended during a reply while a duel still exists.
session.clear();local.clear();window.location.href='https://example.test/';
run=boot();
run(`
data.sound=false;data.elo=1590;data.match={level:1,turns:[[67,13]],shown:true};
data.done['0-2']=true;home();
assert(main.innerHTML.includes('Bloqué'));
act('siegeList');act('siegeTab2');act('siegePage32');
assert(modal.innerHTML.includes('Corps à corps'));
act('siegePlay33');
assert.equal(mode,'blocked');assert.equal(s.walls.length,19);
assert(!main.innerHTML.includes('data-a="undo"')&&!main.innerHTML.includes('data-a="peek"'));
act('siegeInfo');assert(modal.innerHTML.includes('Cerbère'));act('close');
submit(49);assert(wait);assert.equal(data.siegeRuns[33][0][1],null);
`);
run=boot();
run(`
assert(wait&&blocked());events.fn();assert(!wait);
const old=JSON.stringify(s);
act('undo');assert.equal(historyTurns.length,1);
act('menu');act('home');act('siegeList');assert(modal.innerHTML.includes('Reprendre'));
act('siegePlay0');submit(65);events.fn();
act('siegeList');act('siegePlay33');assert.equal(JSON.stringify(s),old);
for(const a of ${JSON.stringify(require('./siege-lines.json')[33].slice(1))}){
 submit(a);if(wait)events.fn()
}
assert(done&&win(s.p[0],0));assert.equal(siegeCount(),1);assert.equal(siegeBest(33),8);
assert(journal().includes('Corps à corps · Victoire'));
assert(!data.siegeRuns[33]&&data.siegeRuns[0].length===1);
act('siegeList');act('siegePlay33');
for(let j=0;j<20&&!done;j++){submit(path(s,0,true)?.[0]??moves(s.g,...s.p)[0]);if(wait)events.fn()}
assert(done&&win(s.p[1],1));assert.equal(siegeBest(33),8);
act('siegeRestart');assert(!done&&!historyTurns.length);submit(49);events.fn();
act('siegeRetry');act('siegeRestart');assert.equal(data.siegeLog[0].outcome,'restart');
submit(49);events.fn();act('siegeGiveUp');act('siegeQuit');
assert.equal(mode,'home');assert.equal(data.siegeLog[0].outcome,'resign');
assert.equal(data.elo,1590);assert.equal(data.records.length,0);assert(data.done['0-2']);
assert.equal(JSON.stringify(data.match.turns),'[[67,13]]');assert(data.match.shown);
const snapshot=localStorage.getItem('sillage2');
switchGuest();assert.equal(siegeCount(),0);startSiege(33);submit(49);events.fn();home();
assert.equal(snapshot,localStorage.getItem('sillage2'));switchGuest();assert.equal(siegeCount(),1)
`);
console.log('Pass: suspended reply, multi-save, win, loss, retry, resignation, Markdown and guest isolation.');

// A save from before the fix contains an actual c3/d3 loop on challenge 32.
// Keep the past intact and play the pending reply with the new defence.
run(`
const prior=[['hb3','a5'],['c3','a4'],['c4','b4'],['a4','c4'],['a5','c3'],['a6','d3'],
 ['b6','c3'],['c6','d3'],['c7',null]];
data.siegeRuns[31]=prior.map(pair=>pair.map(a=>a?.length===2?index(a):a));
data.lastPlay='blocked';data.siegeLast=31;save()
`);
run=boot();
run(`
assert(wait&&blocked());assert.equal(siegeId,31);assert.equal(nameOf(s.p[1]),'d3');
const oldTurns=JSON.stringify(data.siegeRuns[31].slice(0,-1));
events.fn();assert(!wait);assert.equal(JSON.stringify(data.siegeRuns[31].slice(0,-1)),oldTurns);
assert.equal(historyTurns.length,9);
assert.equal(nameOf(s.p[1]),'e3');
assert.equal(data.elo,1590)
`);
console.log('Pass: Cerbère exits an existing c3/d3 loop after reload without rewriting past moves.');
