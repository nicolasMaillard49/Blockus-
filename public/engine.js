'use strict';
const fileOf=i=>i%9,row=i=>Math.floor(i/9),sq=(c,r)=>r*9+c, nameOf=i=>'abcdefghi'[fileOf(i)]+(9-row(i)), index=s=>sq('abcdefghi'.indexOf(s[0]),9-Number(s[1]));
const D=[-9,-1,1,9], opposite=d=>3-d;
const anchors=Array.from({length:81},(_,i)=>i).filter(i=>row(i)<8&&fileOf(i)<8);
const allWalls=anchors.flatMap(i=>['h','v'].map(o=>o+nameOf(i)));
const edges=Array.from({length:81},(_,i)=>D.map((delta,d)=>([row(i)===0,fileOf(i)===0,fileOf(i)===8,row(i)===8][d]?-1:i+delta)));
function matrix(walls){
 const g=edges.map(a=>a.slice());
 for(const w of walls){
 const i=index(w.slice(1)),h=w[0]==='h',d=h?3:2;
 for (const j of [i,i+(h?1:9)]){g[j][d]=-1;g[j+D[d]][opposite(d)]=-1}
 }
 return g
}
function state(a='e1',b='e9',w='',n=[10,10]){
 const walls=w?w.split(' '):[];
 return {p:[index(a),index(b)],walls,n,g:matrix(walls)}
}
function moves(g,i,b){
 const res=[];
 for(let d=0;d<4;d++){
 const j=g[i][d]; if(j<0)continue;
 if(j!==b)res.push(j);
 else if(g[b][d]!==-1)res.push(g[b][d]);
 else for(const z of (d===0||d===3?[1,2]:[0,3]))if(g[b][z]!==-1)res.push(g[b][z]);
 }
 return res
}
const win=(i,k)=>row(i)===(k?8:0);
function path(s,k=0,withPawn=false,start=s.p[k]){
 const q=[start],parent=new Int16Array(81).fill(-1);parent[start]=start;
 for(let h=0;h<q.length;h++){
 let i=q[h];
 if(win(i,k)){let r=[];while(i!==start){r.push(i);i=parent[i]}return r.reverse()}
 for(const j of (withPawn?moves(s.g,i,s.p[1-k]):s.g[i])){
 if(j===-1||parent[j]!==-1)continue;
 parent[j]=i;q.push(j)
 }}
 return null
}
const queue=new Int16Array(81),dist=new Int16Array(81);
function distance(s,k){
 let end=1;queue[0]=s.p[k];dist.fill(-1);dist[queue[0]]=0;
 for(let h=0;h<end;h++){
 let i=queue[h];if(win(i,k))return dist[i];
 for(let j of s.g[i]){if(j<0||dist[j]!==-1)continue;dist[j]=dist[i]+1;queue[end++]=j}
 }
 return Infinity
}
function fits(s,w){
 if(!allWalls.includes(w))return false;
 const i=index(w.slice(1)),h=w[0]==='h',d=h?3:2;
 return s.g[i][d]>=0 && s.g[i+(h?1:9)][d]>=0 && !s.walls.includes((h?'v':'h')+w.slice(1))
}
function place(s,w,k){
 if(!s.n[k]||!fits(s,w))return null;
 const n=s.n.slice(),walls=s.walls.concat(w);n[k]--;
 const t={...s,walls,n,g:matrix(walls)};
 return Number.isFinite(distance(t,0)+distance(t,1))?t:null
}
function step(s,i,k){
 const p=s.p.slice();p[k]=i;return {...s,p}
}
const iswall=a=>typeof a==='string',play=(s,a,k)=>iswall(a)?place(s,a,k):step(s,a,k);
function desc(a){
 if(!iswall(a))return nameOf(a);
 const i=index(a.slice(1));return (a[0]==='h'?'Mur horizontal sous ':'Mur vertical à droite de ')+nameOf(i)+' et '+nameOf(i+(a[0]==='h'?1:9))
}
function effects(s,t,k=0){
 const me=distance(t,k)-distance(s,k),opp=distance(t,1-k)-distance(s,1-k);
 return {me,opp,net:opp-me}
}
function actionList(s,k){
 const list=moves(s.g,s.p[k],s.p[1-k]).map(a=>({a,t:step(s,a,k)}));
 if(s.n[k])for(let a of allWalls){let t=place(s,a,k);if(t)list.push({a,t})}
 return list
}
function ranked(s,k){
 const list=actionList(s,k),base=distance(s,1-k)-distance(s,k);
 for(let o of list){
 const {a,t}=o,wall=iswall(a),victory=win(t.p[k],k);
 const d=distance(t,k),b=distance(t,1-k);
 const loses=moves(t.g,t.p[1-k],t.p[k]).some(i=>win(i,1-k));
 const jump=moves(t.g,t.p[1-k],t.p[k]).some(i=>(k?-1:1)*(row(i)-row(t.p[1-k]))===2);
 o.score=victory?100:loses?-100:(b-d-base)-(wall?.46:0)-(jump?.88:0)-Math.abs(4-fileOf(t.p[k]))*.011;
 }
 return list.sort((a,b)=>b.score-a.score)
}
function choose(s,k,level=1){
 const list=ranked(s,k),first=list[0];
 if(first.score>=99)return first.a;
 if(level===0){
 const choices=list.filter(o=>!iswall(o.a)&&o.score>-90);
 if(choices.length&&Math.random()<.77){
 if(Math.random()<.8)return choices[0].a;
 return choices[Math.floor(Math.random()*choices.length)].a}
 }
 if(level===2){
 const shortlist=list.slice(0,9);
 for(let o of shortlist){
 const reply=ranked(o.t,1-k)[0];
 o.deep=o.score-.84*reply.score
 }
 shortlist.sort((a,b)=>b.deep-a.deep);return shortlist[0].a
 }
 return first.a
}
