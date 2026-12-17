const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
vm.runInThisContext(['engine','lessons','academy','positions','extension','tactics','finals','order','series'].map(f=>fs.readFileSync('public/'+f+'.js','utf8')).join('\n'));
const seen=new Set();let routes=0;
function solve(t,i,n=0){
 assert(n<24);const sol=solutions(t,i),type=courses[i][1];assert(sol.length>0);
 for(const a of sol){
  if(!iswall(a))assert(moves(t.g,t.p[0],t.p[1]).includes(a))
  let p=play(t,a,0);assert(p);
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
 if(i>=36){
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
