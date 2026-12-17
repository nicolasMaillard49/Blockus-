'use strict';
// Stable indices keep previous matches readable. Ratings describe local difficulty.
const roster=[
 ['Pixel',600,'Il préfère avancer et oublie parfois de défendre.',-.6],
 ['Nova',1100,'Elle compare les détours et économise ses murs.',0],
 ['Orion',1600,'Il anticipe ta meilleure réponse immédiate.',0],
 ['Pip',400,'Il explore les côtés et laisse beaucoup de passages.',-.85],
 ['Luna',750,'Elle court vers le but et utilise peu de murs.',-.74],
 ['Brique',850,'Il dépense vite ses murs. Fais-le bloquer trop tôt.',.76],
 ['Iris',950,'Elle surveille les sauts mais hésite sur les détours.',-.28],
 ['Atlas',1200,'Il aime les longues barrières qui coupent ta route.',.57],
 ['Vega',1350,'Elle prend les raccourcis et conserve ses murs.',-.29],
 ['Rune',1450,'Il cherche à t’enfermer contre les bords.',.38],
 ['Sora',1750,'Elle compare plusieurs ripostes avant de bloquer.',-.12],
 ['Nox',1900,'Il calcule ses ripostes et prépare un troisième coup.',.04],
 ['Milo',null,'Son niveau suit ton Elo et tes cinq derniers résultats. Il reste fixe pendant le duel.',0]
];
const adaptive=roster.length-1,bots=roster.map(r=>r[0]),levels=roster.map(r=>r[1]?r[1]+' Elo':'Adaptatif');
const divisions=[[3,0,4,5],[6,1,7,8],[9,2,10,11]];
const ordered=divisions.flat();
const signed=n=>n>0?'+'+n:String(n);
function adaptiveRating(){
 const recent=data.records.slice(0,5).reduce((sum,r)=>sum+(r.won?1:-1),0);
 return Math.max(400,Math.min(1900,data.elo+recent*28))
}
function rating(n){return n===adaptive?adaptiveRating():roster[n][1]}
function eloResult(own,rival,won){
 const expected=1/(1+10**((rival-own)/400));
 const after=Math.max(100,own+Math.round(32*(Number(won)-expected)));
 return {before:own,after,delta:after-own,rival}
}
function eloLabel(r){
 return r?.elo?r.elo.after+' Elo ('+signed(r.elo.delta)+')':''
}
function ladder(){
 const above=ordered.filter(n=>rating(n)>data.elo).length;
 const rows=ordered.map(n=>[bots[n],rating(n)]).concat([['Toi',data.elo]]).sort((a,b)=>b[1]-a[1]||Number(b[0]==='Toi')-Number(a[0]==='Toi'));
 const place=above+1;
 dialog('Classement local','<div class="ladder">'+rows.map(([name,value],i)=>'<div class="'+(name==='Toi'?'myRank':'')+'"><span>'+(i+1)+'</span>'+name+'<b>'+value+'</b></div>').join('')+'</div><p class="note">Rang '+place+'/13 face aux bots. Départ à 1 000 Elo. Chaque duel terminé compte, même avec indices. Les niveaux sont estimés. Milo s’adapte et reste hors classement.</p>'+button('nav2','Choisir un adversaire','game','primary'))
}
let pickLevel=1,matchRating=1100;
function setup(n=data.level,section=divisions.findIndex(list=>list.includes(n))){
 if(section<0)section=1;
 pickLevel=n;
 const resume=data.match?button('resume','Reprendre · '+bots[data.match.level]+' · Tour '+(data.match.turns.length+(data.match.turns.at(-1)?.[1]==null&&data.match.turns.length?0:1)),'play','secondary'):'';
 const tabs=['Initiation','Confirmés','Experts'].map((l,i)=>button('division'+i,l,'',i===section?'current':'')).join('');
 const cards=divisions[section].map(i=>button('level'+i,modelHTML([0,4,2,6,5,1,0,1,2,3,6,5][i],i%2,true)+'<strong>'+bots[i]+'</strong><span>'+rating(i)+'</span>','','bot'+(n===i?' pickedBot':''))).join('');
 dialog('Adversaires','<div class="league">'+button('ladder','Mon classement <b>'+data.elo+' Elo ›</b>','chart','item')+resume+
  '<div class="divisionTabs">'+tabs+'</div><div class="bots">'+cards+'</div>'+
  button('level'+adaptive,milo()+'Milo · Adaptatif <small>'+adaptiveRating()+' Elo</small>','','item autoBot'+(n===adaptive?' current':''))+
  '<p><b>'+bots[n]+'</b> · '+roster[n][2]+'</p>'+toggle('assistGame','Indices en duel',data.assist)+button('new','Défier '+bots[n]+' · '+rating(n),'game','primary')+'</div>')
}
// Vary risk, wall usage and the size and depth of the reply search.
function rivalMove(pos,n,elo){
 const list=ranked(pos,1);
 if(list[0].score>=99)return list[0].a;
 const bias=roster[n][3];
 const jitter=Math.max(0,(1150-elo)/750);
 const safe=list.filter(o=>o.score>-90);
 const pool=safe.length?safe:list;
 const advancing=pool.filter(o=>!iswall(o.a));
 if(advancing.length&&elo<1100&&Math.random()<jitter*.88){
  return advancing[Math.random()<jitter*.61?Math.floor(Math.random()*advancing.length):0].a
 }
 const seen=new Set(historyTurns.slice(-5).map(h=>h.s.p[1]));
 for(const o of pool){
  const wall=iswall(o.a);
  const penalty=!wall&&seen.has(o.a)&&distance(o.t,1)>=distance(pos,1)?.84:0;
  o.value=o.score+(wall?bias:0)-penalty+Math.random()*jitter*1.65;
 }
 pool.sort((a,b)=>b.value-a.value);
 if(elo<1150)return pool[0].a;
 const options=pool.slice(0,Math.min(15,3+Math.floor((elo-1150)/60)));
 const weight=Math.min(.94,.32+(elo-1150)/880);
 for(const o of options){
  const responses=ranked(o.t,0);
  let cost=responses[0].score;
  if(elo>=1700&&cost<99){
   // Minimax over the strongest candidate replies, including a third move.
   cost=Math.max(...responses.slice(0,elo>=1850?3:2).map(r=>r.score-.68*ranked(r.t,1)[0].score))
  }
  o.value-=weight*cost;
 }
 return options.sort((a,b)=>b.value-a.value)[0].a
}
