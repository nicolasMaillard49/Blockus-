'use strict';
// Two placements separated by one real red move. The score is a change
// in the difference between shortest routes, relative to the starting board.
sections.push('Combiner deux murs');
const pairLessons=[
 ['L’ordre des murs','Avant de choisir le premier mur, imagine que tu poses le second à sa place. Quelle sortie le rouge prendrait-il aussitôt ?','La première pose doit protéger la seconde. Un même dessin final ne suffit pas si le rouge a déjà franchi la porte.'],
 ['Le mur préparatoire','Observe deux chemins du rouge. Quel point pourrais-tu préparer maintenant pour les couper au tour suivant ?','Le premier mur peut ne rien rapporter sur le coup. Sa valeur vient du détour que le deuxième mur rend inévitable.'],
 ['La double menace','Prévois une suite pour chaque direction du rouge. Après son déplacement, recalcule où placer le deuxième mur.','Une fourchette crée deux menaces. Même si le rouge évite la première, une seconde réponse reste à ta disposition.'],
 ['Le sacrifice de trajet','Compte le coût pour les deux camps. Un détour personnel peut être rentable si le rouge perd davantage.','Soustrais tes pas supplémentaires à ceux du rouge. En duel, vérifie aussi le temps dépensé à construire et les sauts possibles.']
];
pairLessons.forEach(([title,tip,end],i)=>{
 courses.push([title,'pair','Pose deux murs avec une réponse du rouge entre les deux.',tip,end,pairBank[i].map(entry=>entry.text)]);
 seriesOrder.push(range(15).map(j=>j+1))
});
function pairPosition(i,j){
 const pair=pairBank[i-40][j];
 const [a,b,...walls]=pair.text.split(' '),p=state(a,b,walls.join(' '),[2,0]);
 return {...p,pair,base:distance(p,1)-distance(p,0)}
}
function pairLine(p){return p.pair.lines.find(line=>line.b===p.p[1])}
function pairSolutions(p){return p.n[0]===2?[p.pair.a]:pairLine(p).choices}
function pairGoal(p){
 return (p.n[0]===2?'Deux murs, une réponse rouge.':'Rouge en '+nameOf(p.p[1])+'. Dernier mur.')+' Vise '+(p.n[0]===2?p.pair.score:pairLine(p).top)+' pas de gain net au total.'
}
function pairFeedback(before,after){
 const gain=distance(after,1)-distance(after,0)-before.base;
 if(before.n[0]===1)return 'Gain total de '+gain+' pas sur les '+pairLine(before).top+' possibles. '+courses[id][3];
 // Explain a counterexample to the actual attempted first wall, on demand.
 const counters=moves(after.g,after.p[1],after.p[0]).map(b=>{
  const z=step(after,b,1);
  if(win(b,1))return {b,score:-Infinity};
  const scores=allWalls.map(w=>place(z,w,0)).filter(Boolean).map(t=>distance(t,1)-distance(t,0)-before.base);
  return {b,score:Math.max(...scores)}
 }).sort((a,b)=>a.score-b.score);
 const c=counters[0];
 if(!c||!Number.isFinite(c.score))return 'Le rouge peut empêcher la combinaison avant ta deuxième pose.';
 return 'Après une réponse en '+nameOf(c.b)+', même ton meilleur second mur plafonne à '+c.score+' pas de gain net. Il en faut '+before.pair.score+'.'
}
function pairRecap(){
 const start=historyTurns[0].s,after=play(start,historyTurns[0].a,0),immediate=effects(start,after).net;
 const e=effects(start,s),defense=nameOf(s.p[1]);
 const other=start.pair.lines.filter(l=>l.b!==s.p[1]);
 dialog('Ta combinaison','<p>Le premier mur change l’écart de '+signed(immediate)+' pas. Le rouge répond en '+defense+'.</p>'+
  '<div class="numbers">'+[[e.opp,'Rouge'],[e.me,'Toi'],[e.net,'Gain net']].map(([d,l])=>'<div><strong>'+signed(d)+'</strong>'+l+'</div>').join('')+'</div>'+
  '<p>'+courses[id][4]+'</p><h3>Essaie une autre défense</h3>'+
  other.map(l=>button('defense'+l.b,'Rouge en '+nameOf(l.b)+' · objectif +'+l.top,'play','item')).join('')+
  button('close','Compris','check','primary'))
}
function tryDefense(b){
 const t=position(id,v);
 if(!t.pair.lines.some(l=>l.b===b))return;
 stop();historyTurns=[{s:t,a:t.pair.a,b}];
 s=step(play(t,t.pair.a,0),b,1);
 prediction=null;done=false;bonus=0;assisted=false;guideOpen=true;resetInput();checkpoint();render()
}
function pairDemo(i){
 const p=position(i,0),{a,score,trap,lines}=p.pair;
 return [trap[0],courses[i][0],'Le rouge joue en '+nameOf(trap[1])+'. Même avec le meilleur second mur, le gain tombe à '+trap[2]+' pas. '+courses[i][3],
 'Cette première pose garantit un gain de '+score+' pas. Si le rouge va en '+nameOf(lines[0].b)+', continue avec ce mur. '+desc(lines[0].choices[0])+'. '+courses[i][4]]
}
