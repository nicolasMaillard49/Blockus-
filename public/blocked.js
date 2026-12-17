'use strict';
let siegeId=0;
const blocked=()=>mode==='blocked';
const siegePhases=['Ouverture','Milieu','Finale'];
const siegePhase=i=>Math.floor(i/12);
const siegeBest=i=>(data.siegeLog||[]).reduce((best,r)=>r.id===i&&r.outcome==='win'?Math.min(best,r.turns.length):best,Infinity);
const siegeCount=()=>sieges.filter((_,i)=>isFinite(siegeBest(i))).length;
const siegeNext=(after=-1)=>sieges.map((_,j)=>(after+j+1)%sieges.length).find(i=>!isFinite(siegeBest(i)));
const siegeTitle=i=>pad(i+1)+' · '+sieges[i][0];
function siegeLaunch(){
 const maze='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" aria-hidden="true"><path d="M3 9V3h8m5 0h5v12M3 14v7h6v-5m5 5h7M8 8h8v8m-8-4h3"/></svg>';
 return button('siegeList',maze+'<strong>Bloqué</strong><small>Expert</small><span>'+siegeCount()+' / '+sieges.length+'</span>','','siegeLaunch')
}
function siegeList(start){
 const last=data.siegeLast;
 const i=start??(blocked()?siegeId:data.siegeRuns?.[last]?last:siegeNext()??0);
 const phase=siegePhase(i),base=phase*12,pg=Math.floor((i-base)/4);
 const tabs=siegePhases.map((l,j)=>button('siegeTab'+j,l,'',j===phase?'selected':'')).join('');
 const pages=[0,1,2].map(j=>button('siegePage'+(base+4*j),pad(base+4*j+1)+' – '+pad(base+4*j+4),'',j===pg?'selected':'')).join('');
 const entries=sieges.slice(base+4*pg,base+4*pg+4).map(([name,pre],j)=>{
  const n=base+4*pg+j,score=siegeBest(n),active=data.siegeRuns?.[n]?.length;
  const note=active?'Reprendre':isFinite(score)?score+' coups':pre.filter(iswall).length+' murs';
  return button('siegePlay'+n,'<span>'+pad(n+1)+'</span><strong>'+name+'</strong><span>'+note+'</span>',isFinite(score)?'check':'','siegeRow'+(active?' live':''))
 }).join('');
 dialog('Bloqué · '+siegeCount()+'/'+sieges.length,'<div class="siegeList"><p>Atteins le haut avant que Cerbère arrive en bas. Sans indice ni retour en arrière. Hors Elo.</p><div class="divisionTabs">'+tabs+'</div>'+entries+'<div class="divisionTabs">'+pages+'</div></div>')
}
function siegeInfo(){
 const stock=k=>distance(s,k)+' pas · '+s.n[k]+' mur'+(s.n[k]===1?'':'s');
 dialog(siegeTitle(siegeId),'<p>'+siegePhases[siegePhase(siegeId)]+' · '+s.walls.length+' murs sur le terrain</p>'+
  '<p>Ton pion est entouré. Atteins n’importe quelle case de la ligne du haut avant que Cerbère arrive en bas.</p>'+
  '<div class="distances"><span>Toi <b>'+stock(0)+'</b></span><span>Cerbère <b>'+stock(1)+'</b></span></div>'+
  '<p>Les distances ne comptent pas les sauts. Aucun indice, aucune annulation. Ton Elo reste inchangé.</p>'+button('close','Retour au plateau','game','primary'))
}
function siegePanel(){
 const turn=sieges[siegeId][1].length/2+historyTurns.length+(wait||done?0:1);
 const bar='<div class="toolbar">'+button('menu','','list','tool','Menu')+
  button('siegeInfo','<span>Bloqué · Tour '+turn+'</span><strong>'+siegeTitle(siegeId)+'</strong>','','titleButton')+
  button('settings','','gear','tool','Réglages')+'</div>';
 if(done){
  const won=win(s.p[0],0),next=won?siegeNext(siegeId):undefined;
  const label=won?'Victoire en '+historyTurns.length+' coups':'Cerbère a gagné';
  return bar+'<div class="dock result"><div class="outcome">'+icon(won?'trophy':'flag')+label+'</div><div class="finishbuttons duelEnd">'+
   button('home','Menu','home','tool')+(next==null?button('siegeList','Défis','list','tool'):button('siegeRestart','Rejouer','reset','tool'))+
   (next==null?button('siegeRestart','Rejouer','reset','primary'):button('siegePlay'+next,'Suivant','','primary'))+'</div></div>'
 }
 const caption=guideOpen?'<div class="caption">'+button('siegeInfo','<span>Rejoins le haut avant Cerbère.</span>','target','brief')+button('dismiss','','x','tool','Masquer les consignes')+'</div>':'';
 return bar+'<div class="dock'+(wait?' waiting':'')+'">'+caption+selector()+'<div class="playtools">'+
  button('siegeInfo','Position','target')+button('siegeRetry','Recommencer','reset')+'</div></div>'
}
function siegeMenu(){
 const options=[['home',done?'Accueil':'Accueil · garder la partie','home'],['siegeList','Autres défis','list'],['siegeRetry','Recommencer','reset']];
 if(!done)options.push(['siegeGiveUp','Abandonner','flag']);
 options.push(['themes','Thèmes','layers'],['help','Règles','help'],['settings','Réglages','gear']);
 dialog('Bloqué','<div class="gameMenu">'+options.map(([a,l,ic])=>button(a,l,ic,'item')).join('')+'</div>')
}
function siegeAction(a){
 if(a==='siegeList')return siegeList();
 if(a.startsWith('siegeTab')){
  const base=12*Number(a.slice(8));
  let i=base;while(i<base+12&&isFinite(siegeBest(i)))i++;
  return siegeList(i===base+12?base:i)
 }
 if(a.startsWith('siegePage'))return siegeList(Number(a.slice(9)));
 if(a.startsWith('siegePlay'))return startSiege(Number(a.slice(9)));
 if(!blocked())return;
 if(a==='siegeInfo')return siegeInfo();
 if(a==='siegeRetry'||a==='siegeGiveUp'){
  if(done||!historyTurns.length)return a==='siegeRetry'?startSiege(siegeId):siegeAction('siegeQuit');
  const retry=a==='siegeRetry',label=retry?'Recommencer':'Abandonner';
  return dialog(label+' le défi ?','<p>Cette tentative sera terminée. Tes records restent enregistrés.</p>'+
   button(retry?'siegeRestart':'siegeQuit',label,retry?'reset':'flag','primary')+button('close','Continuer','','textBtn'))
 }
 if(a==='siegeRestart'||a==='siegeQuit'){
  if(!done)archiveSiege(a==='siegeRestart'?'restart':'resign');
  return a==='siegeRestart'?startSiege(siegeId):home()
 }
}
function startSiege(i){
 if(!sieges[i])return home();
 stop();mode='blocked';page=2;siegeId=i;prediction=record=null;done=finished=false;
 historyTurns=[];s=siegeStart(i);resetInput();
 const turns=data.siegeRuns?.[i];
 // Rebuild only complete, legal turns. A reload can also catch a pending reply.
 function replay(a,k){
  if(!iswall(a)&&!moves(s.g,s.p[k],s.p[1-k]).includes(a))return false;
  const next=play(s,a,k);if(!next||win(next.p[k],k))return false;
  s=next;return true
 }
 if(Array.isArray(turns))for(const pair of turns){
  if(!Array.isArray(pair))break;
  const [a,b]=pair,h={s,a,b};
  if(!replay(a,0))break;
  historyTurns.push(h);
  if(b==null||!replay(b,1)){h.b=null;break}
 }
 guideOpen=!historyTurns.length;
 const last=historyTurns.at(-1);
 if(last&&last.b==null)return queueReply(last);
 saveSiege();render()
}
const siegeTurns=()=>historyTurns.map(h=>[h.a,h.b??null]);
function saveSiege(){
 (data.siegeRuns??={})[siegeId]=siegeTurns();
 data.siegeLast=siegeId;data.lastPlay='blocked';save()
}
function archiveSiege(outcome){
 if(historyTurns.length)(data.siegeLog??=[]).unshift({id:siegeId,at:Date.now(),outcome,turns:siegeTurns()});
 delete data.siegeRuns[siegeId];data.lastPlay='home';save()
}
function journalSieges(rows){
 const active=Object.entries(data.siegeRuns||{}).filter(([,t])=>t.length).map(([id,turns])=>({id:+id,turns,outcome:'live'}));
 const games=active.concat(data.siegeLog||[]);
 if(!games.length)return;
 rows.push('','## Bloqué · '+siegeCount()+'/'+sieges.length,'');
 const labels={win:'Victoire',loss:'Défaite',restart:'Recommencé',resign:'Abandon',live:'En cours'};
 for(const r of games){
  const start=siegeStart(r.id);
  rows.push('### '+siegeTitle(r.id)+' · '+labels[r.outcome]+(r.at?' · '+stamp(r.at):''),'',
   'Départ en '+start.p.map(nameOf).join(' et ')+' · '+start.walls.length+' murs déjà posés.','',
   '| Tour | Mon coup | Cerbère |','| ---: | --- | --- |');
  r.turns.forEach(([a,b],j)=>rows.push('| '+(sieges[r.id][1].length/2+j+1)+' | '+desc(a)+' | '+(b==null?'—':desc(b))+' |'));
  rows.push('')
 }
}
