'use strict';
const $=q=>document.querySelector(q),main=$('main'),modal=$('dialog');
let data=loadProfile();
const xp=()=>Object.keys(data.done).length*20+data.records.reduce((n,r)=>n+(r.won?30:r.resigned?0:5),0);
const pad=n=>String(n).padStart(2,'0');
const key=(i,v)=>i+'-'+v;
const total=v=>courses.filter((_,i)=>data.done[key(i,v)]).length;

const button=(a,label,ic='',cls='',title='')=>`<button data-a="${a}" class="${cls}" ${title?'aria-label="'+title+'" title="'+title+'"':''}>${ic?icon(ic):''}${label}</button>`;
let timer;
function toast(msg){clearTimeout(timer);$('#toast').textContent=msg;$('#toast').className='show';timer=setTimeout(()=>$('#toast').className='',2600)}
function head(){
 document.body.classList.toggle('guestMode',guest);
 document.body.classList.toggle('playing',true);
 $('nav').innerHTML=[['book','Cours'],['puzzle','Exercices'],['game','Jouer'],['chart','Bilan']].map(([ic,l],i)=>button('nav'+i,l,ic,page===i?'sel':'')).join('');
 $('.utils').innerHTML=button('nav3',xp()+' XP','zap','xp')+'<span class="divider"></span>'+button('sound','',data.sound?'sound':'mute','icon',data.sound?'Couper le son':'Activer le son')+button('settings','','gear','icon','Réglages')
}
function dialog(title,content){
 modal.setAttribute('aria-label',title);modal.innerHTML='<div class="dialogHead"><h2>'+title+'</h2>'+button('close','','x','icon','Fermer')+'</div><div class="dialogBody">'+content+'</div>';if(!modal.open)modal.showModal();drawModels(modal);fitModal()
}
function fitModal(){
 if(!modal.open)return;
 const room=$('main').clientHeight-16;
 modal.style.setProperty('--scale',Math.min(1,Math.max(1,room)/modal.offsetHeight))
}
function viewport(){
 const view=window.visualViewport;
 if(view&&Math.abs(view.scale-1)<.01){
  document.documentElement.style.setProperty('--screen',Math.floor(view.height)+'px')
 }
 fitModal();positionMilo();layoutScene()
}
window.addEventListener('resize',viewport);
window.addEventListener('pageshow',viewport);
window.visualViewport?.addEventListener('resize',viewport);
document.fonts?.ready.then(fitModal);
viewport();
function rules(n=0){
 const parts=[
 ['Traversée','Rejoins la ligne verte en haut avant que le rouge atteigne celle du bas. Toute la rangée compte.','À chaque tour, déplace ton pion d’une case horizontalement ou verticalement, ou pose un mur. En duel, chacun a dix murs.'],
 ['Au contact','Si le pion voisin est accessible, tu peux sauter par-dessus. Un mur entre vous empêche le saut.','Si un mur ou le bord bloque la réception, tu peux passer en diagonale sur un côté libre du pion adverse.'],
 ['Les murs','Glisse Horizontal ou Vertical sur le plateau. Relâche au vert pour poser ton mur. Le viseur flotte au-dessus de ton doigt. En rouge ou hors de la grille, il annule la pose.','Un mur couvre deux cases. Les murs peuvent se toucher, jamais se croiser ni se chevaucher. Chacun doit garder un chemin vers son but.'],
 ['Les distances','Touche le titre du duel pour comparer les trajets. Les distances ignorent les sauts. Le nombre entre les deux orientations indique ta réserve de murs.','Dans les leçons de trajet, le rouge reste immobile et les sauts comptent. Touche la tête de Milo au bord de l’écran pour obtenir une piste. La solution reste cachée jusqu’à ta demande.']
 ];
 const [title,p,q]=parts[n];
 dialog('Règles · '+(n+1)+' / 4','<h3>'+title+'</h3><p>'+p+'</p><p>'+q+'</p><div class="actions">'+(n?button('rule'+(n-1),'Retour','','secondary'):'')+button(n===3?'close':'rule'+(n+1),n===3?'Compris':'Suite','','primary')+'</div>')
}
let page=0,mode='lesson',id=0,v=0,s,historyTurns=[],ori='p',hint=null,feedback='',bad=false,done=false,bonus=0,botTimer,wait=false,finished=false,review=-1,viewBetter=false,record=null;
const kind=()=>courses[id][1],training=()=>mode==='lesson'||mode==='exercise';
const wallOnly=()=>training()&&(['wall','net','block','pair'].includes(kind())||(kind()==='force'&&s?.n[0]>0));
function resetInput(){
 hint=null;feedback='';bad=false;ori=wallOnly()?([7,25].includes(id)?'v':'h'):'p'
}
function stop(){clearMoment();abortDrag();window.scrollTo(0,0);clearTimeout(botTimer);wait=false;$('#toast').className='';modal.close()}
function lesson(i,variant=0,show=true){
 guideOpen=show;assisted=false;
 stop();id=i;v=variant;page=v?1:0;mode=v?'exercise':'lesson';
 if(!v)data.current=i
 historyTurns=[];s=position(i,v);prediction=forecast(s,id,v);done=false;bonus=0;resetInput();checkpoint();render()
}
function checkpoint(){
 if(!training())return;
 data.lastPlay='practice';
 data.practice=done?null:{id,v,assisted,predict:!!prediction,reply:historyTurns[0]?.b,setup:courses[id][5][v],moves:historyTurns.map(h=>h.a)};
 save()
}
function restoreSession(){
 if(data.lastPlay==='blocked'&&data.siegeRuns?.[data.siegeLast])return startSiege(data.siegeLast);
 if(data.lastPlay==='home'||(!data.match?.turns?.length&&!data.practice&&data.lastPlay!=='duel')){id=data.current;return home(false)}
 if(data.match&&(data.lastPlay==='duel'||(!data.lastPlay&&data.match.turns?.length)))return startGame(true);
 const p=data.practice;
 if(!p||!courses[p.id]||courses[p.id][5][p.v]!==p.setup||!Array.isArray(p.moves))return lesson(data.current);
 stop();id=p.id;v=p.v;page=v?1:0;mode=v?'exercise':'lesson';
 s=position(id,v);historyTurns=[];
 for(const a of p.moves){
  if(!solutions(s,id).includes(a))return lesson(id,v);
  const h={s,a};historyTurns.push(h);s=play(s,a,0);
  if(kind()==='pair'&&s.n[0]===1){
   if(!s.pair.lines.some(l=>l.b===p.reply))return lesson(id,v);
   h.b=p.reply;s=step(s,h.b,1)
  }
  if(['race','force'].includes(kind())&&!win(s.p[0],0)){h.b=defensiveReply(s);s=withReply(s,h.b)}
 }
 prediction=p.predict&&!historyTurns.length?forecast(s,id,v):null;assisted=p.assisted;guideOpen=!historyTurns.length||['pair','force'].includes(kind());done=false;bonus=0;
 resetInput();render()
}
function restore(ts){
 let t=state();return ts.map(([a,b])=>{let old=t;t=play(t,a,0);if(b!=null)t=play(t,b,1);return {s:old,a,b}})
}
function startGame(resume=false){
 guideOpen=!resume;
 stop();page=2;mode='duel';done=false;finished=false;record=null;
 const match=resume&&data.match;
 if(match)data.level=match.level;
 matchRating=match?.rating??rating(data.level);
 historyTurns=match?restore(match.turns):[];
 const last=historyTurns.at(-1);
 s=last?play(last.s,last.a,0):state();
 if(last&&last.b==null){resetInput();return queueReply(last)}
 if(last)s=play(s,last.b,1);
 resetInput();saveMatch(!!match?.shown);render()
}
function saveMatch(shown=false){
 data.lastPlay=finished?'home':'duel';
 data.match=finished?null:{rating:matchRating,shown,turns:historyTurns.map(h=>[h.a,h.b]),level:data.level};save()
}
function boardHTML(){
 const duel=mode==='duel'||blocked();
 const piece=k=>{
  const label=(k?'Pion adverse':'Ton pion')+' en '+nameOf(s.p[k]);
  const ring=k?'':'<i aria-hidden="true" class="myRing"></i>';
  return '<span role="img" aria-label="'+label+'">'+ring+modelHTML(data.theme,k)+'</span>'
 };
 const active=!predicting()&&ori==='p'&&!wait&&!done&&mode!=='review',legal=active?moves(s.g,s.p[0],s.p[1]):[];
 let cells='',bars='',dots='',coords='',trace='';
 const marks=hint?.path||[];
 for(let i=0;i<81;i++){
 const r=row(i),c=fileOf(i),k=s.p.indexOf(i),spot=legal.includes(i),goal=r===0?'topline':r===8?'bottomline':'';
 const pos='style="--c:'+c+';--r:'+r+'"';
 const light=hint?.a===i,ghost=(predicting()&&prediction.mark===i)||mode==='review'&&!showReply&&!viewBetter&&historyTurns[review]?.a===i;
 const tag=spot?'button':'div';
 cells+=`<${tag} ${pos} class="cell ${goal} ${spot?'legal':''} ${light?'light':''} ${ghost?'ghost':''} ${marks.includes(i)?'route':''}" ${spot?'aria-label="Aller en '+nameOf(i)+'" data-a="move'+i+'"':''}>${k>=0?piece(k):spot?'<span class="dot"></span>':goal?'<svg aria-hidden="true" class="chev" viewBox="0 0 20 12"><path d="M3 9 10 3 17 9" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>':''}</${tag}>`;
 if(data.coords){
 if(!c)coords+='<span class="rank" '+pos+'>'+(9-r)+'</span>';
 if(r===8)coords+='<span class="file" '+pos+'>'+nameOf(i)[0]+'</span>'
 }
 }
 if(marks.length){
 const pts=[s.p[hint.k||0],...marks].map(i=>(fileOf(i)*10+5)+','+(row(i)*10+5)).join(' ');
 trace='<svg class="trace '+(hint.k?'opp':'')+'" viewBox="0 0 90 90"><polyline points="'+pts+'" fill="none" stroke="currentColor" stroke-width=".75" stroke-dasharray=".9 1.65" stroke-linecap="round"/></svg>'
 }
 function bar(w,cl=''){
 if(!iswall(w))return;
 let i=index(w.slice(1));bars+='<i data-wall="'+w+'" class="bar '+w[0]+' '+cl+'" style="--c:'+fileOf(i)+';--r:'+row(i)+'">'+(data.theme===6?hedge(w):'')+'</i>'
 }
 const prev=historyTurns.at(-1);
 s.walls.forEach(w=>bar(w,duel&&prev?.b===w?'recent':''));
 if(mode==='review'&&!showReply&&!viewBetter)bar(historyTurns[review].a,'played');
 if(predicting())bar(prediction.mark,'played');
 if(!predicting()&&ori!=='p'&&!done&&!wait&&mode!=='review'){
 for(let i of anchors){
 let w=ori+nameOf(i);if(!fits(s,w))continue;
 dots+=`<button aria-label="${desc(w)}" data-a="anchor${w}" class="anchor" style="--c:${fileOf(i)};--r:${row(i)}"></button>`
 }}
 bar(hint?.a,'suggest');
 if(mode==='review'&&!showReply){
  const turn=historyTurns[review];
  trace+=replayArrow(s.p[0],viewBetter?hint.a:turn.a,viewBetter?'#65ffc5':'#ffd479')
 }
 return `<section class="arena"><div class="board"><div class="grid ${ori!=='p'&&!done&&!wait?'wallMode':''}">${cells}${bars}${dots}${coords}${trace}</div></div></section>`
}
function selector(){
 if(done||mode==='review'||(!wallOnly()&&(!s.n[0]||(training()&&kind()!=='race'))))return '';
 const reserve=mode==='duel'||blocked()?'<span class="reserve" aria-label="'+s.n[0]+(s.n[0]===1?' mur restant':' murs restants')+'">'+s.n[0]+'</span>':'';
 return '<div class="selector">'+['h','v'].map((a,i)=>button(a,(i?'Vertical':'Horizontal'),'',(ori===a?'chosen ':'')+'orientation '+a)).join(reserve)+'</div>'
}
function coach(msg,title='Conseil de Milo'){
 return `<div class="coach ${bad?'bad':''}">${milo()}<div><strong>${title}</strong><p aria-live="polite">${msg}</p></div></div>`
}
let guideOpen=true,assisted=false;
function gameMenu(){
 if(blocked())return siegeMenu();
 const active=mode==='duel'&&!done;
 const options=[['home',active?'Accueil · garder la partie':'Accueil','home']];
 if(active)options.push(['resign','Abandonner','flag']);
 else options.push(['nav0','Cours','book'],['nav1','Exercices','puzzle'],['nav2','Jouer contre un bot','game'],['nav3','Bilan et historique','chart']);
 if(!done)options.push(['detail',predicting()?'Méthode de calcul':training()?'Conseil de Milo':'Consignes du duel','target']);
 options.push(['themes','Thèmes','layers'],['guest',guest?'Quitter le mode invité':'Mode invité','guest']);
 if(mode==='lesson')options.push(['demo','Démonstration','eye']);
 options.push(['help','Règles du jeu','help'],['settings','Réglages','gear']);
 dialog('Blockus', '<div class="gameMenu">'+options.map(([a,l,i])=>button(a,l,i,'item')).join('')+'</div>')
}
function objective(){
 const start=position(id,v);
 if(kind()==='pair')return pairGoal(s);
 if(kind()==='force')return s.left===1?'Termine en un coup.':(s.n[0]?'Pose ton mur, puis gagne':'Gagne')+' en '+s.left+' coup'+(s.left>1?'s':'')+' maximum, même contre la meilleure défense.';
 if(v&&seriesInfo(id,v).step===2){
  if(kind()==='route')return 'Trouve le chemin le plus court. Le rouge reste fixe.';
  if(kind()==='net')return 'Maximise le détour du rouge moins ton propre détour.'
 }
 let goal=courses[id][2];
 if(goal.includes('{gain}'))goal=goal.replace('{gain}',effects(start,play(start,solutions(start,id)[0],0)).net);
 return goal.replace('{steps} coups',path(start,0,true).length===1?'1 coup':path(start,0,true).length+' coups')
}
function detail(){
 if(predicting())return mathHelp();
 const dueling=mode==='duel';
 const text=dueling?'Ton pion est entouré. Rejoins la ligne verte en premier.':objective();
 const showCounts=dueling||(!predicting()&&(mode!=='exercise'||seriesInfo(id,v).step!==2||done));
 const stock=k=>dueling?' · '+s.n[k]+' mur'+(s.n[k]===1?'':'s'):'';
 const steps=k=>training()&&kind()==='route'&&!k?path(s,0,true).length:distance(s,k);
 const counts=showCounts?'<div class="distances"><span>Ton pion <b>'+steps(0)+' pas'+stock(0)+'</b></span><span>'+(dueling?bots[data.level]:'Pion rouge')+' <b>'+steps(1)+' pas'+stock(1)+'</b></span></div>':'';
 const tip=feedback||(!dueling&&kind()==='pair'?'Gain net = variation de la distance rouge moins variation de ta distance. Le rouge joue une fois entre tes deux poses et cherche à minimiser ton gain.':null)||(!dueling&&!v?miloQuestion():'');
 dialog(dueling?'Duel contre '+bots[data.level]:courses[id][0],'<p>'+text+'</p>'+counts+(selector()&&!hint?.soft?'<p class="note">Glisse le mur depuis son bouton, ajuste ta visée et relâche pour le poser. Sur écran tactile, le viseur est au-dessus de ton doigt. Sors le viseur de la grille pour annuler.</p>':'')+(tip?coach(tip,bad?'Essaie encore':hint?.soft?'Indice de Milo':hint?(dueling?'Suggestion de Milo':'Solution'):'Conseil de Milo'):'')+(hint?.soft?'<p class="note">'+method()+'</p>'+button('reveal',dueling?'Montrer la suggestion':'Montrer la solution','eye','secondary'):'')+button('close','Reprendre','play','primary')+(mode==='lesson'&&!hint?.soft?button('demo','Démonstration','eye','textBtn'):'')+button('help','Règles du jeu','help','textBtn'))
}
function positionMilo(){
 const peek=$('.peek'),tools=$('.playtools');
 if(!peek?.isConnected||!tools?.isConnected)return;
 const row=tools.getBoundingClientRect();
 peek.style.top=Math.round(row.top+row.height/2)+'px';
 // Reserve a touch target only when the edge overlaps the controls.
 tools.style.paddingRight=Math.max(0,Math.ceil(row.right+peek.offsetWidth+6-innerWidth))+'px'
}
function miloTip(){
 if(done||wait||(!training()&&!data.assist))return;
 if(!hint?.soft)softClue();
 dialog('L’astuce de Milo',coach(feedback,'À toi de trouver')+
 '<p>'+method()+'</p>'+button('close','À moi de jouer','play','primary')+
 button('reveal',training()?'Montrer la solution':'Montrer la suggestion','eye','textBtn'))
}
function compactInfo(){
 if(blocked())return siegePanel();
 const dueling=mode==='duel';
 let title=dueling?'Duel contre '+bots[data.level]:v?seriesInfo(id,v).title:courses[id][0];
 let sub=dueling?'Tour '+(historyTurns.length+(wait||done?0:1))+' · '+matchRating+' Elo':(v?'Ex. '+seriesInfo(id,v).number+' · '+ranks[seriesInfo(id,v).step]+' · '+(seriesInfo(id,v).step+1)+'/5':'Leçon '+pad(id+1)+' / '+courses.length);
 const bar='<div class="toolbar">'+(dueling&&done?button('home','','home','tool','Accueil'):button('menu','','list','tool','Menu'))+button(dueling?'detail':'list','<span>'+sub+'</span><strong>'+title+'</strong>','','titleButton')+button('settings','','gear','tool','Réglages')+'</div>';
 if(predicting())return bar+predictionPanel();
 if(done){
  const won=dueling&&win(s.p[0],0);
  const label=dueling?(record?.resigned?'Abandon':won?'Victoire':'Défaite')+' · '+eloLabel(record):(v?'Exercice réussi':'Leçon réussie');
  if(dueling)return bar+'<div class="dock result"><div class="outcome">'+icon(won?'trophy':'flag')+label+'</div><div class="finishbuttons duelEnd">'+button('home','Menu','home','tool')+button('review','Analyser','chart','tool')+button('again','Rejouer','reset','primary')+'</div></div>';
  const extra=bonus;
  const next=v&&!nextExercise()?'Mon bilan':!v&&id===courses.length-1?'Exercices':v?(seriesInfo(id,v).step===4?'Série suivante':'Exercice suivant'):'Leçon suivante';
  return bar+'<div class="dock result"><div class="outcome">'+icon('check')+label+(extra?' · +'+extra+' XP':'')+'</div><div class="finishbuttons">'+button('restart','','reset','tool','Rejouer')+button('summary',['pair','force'].includes(kind())?'Calcul':'Détails','book','tool')+button('next',next,'','primary')+'</div></div>'
 }
 let message='',action='detail',tone='';
 if(bad){message=feedback;tone='error'}
 else if(hint){message=feedback;tone='clue'}
 else if(guideOpen)message=dueling?'Vise le haut. Touche une case ou glisse un mur.':objective();
 if(!dueling&&v&&seriesInfo(id,v).step===0&&guideOpen&&!hint&&!bad&&!historyTurns.length)message=courses[id][0]+' · '+message;
 const caption=message?'<div class="caption '+tone+'">'+button(action,'<span>'+message+'</span>',bad?'help':hint?'bulb':'target','brief')+button('dismiss','','x','tool','Masquer les consignes')+'</div>':'';
 const coachOn=training()||data.assist;
 const extra=!coachOn?button('help','Règles','help'):hint&&!hint.soft?button('hide','Masquer','eye','lit'):'';
 const tools='<div class="playtools">'+button('instructions','Consignes','book',guideOpen?'lit':'')+extra+(dueling?button('undo','Annuler','undo'):button('restart','Rejouer','reset'))+'</div>';
 const peek=coachOn&&!wait?button('peek',milo(data.theme===5?'#ffde8a':'#59ffda'),'','peek'+(data.motion?' alive':''),'Astuce de Milo'):'';
 return bar+'<div class="dock'+(wait?' waiting':'')+'">'+caption+selector()+tools+'</div>'+peek

}
function recap(){
 if(training()&&kind()==='pair')return pairRecap();
 const dueling=mode==='duel';
 dialog(dueling?'Fin du duel':'À retenir',dueling?'<p>'+historyTurns.length+' tours contre '+bots[data.level]+'. Revois tes décisions coup par coup.</p>':'<p>'+feedback+'</p>'+coach(courses[id][4],'Conseil de Milo')+button(v?'course':'variant',v?'Revoir le cours':'Travailler ce motif',v?'book':'puzzle','textBtn')+(kind()==='force'&&historyTurns.length>1?button('branch0','Comparer les défenses','layers','secondary'):'')+button('close','Compris','check','primary'))
}
function render(before){
 abortDrag();
 head();main.className='focus';
 main.innerHTML=boardHTML()+'<section class="panel">'+compactInfo()+'</section>';
 drawModels(main);positionMilo();refreshScene();animateTurn(before,s,done)
}
function compare(s,t){
 const e=effects(s,t);
 return 'Toi '+distance(s,0)+' → '+distance(t,0)+' pas · Rouge '+distance(s,1)+' → '+distance(t,1)+' pas.'
}
let readText='';
function readView(title,sub,brief,text,buttons){
 readText=text;head();main.className='focus';
 main.innerHTML=boardHTML()+'<section class="panel"><div class="toolbar">'+button('menu','','list','tool','Menu')+button('explain','<span>'+sub+'</span><strong>'+title+'</strong>','','titleButton')+button('settings','','gear','tool','Réglages')+'</div><div class="dock reading"><div class="caption">'+button('explain','<span>'+brief+'</span>','bulb','brief')+'</div><div class="finishbuttons">'+buttons+'</div></div></section>';
 drawModels(main);refreshScene()
}
function wrong(message){
 feedback=message;bad=true;hint=null;assisted=true;
 if(data.log[key(id,v)])data.log[key(id,v)].mastered=false;
 data.miss[key(id,v)]=(data.miss[key(id,v)]||0)+1;checkpoint();chime(0);render()
}
function nextStep(){
 const route=path(s,0,true),len=route.length;
 if(len===1)return 'Encore un pas. Toute la ligne verte compte comme arrivée.';
 const opening='Encore '+len+' pas. ';
 if(v)return opening+'Cherche la route qui évite les pas de côté inutiles.';
 if(route.every(i=>fileOf(i)===fileOf(s.p[0])))return opening+'La colonne est libre jusqu’en haut. Tu n’as plus besoin de te décaler.';
 if(s.g[s.p[0]][0]===-1)return opening+'Tu es face au mur. Compare les distances jusqu’aux deux extrémités avant de choisir un côté.';
 return opening+'Repère la prochaine ouverture et compte les pas de côté nécessaires pour la rejoindre.';
}
function submit(a){
 if(wait||done||predicting())return;
 if(iswall(a)&&!place(s,a,0))return toast('Chaque pion doit garder un passage.');
 if(!iswall(a)&&!moves(s.g,s.p[0],s.p[1]).includes(a))return;
 const solo=hint?.a==null&&!hint?.path&&(training()||blocked()||!data.match?.shown);
 guideOpen=false;
 const t=play(s,a,0);
 if(training()){
 const type=kind(),sol=solutions(s,id),e=effects(s,t);
 if(!sol.includes(a)){
 let msg;
 if(type==='pair')return wrong(pairFeedback(s,t));
 if(type==='route'){
 const n=path(t,0,true)?.length;
 msg=n==null?'Cette case te coupe la route.':'Par '+nameOf(a)+', il faudrait '+(1+n)+' coups au lieu de '+path(s,0,true).length+'. Cherche un passage plus direct.'
 }else if(type==='jump')msg='Ce pas ne franchit pas le pion. La case de réception est-elle libre ?';
 else if(type==='flank')msg=row(a)<row(s.p[0])?'De ce côté, tu as encore '+distance(t,0)+' pas à faire. Compare avec l’autre diagonale.':'Que permet la règle du saut quand un mur bloque la réception ?';
 else if(type==='force'){
  const counter=strongestReply(t,s.left-1);
  msg=win(counter,1)?'Le rouge peut finir tout de suite. Cherche ce qui rend ce dernier pas possible.':'Le rouge peut répondre en '+nameOf(counter)+'. Tu ne peux alors plus garantir la victoire dans le délai. '+courses[id][3]
 }
 else if(type==='race')msg=!s.n[0]?'Il te reste '+distance(t,0)+' pas après ce coup. Compare avec ta distance actuelle.':distance(s,0)>distance(s,1)?'Le rouge est devant. '+(iswall(a)?'Ce mur lui ajoute '+e.opp+' pas et t’en ajoute '+e.me+'. Il faut un meilleur écart.':'Si chacun avance à chaque tour, qui atteindra le but en premier ?'):'Chaque détour ou mur coûte un tour. Qui a le temps de le perdre ?';
 else if(type==='block'&&distance(t,1)===1)msg='Le rouge peut encore gagner au prochain tour. Coupe son dernier pas.';
 else msg='Ce mur ajoute '+e.opp+' pas au rouge et '+e.me+' à ton trajet. '+(type==='net'?'Gain net de '+e.net+'. Quel autre obstacle pourrait amplifier le détour ?':([7,25].includes(id)&&a[0]!=='v'||id===24&&a[0]!=='h')?'Vérifie l’orientation demandée.':e.me?'Ton propre trajet doit rester intact.':'Combien de sorties lui reste-t-il ?');
 return wrong(msg)
 }
 const prev=s;historyTurns.push({s,a});s=t;resetInput();
 if(type==='pair'&&s.n[0]===1){
  const b=s.pair.lines[0].b;historyTurns.at(-1).b=b;s=step(s,b,1);
  guideOpen=true;checkpoint();moveSound(a,prev,0);render(prev);return
 }
 if(['race','force'].includes(type)&&!win(s.p[0],0)){
 const b=defensiveReply(s);historyTurns.at(-1).b=b;s=withReply(s,b);
 }
 done=!['route','race','force'].includes(type)||win(s.p[0],0);
 if(done){
 const k=key(id,v);bonus=data.done[k]?0:20;data.log[k]={mastered:!assisted||!!data.log[k]?.mastered,first:data.log[k]?.first||Date.now(),count:(data.log[k]?.count||Number(!!data.done[k]))+1};
 data.done[k]=true;
 feedback=type==='route'?'Tu as atteint la ligne en '+historyTurns.length+(historyTurns.length===1?' coup':' coups')+', sans détour inutile.':['race','force'].includes(type)?'Tu as franchi la ligne en premier en '+historyTurns.length+' tours.':iswall(a)?'Le rouge fait '+e.opp+' pas de plus. '+(e.me?'Ton détour coûte '+e.me+' pas. ':'Ton trajet reste intact. ')+compare(prev,t):'De '+nameOf(prev.p[0])+' à '+nameOf(a)+' en un seul coup. '+(type==='jump'?'Tu as gagné un temps grâce au saut.':'Tu as choisi une sortie latérale qui réduit le trajet.');
 if(iswall(a))hint={path:path(s,1),k:1};
 }else if(type==='force'){feedback='Le rouge répond en '+nameOf(s.p[1])+'. '+objective();guideOpen=true}
 else if(type==='route')feedback=nextStep();
 else feedback=(iswall(a)?'Le mur lui ajoute '+e.opp+' pas. ':'')+'Le rouge avance en '+nameOf(s.p[1])+'. Il te reste '+distance(s,0)+' pas, contre '+distance(s,1)+' pour lui.';
 checkpoint();
 const star=done&&!assisted&&solo&&['pair','force'].includes(type)&&v&&seriesInfo(id,v).step>=3;
 if(star)showMoment(type==='pair'?'Double barrage réussi':'Victoire forcée');
 moveSound(a,prev,0,star?'star':done?'win':'');render(prev);return
 }
 const reason=solo?highlight(s,t,a):'';
 const h={s,a};historyTurns.push(h);s=t;resetInput();
 clearMoment();
 if(reason)showMoment(reason);
 moveSound(a,h.s,0,reason?'star':win(s.p[0],0)?'win':'');
 if(win(s.p[0],0))return finish(true,h.s);
 queueReply(h,true,!!reason)
}
function queueReply(h,animate=false,star=false){
 const t=s;
 const persist=blocked()?saveSiege:saveMatch;
 wait=true;persist();render(animate?h.s:undefined);
 botTimer=setTimeout(()=>{
 const b=blocked()?siegeDefense(s,historyTurns):rivalMove(s,data.level,matchRating);h.b=b;s=play(s,b,1);wait=false;
 if(win(s.p[1],1))return finish(false,t);
 persist();moveSound(b,t,1);render(t)
 },star?1120:iswall(h.a)?680:490)
}
function settle(won,resigned,level,rival,turns){
 const elo=eloResult(data.elo,rival,won);
 data.elo=elo.after;
 record={won,resigned,elo,level,turns,at:Date.now(),date:new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'short'})};
 data.records.unshift(record)
}
function finish(won,before,resigned=false){
 if(resigned)clearMoment();
 finished=true;wait=false;done=true;
 if(blocked())archiveSiege(won?'win':'loss');
 else{
  settle(won,resigned,data.level,matchRating,historyTurns.map(h=>[h.a,h.b]));
  saveMatch()
 }
 if(!won)chime(0);render(before)
}
function reveal(){
 if(!hint?.soft)return;modal.close();
 const a=training()?solutions(s,id)[0]:choose(s,0,1);
 if(a==null)return;

 if(mode==='duel'&&data.match){data.match.shown=true;save()}
 guideOpen=false;bad=false;hint={a};ori=iswall(a)?a[0]:'p';
 feedback=(iswall(a)?desc(a)+'. Glisse le mur sur le repère et relâche. ':'Avance en '+nameOf(a)+'. ')+(training()?kind()==='race'&&!iswall(a)?'Recalcule la distance après la réponse du rouge.':courses[id][3]:compare(s,play(s,a,0)));
 if(training()&&kind()==='route')hint.path=[a,...path(step(s,a,0),0,true)];
 if(iswall(a))hint.path=path(play(s,a,0),1),hint.k=1;
 render()
}
const exerciseCount=()=>range(sets).reduce((sum,i)=>sum+total(i+1),0);
const firstOpen=i=>seriesOrder[i].find(j=>!data.done[key(i,j)])||seriesOrder[i][0];
function nextExercise(start=0){
 const count=courses.length*sets;
 for(let stepNo=0;stepNo<count;stepNo++){
  const n=(start+stepNo)%count,i=Math.floor(n/sets),j=seriesOrder[i][n%sets];
  if(!data.done[key(i,j)])return [i,j]
 }
 return null
}
function catalog(ex,group){
 const next=ex&&nextExercise();
 group??=Math.floor((ex?(next?.[0]??0):id)/4);
 const progress=next?seriesInfo(...next).number:0;
 const resume=ex?button('continue',next?(exerciseCount()?'Continuer':'Commencer')+' · Exercice '+progress:'Revoir le premier exercice','play','primary')+
 '<p class="note">44 thèmes · 3 séries de 5 par thème. Les deux derniers défis de chaque série commencent par un calcul.</p>':'';
 const title=ex?'Exercices · '+exerciseCount()+'/'+courses.length*sets:'Cours · '+total(0)+'/'+courses.length;
 const items=courses.slice(group*4,group*4+4).map(([name],x)=>{
 const i=group*4+x,solved=range(sets).filter(j=>data.done[key(i,j+1)]).length;
 return button(ex?'variants'+i:'study'+i+'-0','<span>'+pad(i+1)+'</span>'+name+(ex?'<small>'+solved+'/'+sets+' ›</small>':data.done[key(i,0)]?icon('check'):''),'',id===i?'item current':'item')
 }).join('');
 const pages=sections.map((name,j)=>button((ex?'tasks':'units')+j,j+1,'',j===group?'current':'',name)).join('');
 dialog(title,resume+'<div class="chapters">'+pages+'</div><h3>'+sections[group]+'</h3>'+items+button(ex?'random':'nav1',ex?'Exercice au hasard':'Tous les exercices','puzzle','textBtn'))
}
function toggle(k,l,on){return button(k,l+'<i class="switch '+(on?'on':'')+'"></i>','','toggle')}
function stats(){
 const score=data.records.filter(r=>r.won).length;
 const trouble=courses.flatMap((c,i)=>range(sets+1).map(j=>[i,j,data.miss[key(i,j)]||0]))
 .filter(([i,j,n])=>n&&!data.log[key(i,j)]?.mastered)
 .sort((a,b)=>b[2]-a[2]);
 dialog('Bilan · '+xp()+' XP','<div class="numbers">'+[total(0)+'/'+courses.length,exerciseCount()+'/'+courses.length*sets,score+'/'+data.records.length].map((n,i)=>'<div><strong>'+n+'</strong>'+['Leçons','Exercices','Victoires'][i]+'</div>').join('')+'</div>'+
 button('ladder','Classement · '+data.elo+' Elo','star','secondary')+
 button('archive0','Historique des duels','chart','secondary')+
 '<h3>À retravailler</h3>'+(trouble.length?trouble.slice(0,3).map(([i,j,n])=>button('study'+i+'-'+j,courses[i][0]+'<small>'+(j?'Ex. '+seriesInfo(i,j).number:'Cours')+' · '+n+' erreur'+(n>1?'s':'')+'</small>','puzzle','item')).join(''):'<p>Les positions où tu fais une erreur restent ici jusqu’à une réussite sans aide.</p>')+
 button('journal','Exporter mon historique (.md)','book','textBtn')+
 '<p class="note">'+(guest?'Profil invité temporaire. Tes résultats personnels restent séparés.':persistent?'Sauvegarde automatique sur ce navigateur. La partie reprend au dernier coup.':'Stockage indisponible. Progression limitée à cette session.')+'</p>')
}
function archive(j){
 const items=data.records.slice(j,j+4).map((r,i)=>button('replay'+(i+j),'<b class="'+(r.won?'victory':'defeat')+'">'+(r.resigned?'Abandon':r.won?'Victoire':'Défaite')+'</b> '+bots[r.level]+(r.elo?' ('+signed(r.elo.delta)+')':'')+' <small>'+r.date+' · '+r.turns.length+' tours</small>','chart','item')).join('');
 dialog('Mes duels',items?'<p>Touche une partie pour revoir tes coups.</p>'+items+'<div class="actions">'+(j?button('archive'+(j-4),'Plus récents','','secondary'):'')+(j+4<data.records.length?button('archive'+(j+4),'Plus anciens','','secondary'):'')+'</div>':'<p>Termine un duel pour analyser tes coups.</p>'+button('nav2','Jouer un duel','game','primary'))
}
function settings(){
 dialog('Réglages',button('themes','Thèmes <small>'+themes[data.theme][1]+'</small>','eye','item')+toggle('sound','Effets sonores',data.sound)+(data.sound?'<label class="volume">Volume <input type="range" min="0" max="100" value="'+data.volume+'"></label>':'')+button('testSound',data.sound&&data.volume?'Tester le son':'Activer et tester le son','sound','secondary')+'<span class="audioNote" data-sound-status role="status">Si le jeu reste muet, essaie la sortie multimédia.</span>'+toggle('useMedia','Sortie multimédia',!!data.useMedia)+toggle('coords','Coordonnées du plateau',data.coords)+toggle('motion','Animations et décors',data.motion!==false)+toggle('assist','Indices en duel',data.assist)+offlineItem())
}
function palette(){
 dialog('Thèmes',themes.map(([tag,title,caption],i)=>button('look'+i,modelHTML(i,0,true)+'<div>'+title+'<small>'+caption+'</small></div>'+(i===data.theme?icon('check'):''),'','item theme '+tag+(i===data.theme?' current':''))).join('')+button('close','Valider','check','primary'))
}
function redraw(){if(mode==='home')home(false);else if(mode==='review')analyse(review);else if(mode==='demo')demo(exampleChoice);else render()}
modal.addEventListener('input',e=>{if(e.target.type==='range'){data.volume=+e.target.value;save();if(!data.volume)hush();else unlock()}});
modal.addEventListener('change',e=>{if(e.target.type==='range')chime(1,'test')});
function act(a){
 if(drag)return;
 if(wait&&!['sound','help','close'].includes(a))return toast('Le bot joue son coup…');
 if(a.startsWith('siege'))return siegeAction(a);
 if(blocked()&&['peek','hint','undo','reveal'].includes(a))return;
 if(a.startsWith('guess'))return answerForecast(+a.slice(5));
 if(a==='skipMath')return answerForecast(null);
 if(a==='mathHelp')return mathHelp();
 if(a.startsWith('defense'))return tryDefense(+a.slice(7));
 if(a.startsWith('branch'))return branches(+a.slice(6));
 if(a.startsWith('study'))return lesson(...a.slice(5).split('-').map(Number));
 if(a.startsWith('division'))return setup(divisions[+a.slice(8)][0]);
 if(a.startsWith('turn')){viewBetter=false;showReply=false;return analyse(+a.slice(4))}
 if(a.startsWith('level'))return setup(+a.slice(5));
 if(a.startsWith('rule'))return rules(+a.slice(4));
 if(a.startsWith('units'))return catalog(false,+a.slice(5));
 if(a.startsWith('tasks'))return catalog(true,+a.slice(5));
 if(a.startsWith('pack'))return variants(...a.slice(4).split('-').map(Number));
 if(a.startsWith('variants'))return variants(+a.slice(8));
 if(a.startsWith('archive'))return archive(+a.slice(7));
 if(a.startsWith('look')){data.theme=+a.slice(4);save();themeOn();redraw();palette();chime(1,'test');return}
 if(a.startsWith('replay')){record=data.records[+a.slice(6)];historyTurns=restore(record.turns);data.level=record.level;return openReview()}
 if(a.startsWith('move'))return submit(+a.slice(4));
 if(a.startsWith('anchor')){
 const w=a.slice(6);
 if(!place(s,w,0))return toast('Ce mur fermerait le dernier chemin.');
 return submit(w)
 }
 if(['nav0','nav1','nav2','nav3','menu','new','again','resume','home'].includes(a))chime(1,'tap');
 switch(a){
 case 'guest':return guestDialog();
 case 'switchGuest':return switchGuest();
 case 'home':case 'quit':return home();
 case 'practiceResume':data.lastPlay='practice';save();return restoreSession();
 case 'resign':return resignWarning();
 case 'confirmResign':return resign();
 case 'testSound':return testSound();
 case 'muteHome':data.sound=!(data.sound&&data.volume);if(data.sound){data.volume=data.volume||70;chime(1,'test')}else hush();save();return home(false);
 case 'close':return modal.close();
 case 'menu':return gameMenu();
 case 'instructions':if(bad||hint){bad=false;hint=null;feedback='';guideOpen=true}else guideOpen=!guideOpen;return render();
 case 'detail':return detail();
 case 'summary':return recap();
 case 'dismiss':guideOpen=false;if(hint)hint=null;bad=false;feedback='';return render();
 case 'settings':return settings();
 case 'offline':return offlineDetails();
 case 'offlineCheck':return prepareOffline(true);
 case 'themes':return palette();
 case 'explain':return dialog('Explication de Milo',coach(readText)+button('close','Retour','check','primary'));
 case 'assistGame':data.assist=!data.assist;save();if(mode==='duel'){resetInput();render()}return setup(pickLevel);
 case 'sound':case 'useMedia':case 'motion':case 'coords':case 'assist':
 data[a]=!data[a];
 if(a==='sound'||a==='useMedia'){
  hush();mediaOnly=false;
  if(data.sound){data.volume=data.volume||70;chime(1,'test')}
 }
 save();
 if(a==='assist'&&mode==='duel')resetInput();
 redraw();return settings();
 case 'help':return rules();
 case 'ladder':return ladder();
 case 'continue':{
  const next=nextExercise()||[0,seriesOrder[0][0]];
  if(data.practice?.id===next[0]&&data.practice.v===next[1]){
   data.lastPlay='practice';save();return restoreSession()
  }
  return lesson(...next)
 }
 case 'random':{
 const variants=courses.flatMap((_,i)=>range(sets).map(j=>[i,j+1])).filter(([i,z])=>i!==id||z!==v);
 const fresh=variants.filter(([i,z])=>!data.done[key(i,z)]);
 const options=fresh.length?fresh:variants;
 return lesson(...options[Math.floor(Math.random()*options.length)])}
 case 'demo':return demo();
 case 'compare':return demo(1);
 case 'list':return v?variants(id,seriesInfo(id,v).pack):catalog(false);
 case 'nav0':return catalog(false);
 case 'nav1':return catalog(true);
 case 'nav2':return setup();
 case 'nav3':return stats();

 case 'journal':return exportJournal();
 case 'restart':return lesson(id,v,false);
 case 'course':return lesson(id);
 case 'variant':return lesson(id,firstOpen(id));
 case 'next':{
  if(!v)return id===courses.length-1?catalog(true):lesson(id+1);
  const next=nextExercise(seriesInfo(id,v).number);return next?lesson(...next):stats()
 }
 case 'h':case 'v':{const cancel=ori===a&&!wallOnly();guideOpen=false;resetInput();ori=cancel?'p':a;return render()}
 case 'peek':return miloTip();
 case 'hint':return softClue();
 case 'reveal':return reveal();
 case 'hide':resetInput();return render();

 case 'undo':{clearMoment();if(!historyTurns.length)return toast('Aucun tour à annuler.');const old=s;s=historyTurns.pop().s;resetInput();saveMatch();return render(old)}
 case 'new':case 'replace':{
 if(a==='new'&&data.match?.turns.length){
 const cost=eloResult(data.elo,data.match.rating??rating(data.match.level),false).delta;
 return dialog('Changer d’adversaire ?', '<p>Ton duel contre '+bots[data.match.level]+' comptera comme un abandon ('+signed(cost)+' Elo).</p>'+button('replace','Abandonner et jouer','game','primary forfeit')+button('resume','Reprendre le duel','','textBtn'))
 }
 if(a==='replace'&&data.match?.turns.length){
  const m=data.match;
  settle(false,true,m.level,m.rating??rating(m.level),m.turns)
 }
 data.level=pickLevel;return startGame()
 }
 case 'again':return startGame();
 case 'resume':return startGame(true);
 case 'review':return openReview();
 case 'overview':return reviewOverview();
 case 'better':showReply=false;viewBetter=!viewBetter;return analyse(review);
 case 'reply':viewBetter=false;showReply=!showReply;return analyse(review);
 case 'prev':viewBetter=false;showReply=false;return review?analyse(review-1):reviewOverview();
 case 'following':viewBetter=false;showReply=false;return review===historyTurns.length-1?reviewOverview():analyse(review+1)
 }
}
document.addEventListener('click',e=>{const el=e.target.closest('button[data-a]');if(el)act(el.dataset.a);else if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open&&(hint||guideOpen||bad)&&!done&&document.body.classList.contains('playing')){guideOpen=false;resetInput();render()}});
themeOn();restoreSession()

let exampleChoice=0;
function demo(second=0){
 modal.close();exampleChoice=second;mode='demo';page=0;v=0;done=true;historyTurns=[];resetInput();
 s=position(id,0);
 const [alt,title,why,solution]=demoLine(id),a=second?solutions(s,id)[0]:alt.length===2?index(alt):alt;
 const after=play(s,a,0);
 hint=['force','pair'].includes(kind())?{a}:iswall(a)?{a,k:1,path:path(after,1)}:{a,path:[a,...path(after,0,true)]};
 const note=(iswall(a)?desc(a):'Déplacement en '+desc(a))+'. '+(second?solution:why);
 readView(title,'Démonstration · '+(second?'2':'1')+' / 2',note,note+' Le pointillé montre le trajet après ce coup.',
 second?button('demo','Revoir','reset','tool')+button('course','À moi de jouer','play','primary'):button('course','Retour','','tool')+button('compare','Comparer','eye','primary'))
}
