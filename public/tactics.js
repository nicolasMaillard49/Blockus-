'use strict';
// Exact bounded search. Green chooses one winning move. Every legal red reply
// must still allow victory. Only course 40 has a wall, spent on the first turn.
const endgames=new WeakMap();
function solver(g){
 if(endgames.has(g))return endgames.get(g);
 const memo=new Map();
 function can(x,y,red,left){
  if(win(x,0))return true;
  if(win(y,1)||left<1||row(x)>2*left)return false;
  const code=((left*2+red)*81+x)*81+y;
  if(memo.has(code))return memo.get(code);
  const ok=red?moves(g,y,x).every(b=>can(x,b,0,left)):
   moves(g,x,y).some(a=>can(a,y,1,left-1));
  memo.set(code,ok);return ok
 }
 endgames.set(g,can);return can
}
function forcedWins(t,cap){
 const [x,y]=t.p,wall=t.n[0]>0;
 const options=wall?actionList(t,0).filter(o=>iswall(o.a)):moves(t.g,x,y).map(a=>({a,t:step(t,a,0)}));
 for(let d=Math.max(1,Math.ceil(row(x)/2));d<=cap;d++){
  const wins=options.filter(o=>solver(o.t.g)(...o.t.p,1,d-1));
  if(wins.length)return {d,actions:wins.map(o=>o.a)}
 }
 return {d:Infinity,actions:[]}
}
function strongestReply(t,limit){
 const [x,y]=t.p,can=solver(t.g);
 const options=moves(t.g,y,x).map(b=>{
  let d=1;
  while(d<=limit&&!can(x,b,0,d))d++;
  return {b,d,dist:distance(step(t,b,1),1)}
 });
 options.sort((a,b)=>b.d-a.d||a.dist-b.dist||a.b-b.b);
 return options[0].b
}
function forcePosition(id,v){
 const [a,b,...walls]=courses[id][5][v].split(' ');
 const t=state(a,b,walls.join(' '),[Number(id===39),0]);
 const [,left,first]=finalsBank[id-36][v];
 return {...t,left,first}
}
function defensiveReply(t){
 if(t.left==null)return path(t,1,true)[0];
 return strongestReply(t,t.left-1)
}
function withReply(t,b){
 const next=step(t,b,1);
 if(t.left!=null){next.left--;delete next.first}
 return next
}
// Once solved, let the learner compare every defence from the same position.
function branches(turn=0){
 const h=historyTurns[turn],t=play(h.s,h.a,0);
 const rows=moves(t.g,t.p[1],t.p[0]).map(b=>{
  const next=withReply(t,b),plan=forcedWins(next,next.left);
  const a=plan.actions[0];
  return {b,d:plan.d,move:simpleMove(a)}
 }).sort((a,b)=>b.d-a.d);
 const hardest=rows[0].d;
 dialog('Calcul · Tour '+(turn+1),' <p>Tu as joué <b>'+simpleMove(h.a).toLowerCase()+'</b>. Voici comment finir selon la réponse du rouge.</p>'+
  '<div class="branches"><div><b>Rouge</b><b>Ta suite</b><b>Pour finir</b></div>'+
  rows.map(r=>'<div class="'+(r.b===h.b?'used':'')+'"><b>'+nameOf(r.b)+'</b><span>'+r.move+'</span><span>'+r.d+' coup'+(r.d>1?'s':'')+'</span></div>').join('')+'</div>'+
  '<p class="note">En couleur, la défense jouée. '+(rows.length===1?'Le rouge n’avait qu’une réponse.':rows.at(-1).d===hardest?'Toutes les réponses laissent le même délai.':'La défense la plus tenace exige '+hardest+' coups. Compare avec la réponse la plus rapide pour toi.')+'</p>'+
  '<div class="actions">'+(turn?button('branch'+(turn-1),'Précédent','','secondary'):'')+button(turn<historyTurns.length-2?'branch'+(turn+1):'summary',turn<historyTurns.length-2?'Suite':'Terminer','','primary')+'</div>')
}
