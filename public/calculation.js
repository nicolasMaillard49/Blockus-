'use strict';
// Predictions use the live position. No answer is inferred from the exercise number.
let prediction=null;
const predicting=()=>mode==='exercise'&&!!prediction&&!done;
function forecast(p,i,j){
 if(!j)return null;
 const {step:level,number}=seriesInfo(i,j);
 if(level<3)return null;
 const hard=level===4,type=courses[i][1],mine=distance(p,0),opp=distance(p,1);
 let answer,question,why,mark,lower=0;
 if(type==='pair'){
  mark=p.pair.trap[0];
  const gain=effects(p,place(p,mark,0)).net;
  lower=-4;
  if(hard){
   answer=p.pair.trap[2];
   question='Mur doré, réponse du rouge, puis second mur. Quel gain net maximal garantis-tu ?';
   why='Le rouge peut répondre en '+nameOf(p.pair.trap[1])+'. Même ta meilleure seconde pose ne garantit alors que '+answer+' pas de gain net.'
  }else{
   answer=gain;
   question='Quel gain net procure le mur doré, avant que le rouge ne joue ?';
   why=explainWall(p,mark)
  }
 }else if(type==='force'){
  if(hard){
   answer=p.left;lower=1;
   question=(i===39?'Mur obligatoire au premier tour. ':'')+'Combien de tes coups suffisent pour gagner face à toute défense ?';
   why='Le rouge peut te retarder jusqu’au tour '+answer+'. Un plan plus rapide dépendrait d’une erreur de sa part.'
  }else{
   answer=moves(p.g,p.p[1],p.p[0]).length;
   question='Si le rouge avait le trait, combien de cases pourrait-il atteindre en un coup ?';
   why='Ses cases légales sont '+moves(p.g,p.p[1],p.p[0]).map(nameOf).join(', ')+'. Vérifie les sauts avant de les compter.'
  }
 }else if(['jump','flank'].includes(type)){
  const legal=moves(p.g,...p.p),jumps=legal.filter(a=>Math.abs(row(a)-row(p.p[0]))+Math.abs(fileOf(a)-fileOf(p.p[0]))===2);
  if(hard){
   answer=Math.min(...jumps.map(a=>distance(step(p,a,0),0)));
   question='Après le meilleur saut, combien de pas restera-t-il sans compter les futurs sauts ?';
   why='Compare les cases de réception. La plus proche du but laisse '+answer+' pas en tenant compte des murs.'
  }else{
   answer=legal.length;lower=1;
   question='Combien de cases différentes sont accessibles à ton pion en un seul coup ?';
   why='Tu peux atteindre '+legal.map(nameOf).join(', ')+'. La case du rouge est occupée. Vérifie la réception derrière lui.'
  }
 }else if(type==='route'){
  const n=path(p,0,true).length;
  if(hard){
   answer=n;lower=1;
   question='Le rouge reste fixe. En combien de coups peux-tu atteindre le haut au plus vite ?';
   why='Le trajet le plus court prend '+n+' coups. Compte chaque changement de colonne et chaque saut comme un coup.'
  }else{
   const candidates=moves(p.g,...p.p).map(a=>({a,d:path(p,0,true,a)?.length})).filter(o=>o.d!=null);
   const target=candidates.find(o=>o.d>=n)||candidates[0];
   mark=target.a;answer=target.d;
   question='Après un pas sur la case dorée, combien de coups resterait-il ? Rouge fixe.';
   why='Avec ce premier coup, le total serait de '+(1+answer)+' coups. Le minimum au départ est de '+n+'.'
  }
 }else if(type==='race'){
  lower=-5;
  if(hard){
   answer=Math.max(0,mine-opp+1);
   question='Si tu poses un mur sans te ralentir, combien de pas doit-il ajouter au minimum pour rester en tête ? Sans saut.';
   why='Tu es à '+mine+' pas, le rouge à '+opp+'. Il jouera après ta pose. Il doit donc lui rester au moins '+(mine+1)+' pas.'
  }else{
   answer=opp-mine;
   question='Sans saut, quelle est ton avance en pas ? Une valeur négative indique un retard.';
   why='Le rouge a '+opp+' pas et toi '+mine+'. Ton avance vaut donc '+answer+' pas.'
  }
 }else{
  const valid=solutions(p,i);
  if(hard){
   const gain=effects(p,place(p,valid[0],0));
   answer=gain.net;
   question=type==='net'?'Quel gain net maximal peux-tu tirer d’un mur ?':'Combien de pas peux-tu ajouter au rouge au maximum sans te ralentir'+([7,25].includes(i)?' avec un mur vertical':i===24?' avec un mur horizontal':'')+' ?';
   why='La meilleure pose ajoute '+gain.opp+' pas au rouge et '+gain.me+' à ton trajet. Le gain net vaut '+answer+'.'
  }else{
   const others=actionList(p,0).filter(o=>iswall(o.a)&&!valid.includes(o.a)).sort((a,b)=>effects(p,b.t).opp-effects(p,a.t).opp);
   mark=others[0].a;answer=effects(p,others[0].t).net;lower=-4;
   question='Combien de pas le mur doré fait-il perdre au rouge, une fois ton détour déduit ?';
   why=explainWall(p,mark)
  }
 }
 const first=Math.max(Math.min(lower,answer),answer-((number*17+mine+opp)%4));
 return {question,answer,why,mark,options:range(4).map(n=>n+first)}
}
function explainWall(p,w){
 const e=effects(p,place(p,w,0));
 return 'Ce mur ajoute '+e.opp+' pas au rouge et '+e.me+' à ton trajet. Le gain net vaut '+e.net+' avant le coût du tour de pose.'
}
function predictionPanel(){
 const q=prediction;
 return '<div class="dock predict"><div class="caption"><button class="brief" data-a="mathHelp">'+icon('target')+'<span>'+q.question+'</span></button></div><div class="answers">'+q.options.map(n=>button('guess'+n,n,'','secondary')).join('')+'</div><div class="mathTools">'+button('mathHelp','Méthode','bulb','tool')+button('skipMath','Jouer directement','','tool')+'</div></div>'
}
function mathHelp(){
 const gain=['wall','net','block','pair'].includes(kind());
 dialog('Avant de jouer',coach(prediction.question,'À toi de calculer')+'<p>'+(gain?'Calcule la différence entre les pas du rouge et les tiens. Recommence après la séquence. La variation de cet écart donne le gain net. Un mur doré représente une hypothèse.':courses[id][3])+'</p>'+button('close','Retour au calcul','target','primary'))
}
function answerForecast(value){
 const q=prediction,k=key(id,v);
 if(!predicting())return;
 prediction=null;
 if(value!=null){
  const correct=value===q.answer;
  if(!correct){
   assisted=true;
   data.miss[k]=(data.miss[k]||0)+1;
   if(data.log[k])data.log[k].mastered=false
  }
  chime(correct?1:0);
  dialog(correct?'Bien calculé':'À revoir',coach(q.why,'Réponse · '+q.answer)+'<p>'+courses[id][4]+'</p>'+button('close','Jouer la position','play','primary'))
 }
 guideOpen=true;resetInput();checkpoint();render()
}
