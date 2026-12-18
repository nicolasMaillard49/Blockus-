'use strict';
// Exercise the production worker with a memory CacheStorage and a network
// that can be disconnected, corrupted or restored between events.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const build=require('./build-offline.cjs');
const source=build(),scope='https://test.invalid/blockus/',stores=new Map();
const urlFor=name=>new URL(name,scope).href;
let online=true,corrupt=false,requests=0;
const caches={
 async open(key){
  if(!stores.has(key))stores.set(key,new Map());
  const contents=stores.get(key);
  return {
   async put(url,r){contents.set(url,r.clone())},
   async match(url){return contents.get(url)?.clone()},
   async keys(){return [...contents.keys()].map(url=>({url}))}
  }
 },
 async keys(){return [...stores.keys()]},
 async delete(name){return stores.delete(name)}
};
function start(code){
 const listeners={};
 const self={registration:{scope},clients:{claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(key,handler)=>listeners[key]=handler};
 async function fetch(url){
  requests++;
  assert(online,'Network disconnected');
  assert(url.startsWith(scope));
  return new Response(corrupt&&url.endsWith('studio.js')?'wrong version':fs.readFileSync('public/'+url.slice(scope.length)))
 }
 vm.runInNewContext(code,{self,crypto,caches,fetch,URL,Response});
 function send(event,payload={}){
  let promise;
  const capture=p=>{promise=p};
  listeners[event]({...payload,waitUntil:capture,respondWith:capture});return promise
 }
 return {
  send,
  get:(file,mode='same-origin')=>send('fetch',{request:{url:urlFor(file),mode,method:'GET'}}),
  async check(){
   let reply;await send('message',{data:'blockus-check',ports:[{postMessage:x=>reply=x}]});return reply
  }
 }
}
async function test(){
 const first=start(source);
 await caches.open('unrelated-cache');
 await first.send('install');await first.send('activate');
 const ready=await first.check();
 assert(ready.ok);assert(ready.count>40);
 const key='blockus-offline:'+scope+':'+ready.version;
 assert.equal(stores.get(key).size,ready.count);
 const html=fs.readFileSync('public/index.html','utf8');
 online=false;requests=0;
 const cold=start(source);
 assert((await cold.check()).ok);
 for(const nav of ['','?invite=1','index.html','index.html?invite=1'])assert.equal(await (await cold.get(nav,'navigate')).text(),html);
 for(const url of stores.get(key).keys()){
  const file=url.slice(scope.length);
  const bytes=await (await cold.get(file+'?v=42')).arrayBuffer();
  assert.deepEqual(Buffer.from(bytes),fs.readFileSync('public/'+file))
 }
 for(const [,file] of html.matchAll(/(?:src|href)="([^"]+)"/g))assert(await cold.get(file),file);
 assert.equal(cold.get('unrelated'),undefined);
 assert.equal(cold.get('https://other.invalid/game.js'),undefined);
 assert.equal(requests,0);
 // A failed update must leave the running version and its data alone.
 online=true;corrupt=true;
 const update=start(source.replace(ready.version,'replacement'));
 await assert.rejects(update.send('install'),/Incomplete/);
 assert((await cold.check()).ok);assert(stores.has(key));
 online=false;stores.get(key).delete(urlFor('atelier/spin0.webp'));
 assert.equal((await cold.check()).ok,false);
 online=true;corrupt=false;requests=0;
 assert((await cold.check()).ok);assert.equal(requests,1);
 await update.send('install');await update.send('activate');
 assert(!stores.has(key));assert(stores.has('unrelated-cache'));
 assert((await update.check()).ok);
 console.log('Offline OK:',ready.count,'files, no network on cold launch, guest link, interrupted update, repair and activation.')
}
test().catch(error=>{console.error(error);process.exitCode=1});
