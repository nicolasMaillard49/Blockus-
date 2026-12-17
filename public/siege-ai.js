'use strict';
// Each edge has at most two blocking walls. Focus the search on moves,
// interrupted routes and immediate threats, then compare the opponent's replies.
const siegeCuts=Array.from({length:81},(_,i)=>new Map());
for(const wall of allWalls){
 const g=matrix([wall]);
 edges.forEach((line,i)=>line.forEach((j,d)=>{
  if(j<0||g[i][d]===j)return;
  if(!siegeCuts[i].has(j))siegeCuts[i].set(j,[]);
  siegeCuts[i].get(j).push(wall)
 }))
}
function siegeOptions(pos,k,wide=false){
 const options=moves(pos.g,pos.p[k],pos.p[1-k]).map(a=>({a,t:step(pos,a,k)}));
 const goal=options.find(o=>win(o.a,k));
 if(goal)return [{...goal,value:100000}];
 if(pos.n[k]){
  let j=pos.p[1-k];
  const walls=new Set();
  for(const next of path(pos,1-k)){
   for(const w of siegeCuts[j].get(next))walls.add(w);
   j=next
  }
  // An adjacent pawn may jump or turn a corner, overriding geometric distance.
  for(const other of [pos.p[1-k],pos.p[k]]){
   for(const n of pos.g[other])if(n>=0)for(const w of siegeCuts[other].get(n))walls.add(w)
  }
  for(const a of wide?allWalls:walls){
   const t=place(pos,a,k);if(t)options.push({a,t})
  }
 }
 for(const o of options){
  const t=o.t,threats=moves(t.g,t.p[1-k],t.p[k]);
  const gift=threats.some(i=>Math.abs(row(i)-row(t.p[1-k]))===2&&(k?row(i)<row(t.p[0]):row(i)>row(t.p[1])));
  o.value=threats.some(i=>win(i,1-k))?-100000:
   (distance(t,1-k)-distance(t,k))*100+42*(t.n[k]-t.n[1-k])-(gift?83:0)-Math.abs(4-fileOf(t.p[k]))
 }
 return options.sort((x,y)=>y.value-x.value)
}
function siegeDefense(pos){
 const root=siegeOptions(pos,1);
 if(root.length===1)return root[0].a;
 // Three plies with opponent cutoffs. The order and tiebreaks are deterministic.
 let best=root[0].a,score=-Infinity;
 for(const o of root.slice(0,8)){
  let floor=Infinity;
  for(const counter of siegeOptions(o.t,0).slice(0,7)){
   let value;
   if(counter.value===100000)value=-1000000;
   else{
    const reply=siegeOptions(counter.t,1)[0].value;
    value=reply===100000?1000000:reply*5-counter.value*3+o.value*2
   }
   floor=Math.min(floor,value);
   if(floor<=score)break
  }
  if(floor>score){best=o.a;score=floor}
 }
 return best
}
