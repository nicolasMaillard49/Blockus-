// HTML, ASSETS and VERSION are injected by build-offline.cjs.
const scope=self.registration.scope;
const prefix='blockus-offline:'+scope+':',name=prefix+VERSION;
const urls=new Map(Object.entries(ASSETS).map(([file,sha])=>[new URL(file,scope).href,sha]));
const page=new URL('index.html',scope).href;
function shell(){
 return new Response(HTML,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','Referrer-Policy':'no-referrer'}})
}
async function download(cache,url){
 const response=await fetch(url,{cache:'reload',mode:'same-origin',credentials:'omit'});
 if(response.status!==200||response.redirected)throw Error('Unavailable '+url);
 // Never activate a half-downloaded or mixed release.
 const bytes=await response.clone().arrayBuffer();
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 const sha=Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('');
 if(sha!==urls.get(url))throw Error('Unexpected content '+url);
 await cache.put(url,response)
}
async function missing(cache){
 const entries=new Set((await cache.keys()).map(request=>request.url));
 return [...urls.keys()].filter(url=>!entries.has(url))
}
let filling;
function prepare(){
 if(!filling)filling=(async()=>{
  const cache=await caches.open(name),queue=await missing(cache);
  let failed=false;
  async function fill(){
   while(!failed&&queue.length){
    const url=queue.shift();
    try{await download(cache,url)}catch{failed=true}
   }
  }
  await Promise.all(Array.from({length:5},fill));
  if(failed||(await missing(cache)).length)throw Error('Incomplete offline game')
 })().finally(()=>{filling=null});
 return filling
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 await prepare();
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k)))
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 url.search='';url.hash='';
 // Keep the address bar (including ?invite=1) intact. Profiles are read
 // locally by the game and never stored in the application cache.
 if(req.mode==='navigate'&&(url.href===scope||url.href===page)){
  event.respondWith(shell());return
 }
 if(!urls.has(url.href))return;
 event.respondWith((async()=>{
  try{
   const cache=await caches.open(name);
   const asset=await cache.match(url.href);
   if(asset)return asset;
   await download(cache,url.href);
   return await cache.match(url.href)||fetch(req)
  }catch{return fetch(req)}
 })())
});
self.addEventListener('message',event=>{
 if(event.data!=='blockus-check'||!event.ports[0])return;
 const answer=ok=>event.ports[0].postMessage({ok,version:VERSION,count:urls.size});
 event.waitUntil(prepare().then(()=>answer(true),()=>answer(false)))
});
