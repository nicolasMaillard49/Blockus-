const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
vm.runInThisContext(['engine','lessons','academy','positions'].map(f=>fs.readFileSync('public/'+f+'.js','utf8')).join('\n'));
const seen=new Set();let routes=0;
function solve(t,i,n=0){
 assert(n<24);const sol=solutions(t,i),type=courses[i][1];assert(sol.length>0);
 for(const a of sol){
  if(!iswall(a))assert(moves(t.g,t.p[0],t.p[1]).includes(a))
  let p=play(t,a,0);assert(p);
  if(type==='race'&&!win(p.p[0],0)){
   const b=path(p,1,true)[0];assert(b!=null&&!win(b,1));p=step(p,b,1)
  }
  if(['route','race'].includes(type)&&!win(p.p[0],0))solve(p,i,n+1);
  else routes++
 }
}
for(const i of range(courses.length)){
 assert.equal(courses[i][5].length,sets+1);
 for(const j of range(sets+1)){
 const t=position(i,j),label=i+'-'+j,tag=t.p+' '+t.walls.slice().sort();assert(!seen.has(tag),label);seen.add(tag);
 let q=state(nameOf(t.p[0]),nameOf(t.p[1]),'',[20,20]);
 for(let w of t.walls){q=place(q,w,0);assert(q,label)}
 try{solve(t,i)}catch(err){console.error(label);throw err}
 }
 const line=demoLine(i),alt=line[0].length===2?index(line[0]):line[0];
 assert(actionList(position(i,0),0).some(o=>o.a===alt))
}
console.log(seen.size+' positions, '+routes+' complete solution branches and '+courses.length+' demos verified.');
