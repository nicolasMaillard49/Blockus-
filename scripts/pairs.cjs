'use strict';
// Optimise the minimum lead after wall / reply / wall, measured in path steps.
// Search offline so touch input never waits for a full tree.
const fs=require('node:fs'),vm=require('node:vm');
vm.runInThisContext(fs.readFileSync('public/engine.js','utf8'));
let seed=37301;
const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
function solvePair(t){
 const start=distance(t,1)-distance(t,0);
 const roots=[];
 for(const a of allWalls){
  const u=place(t,a,0);if(!u)continue;
  const replies=moves(u.g,...u.p.slice().reverse());
  if(!replies.length||replies.some(b=>win(b,1)))continue;
  const lines=replies.map(b=>({b,top:-99,choices:[]}));
  const g=u.g;
  for(const w of allWalls){
   if(!fits(u,w))continue;
   const i=index(w.slice(1)),h=w[0]==='h',d=h?3:2,n=i+(h?1:9);
   const p=i+D[d],q=n+D[d],r=opposite(d);
   g[i][d]=g[n][d]=g[p][r]=g[q][r]=-1;
   const me=distance(u,0);
   if(me<Infinity)for(const l of lines){
    const opp=distance({g,p:[0,l.b]},1);
    if(opp===Infinity)continue;
    const gain=opp-me-start;
    if(gain>l.top){l.top=gain;l.choices=[]}
    if(gain===l.top)l.choices.push(w)
   }
   g[i][d]=p;g[n][d]=q;g[p][r]=i;g[q][r]=n
  }
  lines.sort((x,y)=>x.top-y.top||x.choices.length-y.choices.length||x.b-y.b);
  roots.push({a,lines,score:lines[0].top,immediate:effects(t,u).net})
 }
 return roots.sort((a,b)=>b.score-a.score)
}
const packs=[[],[],[],[]];
for(let tries=0;tries<6000&&packs.some(p=>p.length<21);tries++){
 const x=18+rnd(63),y=rnd(55);if(y===x)continue;
 let t=state(nameOf(x),nameOf(y),'',[18,0]);
 const size=6+rnd(12);
 for(let i=0;i<32&&t.walls.length<size;i++)t=place(t,allWalls[rnd(128)],0)||t;
 t.n=[2,0];
 if(distance(t,1)<3||distance(t,0)<3)continue;
 const tree=solvePair(t),root=tree[0];
 if(!root||root.score<3||tree[1].score===root.score||root.lines.length<2)continue;
 const {a,score,lines,immediate}=root;
 const u=place(t,a,0),{b,choices}=lines[0];
 if(choices.length!==1)continue;
 const w=choices[0],z=place(step(u,b,1),w,0);
 const x0=effects(t,z),best=Math.max(...tree.map(r=>r.immediate));
 const reverse=tree.find(r=>r.a===w);
 const adapt=lines.some(l=>!l.choices.includes(w)&&l.top===score);
 const decoy=tree.find(r=>r.immediate===best&&r.a!==a);
 const maxOne=decoy?.immediate;
 let types=[reverse&&reverse.score<score&&reverse.immediate>=immediate,
 immediate===0&&maxOne>=1,
 adapt,
 x0.me>0&&score>=3];
 const eligible=types.map((flag,i)=>flag?i:-1).filter(i=>i>=0&&packs[i].length<24).sort((a,b)=>packs[a].length-packs[b].length);
 if(!eligible.length)continue;
 const k=eligible[0],alt=k===0?reverse:(decoy||tree[1]);
 const record={text:[nameOf(x),nameOf(y),...t.walls].join(' '),a,score,lines,trap:[alt.a,alt.lines[0].b,alt.score],weight:lines.length*3+score+t.walls.length/3+tree.filter(r=>r.score===score-1).length};
 packs[k].push(record);
 if(packs[k].length%4===0)console.log(tries,packs.map(p=>p.length))
}
for(const pack of packs){
 pack.sort((a,b)=>a.weight-b.weight);
 if(pack.length<16)throw Error('Insufficient positions '+packs.map(a=>a.length));
 while(pack.length>16)pack.splice(Math.floor(pack.length/2),1);
 for(const item of pack)delete item.weight
}
fs.writeFileSync('public/pairs.js','const pairBank='+JSON.stringify(packs)+';\n')
