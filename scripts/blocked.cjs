'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const files=['engine','siege-ai','sieges'].map(f=>fs.readFileSync('public/'+f+'.js','utf8'));
new Function('assert','lines',files.join('\n')+'\n('+verify.toString()+')()')(assert,require('./siege-lines.json'));
function verify(){
 const starts=new Set();
 function turn(s,a,k){
  if(iswall(a))assert(allWalls.includes(a));
  else assert(moves(s.g,s.p[k],s.p[1-k]).includes(a));
  const next=play(s,a,k);
  assert(next);assert.equal(next.n[0]+next.n[1]+next.walls.length,20);
  return next
 }
 const flip=a=>iswall(a)?a[0]+nameOf(70-index(a.slice(1))):80-a;
 function mirror(p){
  const walls=p.walls.map(flip);
  return {walls,g:matrix(walls),p:[flip(p.p[1]),flip(p.p[0])],n:p.n.slice().reverse()}
 }
 const policies=[p=>path(p,0,true)?.[0]??moves(p.g,...p.p)[0],p=>ranked(p,0)[0].a,
  p=>siegeOptions(p,0)[0].a,p=>choose(p,0,2),p=>flip(siegeDefense(mirror(p)))];
 assert.equal(sieges.length,36);
 for(const [i,[name,pre]] of sieges.entries()){
  let init=state();assert.equal(pre.length%2,0);
  pre.forEach((a,k)=>{init=turn(init,a,k%2);assert(!win(init.p[k%2],k%2))});
  assert.deepEqual(init,siegeStart(i));
  const stage=Math.floor(i/12);
  assert(init.walls.length>=[8,12,17][stage]&&init.walls.length<=[11,15,19][stage]);
  assert(distance(init,0)>distance(init,1));assert(distance(init,0)>=row(init.p[0])+2);
  starts.add(JSON.stringify([init.p,init.walls.slice().sort(),init.n]));
  function race(policy){
   let p=init;
   for(let j=0;j<40;j++){
    const t=turn(p,policy(p,j),0);
    if(win(t.p[0],0))return j+1;
    p=turn(t,siegeDefense(t),1);
    if(win(p.p[1],1))return 0
   }
   assert.fail('No result for '+name)
  }
  assert(lines[i].some(iswall)&&lines[i].length>=8);
  assert.equal(race((_,j)=>lines[i][j]),lines[i].length,name);
  for(const policy of policies)assert.equal(race(policy),0,name+' / '+String(policy))
 }
 assert.equal(starts.size,36);
 console.log('36 legal positions, 36 winning lines and 180 losses by baseline players verified.')
}
