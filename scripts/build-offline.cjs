'use strict';
// Vercel runs this before publishing public/. The worker and its matching
// HTML ship together, even if a deployment changes while a phone updates.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const root=path.join(__dirname,'../public');
const hash=data=>createHash('sha256').update(data).digest('hex');
const read=name=>fs.readFileSync(path.join(root,name));
function build(){
 const assets={};
 for(const file of fs.readdirSync(root,{recursive:true}).sort()){
  const name=file.split(path.sep).join('/');
  if(name==='sw.js'||name==='index.html'||!fs.statSync(path.join(root,file)).isFile())continue;
  if(!/\.(?:css|js|json|svg|ttf|woff2?|png|webp|webmanifest|avif|jpe?g|wasm|mp3|wav|ogg)$/i.test(name))
   {if(name.endsWith('-OFL.txt'))continue;throw Error('Unclassified offline asset '+name)}
  assets[name]=hash(read(file))
 }
 const html=read('index.html').toString('utf8');
 const worker=fs.readFileSync(path.join(__dirname,'offline-worker.js'),'utf8');
 const pack='const HTML='+JSON.stringify(html)+';\nconst ASSETS='+JSON.stringify(assets,null,1)+';\n'+worker;
 return "'use strict';\nconst VERSION='"+hash(pack).slice(0,20)+"';\n"+pack
}
if(require.main===module)fs.writeFileSync(path.join(root,'sw.js'),build());
module.exports=build;
