const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
vm.runInThisContext(['engine','lessons','academy','positions','extension','tactics','finals','order','pairs','combinations','series'].map(f=>fs.readFileSync('public/'+f+'.js','utf8')).join('\n'));
const seen=new Set();let routes=0;
function solve(t,i,n=0){
 assert(n<24);const sol=solutions(t,i),type=courses[i][1];assert(sol.length>0);
 for(const a of sol){
  if(!iswall(a))assert(moves(t.g,t.p[0],t.p[1]).includes(a))
  let p=play(t,a,0);assert(p);
  if(type==='pair'&&p.n[0]===1){
   for(const l of p.pair.lines)solve(step(p,l.b,1),i,n+1);
   continue
  }
  if(['race','force'].includes(type)&&!win(p.p[0],0)){
   const b=defensiveReply(p);assert(b!=null&&!win(b,1));p=withReply(p,b)
  }
  if(['route','race','force'].includes(type)&&!win(p.p[0],0))solve(p,i,n+1);
  else routes++
 }
}
for(const i of range(courses.length)){
 assert.equal(courses[i][5].length,sets+1);
 for(const j of range(sets+1)){
 const t=position(i,j),label=i+'-'+j,tag=t.p+' '+t.walls.slice().sort();assert(!seen.has(tag),label);seen.add(tag);
 let q=state(nameOf(t.p[0]),nameOf(t.p[1]),'',[20,20]);
 for(let w of t.walls){q=place(q,w,0);assert(q,label)}
 if(i>=36&&i<40){
  const plan=forcedWins(t,t.left);
  assert.equal(plan.d,t.left);
  assert.deepEqual(plan.actions,[t.first])
 }
 try{solve(t,i)}catch(err){console.error(label);throw err}
 }
 const line=demoLine(i),alt=line[0].length===2?index(line[0]):line[0];
 assert(actionList(position(i,0),0).some(o=>o.a===alt))
}
console.log(seen.size+' positions, '+routes+' complete solution branches and '+courses.length+' demos verified.');
const titles=new Set();
let scenarios=0;
for(let i=0;i<courses.length;i++){
 assert.deepEqual([...seriesOrder[i]].sort((a,b)=>a-b),range(15).map(j=>j+1));
 for(let j=1;j<=sets;j++){
  const info=seriesInfo(i,j);
  assert(info.title&&!titles.has(info.title));titles.add(info.title);
 }
}
// Independent ply-by-ply proof of each certificate. Verify every defence,
// including red moves outside the line shown by the exercise.
function prove(t,budget,memo){
 const k=t.p.join('/')+'/'+budget;
 if(memo.has(k))return memo.get(k);
 if(win(t.p[1],1)||budget===0)return false;
 const result=moves(t.g,t.p[0],t.p[1]).some(a=>holds(step(t,a,0),budget-1,memo));
 memo.set(k,result);return result
}
function holds(t,n,memo){
 if(win(t.p[0],0))return true;
 const replies=moves(t.g,t.p[1],t.p[0]);
 return replies.length>0&&replies.every(b=>prove(step(t,b,1),n,memo))
}
for(let i=36;i<40;i++)for(let j=0;j<=sets;j++){
 const t=position(i,j),after=play(t,t.first,0);
 assert(holds(after,t.left-1,new Map()));
 assert(!holds(after,t.left-2,new Map()));
 if(i===36)assert(t.left<distance(t,0));
 if(i===37){
  const leap=a=>moves(t.g,t.p[1],a).some(b=>row(b)-row(t.p[1])===2);
  assert(!leap(t.first));assert(moves(t.g,...t.p).some(leap))
 }
 if(i===38)assert(moves(t.g,...t.p).filter(a=>distance(step(t,a,0),0)<distance(t,0)).length>=2);
 if(i===39)assert(iswall(t.first));
 scenarios++
}
console.log(titles.size+' unique titles, '+scenarios+' verified forced wins.');
// Rebuild the wall-reply-wall minimax with normal immutable game actions.
// The offline generator uses a faster mutable graph, never used here.
let combinations=0;
for(let i=40;i<44;i++)for(let v=0;v<=15;v++){
 const t=position(i,v),cert=t.pair;
 const turns=actionList(t,0).filter(o=>iswall(o.a)).map(o=>{
  const lines=moves(o.t.g,o.t.p[1],o.t.p[0]).map(b=>{
   const p=step(o.t,b,1);
   if(win(b,1))return {b,top:-Infinity};
   const results=actionList(p,0).filter(opt=>iswall(opt.a)).map(u=>({a:u.a,score:effects(t,u.t).net}));
   combinations+=results.length;
   const top=Math.max(...results.map(z=>z.score));
   return {b,top,choices:results.filter(z=>z.score===top).map(z=>z.a)}
  });
  return {a:o.a,lines,score:Math.min(...lines.map(l=>l.top)),immediate:effects(t,o.t).net}
 }).sort((a,b)=>b.score-a.score);
 const first=turns[0],counter=turns.find(o=>o.a===cert.trap[0]);
 assert.equal(first.a,cert.a);assert.equal(first.score,cert.score);assert(first.score>turns[1].score);
 assert.equal(counter.score,cert.trap[2]);assert.equal(counter.lines.find(l=>l.b===cert.trap[1]).top,counter.score);
 assert.deepEqual(first.lines.sort((a,b)=>a.b-b.b),cert.lines.slice().sort((a,b)=>a.b-b.b));
 const w=cert.lines[0].choices[0];
 if(i===40)assert(w===counter.a&&counter.immediate>=first.immediate);
 if(i===41)assert(first.immediate===0&&counter.immediate>0);
 if(i===42)assert(cert.lines.some(l=>l.top===cert.score&&!l.choices.includes(w)));
 if(i===43)assert(effects(t,place(step(place(t,first.a,0),cert.lines[0].b,1),w,0)).me>0)
}
console.log(combinations+' wall/reply/wall combinations verified across 64 positions.');
