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
  p=>siegeOptions(p,0)[0].a,p=>choose(p,0,2),(p,j,turns)=>flip(siegeDefense(mirror(p),turns.map(h=>({s:mirror(play(h.s,h.a,0)),a:flip(h.b)}))))];
 // Prior visits never override a win or the only safe parries.
 const finish=state('c8','d2','',[0,0]);
 assert.equal(siegeDefense(finish,[{s:state('c7','d1'),a:index('c8')}]),index('d1'));
 const threat=state('c8','d4','',[0,1]);
 assert(iswall(siegeDefense(threat)));
 const lost=state('c8','d4','',[0,0]);
 assert.equal(siegeDefense(lost),index('d3'));
 // When a new wall changes the route, revisiting a square is allowed again.
 const start=state('d3','e7'),prev=step(start,index('e6'),1);
 const trail=[{s:start,a:index('d4'),b:index('e6')}];
 assert(!siegeCandidates(prev,trail).some(o=>o.a===index('e7')));
 assert(siegeCandidates(place(prev,'he6',0),trail).some(o=>o.a===index('e7')));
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
   let p=init;const turns=[];
   for(let j=0;j<40;j++){
    const a=policy(p,j,turns),h={s:p,a};
    const t=turn(p,a,0);
    if(win(t.p[0],0))return j+1;
    turns.push(h);h.b=siegeDefense(t,turns);
    const prev=turns.at(-2);
    if(prev&&!iswall(a)&&!iswall(h.b)){
     assert.notEqual(h.b,prev.s.p[1],name+' reverses at turn '+(j+1))
    }
    p=turn(t,h.b,1);
    if(win(p.p[1],1))return 0
   }
   assert.fail('No result for '+name)
  }
  assert(lines[i].some(iswall)&&lines[i].length>=8);
  assert.equal(race((_,j)=>lines[i][j]),lines[i].length,name);
  for(const policy of policies)assert.equal(race(policy),0,name+' / '+String(policy));
  // Deliberately shuttle the human pawn while keeping its wall stock.
  // This used to pin Cerbère indefinitely on e.g. challenges 2 and 19.
  assert.equal(race((p,j,ts)=>{
   const legal=moves(p.g,...p.p),last=ts.at(-1)?.s.p[0];
   return legal.includes(last)?last:legal[0]
  }),0,name)
 }
 assert.equal(starts.size,36);
 console.log('36 legal positions, 36 winning lines and 180 baseline losses, 36 anti-loop races verified.')
}
