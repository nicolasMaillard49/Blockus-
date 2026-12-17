'use strict';
// Evaluate the position that was visible before each of the player's turns.
const reports=new WeakMap();
let showReply=false;
function reviewTurn(h){
 if(reports.has(h))return reports.get(h);
 const choices=ranked(h.s,0),actual=choices.find(o=>o.a===h.a);
 const gap=choices[0].score-actual.score;
 const grade=gap<.05?0:gap<.78?1:gap<1.8?2:3;
 const best=grade===0?actual:choices[0];
 const label=actual.score===100?'Coup gagnant':best.score===-100?'Fin forcée':['Excellent','Bon coup','Imprécision','Erreur'][grade];
 const report={actual,best,grade,label,gap};
 reports.set(h,report);return report
}
function simpleMove(a){
 if(!iswall(a))return 'Pion en '+nameOf(a);
 const i=index(a.slice(1)),h=a[0]==='h';
 return (h?'Mur sous ':'Mur à droite de ')+nameOf(i)+'–'+nameOf(i+(h?1:9))
}
function impact(pos,o){
 if(o.score===100)return 'Tu franchis la ligne et tu gagnes.';
 if(o.score===-100)return 'Le rouge peut gagner au prochain coup.';
 const e=effects(pos,o.t);
 const jump=moves(o.t.g,o.t.p[1],o.t.p[0]).some(i=>row(i)-row(o.t.p[1])===2);
 if(jump)return 'Le rouge peut te sauter par-dessus.';
 if(iswall(o.a)){
  if(e.me)return 'Tu ajoutes '+e.me+' pas à ton trajet et '+e.opp+' au rouge.';
  return e.opp?'Le rouge doit faire '+e.opp+' pas de plus. Ton trajet reste intact.':'Tu dépenses un mur sans allonger le trajet du rouge.'
 }
 if(e.me<0)return 'Tu gagnes '+(-e.me)+' pas vers la ligne verte.';
 return e.me?'Tu t’éloignes du but de '+e.me+' pas.':'Tu restes à la même distance du but.'
}
function rationale(h){
 const {actual,best,grade}=reviewTurn(h);
 if(best.score===-100)return 'Tous les coups laissaient une arrivée au rouge. Reviens au tour précédent pour voir où il a pris l’avantage.';
 if(actual.score===100)return 'Tu atteins la dernière rangée avant ton adversaire. Même une case sur le côté suffit.';
 if(best.score===100)return 'Tu pouvais gagner tout de suite en allant en '+nameOf(best.a)+'. Regarde toujours la ligne d’arrivée avant de bloquer.';
 if(actual.score===-100)return 'Tu laisses le rouge finir en un coup. '+simpleMove(best.a)+' empêchait cette arrivée immédiate.';
 if(!grade)return impact(h.s,actual)+' Ce coup fait partie des meilleurs selon le calcul de Milo.';
 return simpleMove(actual.a)+'. '+impact(h.s,actual)+' Milo préfère jouer autrement. '+simpleMove(best.a)+'. '+impact(h.s,best)
}
function reviewOverview(){
 const list=historyTurns.map(reviewTurn),counts=[0,0,0,0];
 list.forEach(r=>counts[r.grade]++);
 const accuracy=Math.round(list.reduce((sum,r)=>sum+[100,85,55,10][r.grade],0)/list.length);
 const moments=list.map((r,i)=>({...r,i})).filter(r=>r.grade>1).sort((a,b)=>b.gap-a.gap).slice(0,3);
 const stats=counts.map((n,g)=>'<span class="g'+g+'"><b>'+n+'</b>'+['Excellents','Bons','Imprécisions','Erreurs'][g]+'</span>').join('');
 const title=(record.resigned?'Abandon':record.won?'Victoire':'Défaite')+' · '+bots[record.level];
 dialog(title,'<div class="report"><div class="reportTop"><strong>'+accuracy+' %</strong><span>Précision estimée<br>'+eloLabel(record)+'</span></div>'+
 '<div class="quality">'+stats+'</div><h3>'+(moments.length?'Moments clés':'Aucune erreur majeure détectée')+'</h3>'+
 moments.map(r=>button('turn'+r.i,'<span>'+(r.i+1)+'</span>'+simpleMove(r.actual.a)+'<small class="g'+r.grade+'">'+r.label+' ›</small>','','item')).join('')+
 button('turn0','Revoir les '+list.length+' tours','play','primary')+
 '<p class="note">Milo compare tes choix sur un coup. La précision est la moyenne des notes de gauche à droite (100, 85, 55, 10). Les distances ignorent les sauts.</p></div>')
}
function openReview(){
 viewBetter=false;showReply=false;analyse(0);reviewOverview()
}
function replayArrow(start,a,color){
 if(iswall(a))return '';
 const dx=fileOf(a)-fileOf(start),dy=row(a)-row(start);
 const angle=Math.atan2(dy,dx)*180/Math.PI,len=10*Math.hypot(dx,dy)-1.4;
 return '<svg class="trace replayArrow" viewBox="0 0 90 90" aria-hidden="true"><g transform="translate('+(fileOf(start)*10+5)+' '+(row(start)*10+5)+') rotate('+angle+')"><path d="M3.3 -0.8H'+(len-3)+'V-2.7L'+len+' 0 '+(len-3)+' 2.7V.8H3.3Z" fill="'+color+'" stroke="#0a1827" stroke-width=".34"/></g></svg>'
}
function analyse(turn=0){
 stop();mode='review';review=turn;page=3;resetInput();done=true;
 const h=historyTurns[turn],report=reviewTurn(h),{grade,actual,best,label}=report;
 const reply=showReply&&h.b!=null;
 const choice=viewBetter?best:actual;
 s=reply?play(actual.t,h.b,1):h.s;
 if(viewBetter)hint={a:best.a};
 const title=reply?'Réponse de '+bots[record.level]:viewBetter?'Conseil de Milo':label;
 const detail=reply?simpleMove(h.b)+' · '+distance(s,0)+' pas pour toi, '+distance(s,1)+' pour le rouge.':simpleMove(choice.a)+'. '+impact(h.s,choice);
 const nav=button('prev','‹','','tool stepper','Tour précédent')+
  button('overview','Bilan','','tool')+
  (grade?button('better',viewBetter?'Ton coup':'Milo','','tool compareMove'):'')+
  (h.b!=null?button('reply',reply?'Ton coup':'Réponse','','tool'):'')+
  button('following',turn===historyTurns.length-1?'Fin':'›','','primary stepper','Tour suivant');
 readText=rationale(h);
 head();main.className='focus';
 const timeline=historyTurns.map((t,i)=>'<i class="g'+reviewTurn(t).grade+(i===turn?' here':'')+'"></i>').join('');
 main.innerHTML=boardHTML()+'<section class="panel"><div class="toolbar">'+button('menu','','list','tool','Menu')+button('overview','<span>Tour '+(turn+1)+' / '+historyTurns.length+'</span><strong>'+title+'</strong>','','titleButton')+button('settings','','gear','tool','Réglages')+'</div>'+
 '<div class="dock analysis"><div class="timeline" aria-hidden="true">'+timeline+'</div><div class="caption">'+button('explain','<span>'+detail+'</span>',grade>1&&!viewBetter&&!reply?'help':'bulb','brief')+'</div><div class="finishbuttons">'+nav+'</div></div></section>';
 drawModels(main);refreshScene();
 if(reply)animateTurn(h.s,s)
}
