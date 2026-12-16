'use strict';
const $=q=>document.querySelector(q),main=$('main'),modal=$('dialog');
const initial={motion:true,log:{},hints:{},done:{},miss:{},records:[],sound:true,coords:true,current:0,level:1,assist:true,match:null};
let data;
try{data={...initial,...JSON.parse(localStorage.getItem('sillage2'))}}catch{data={...initial}}
let persistent=true;
function save(){try{localStorage.setItem('sillage2',JSON.stringify(data))}catch{persistent=false}}
const xp=()=>Object.keys(data.done).length*20+data.records.reduce((n,r)=>n+(r.won?30:5),0);
const pad=n=>String(n).padStart(2,'0');
const key=(i,v)=>i+'-'+v;
const total=v=>courses.filter((_,i)=>data.done[key(i,v)]).length;
const bots=['Pixel','Nova','Orion'],levels=['Débutant','Intermédiaire','Avancé'];
let ctx;
function chime(good=1){
 if(!data.sound)return;
 try{
 ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume();
 (good===2?[523,659,784]:good===0?[208]:[415]).forEach((freq,i)=>{
 const osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime+i*.095;
 osc.type='sine';osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.07,now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+.22);
 osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+.24)
 })
 }catch{}
}
const button=(a,label,ic='',cls='',title='')=>`<button data-a="${a}" class="${cls}" ${title?'aria-label="'+title+'" title="'+title+'"':''}>${ic?icon(ic):''}${label}</button>`;
let timer;
function toast(msg){clearTimeout(timer);$('#toast').textContent=msg;$('#toast').className='show';timer=setTimeout(()=>$('#toast').className='',2600)}
function head(){
 document.body.classList.toggle('playing',training()||mode==='duel');
 $('nav').innerHTML=[['book','Cours'],['puzzle','Exercices'],['game','Jouer'],['chart','Bilan']].map(([ic,l],i)=>button('nav'+i,l,ic,page===i?'sel':'')).join('');
 $('.utils').innerHTML=button('nav3',xp()+' XP','zap','xp')+'<span class="divider"></span>'+button('sound','',data.sound?'sound':'mute','icon',data.sound?'Couper le son':'Activer le son')+button('settings','','gear','icon','Réglages')
}
function dialog(title,content){
 modal.setAttribute('aria-label',title);modal.innerHTML='<div class="dialogHead"><h2>'+title+'</h2>'+button('close','','x','icon','Fermer')+'</div><div class="dialogBody">'+content+'</div>';if(!modal.open)modal.showModal();modal.scrollTop=0
}
function rules(){
 dialog('Règles du jeu',`<div class="rules"><h3>Le premier qui traverse gagne</h3><p>Tu joues le pion vert. Atteins n’importe quelle case de la ligne verte en haut. Le rouge vise la ligne du bas.</p><h3>Un coup par tour</h3><p>Avance d’une case à l’horizontale ou à la verticale, ou pose un mur. En duel, chacun commence avec dix murs.</p><h3>Quand les pions se touchent</h3><p>Si le pion voisin est accessible, tu peux sauter par-dessus. Si un mur ou le bord bloque la réception, tu peux passer en diagonale sur un côté libre de ce pion.</p><h3>Poser un mur</h3><p>Glisse le mur horizontal ou vertical sur le plateau. Relâche pour le poser dès que le viseur est vert. En rouge ou hors de la grille, le geste est annulé. Tu peux aussi choisir une orientation, puis viser directement sur le plateau. Chaque mur couvre deux cases. Les murs peuvent se toucher, jamais se croiser ni se chevaucher. Chacun doit garder un chemin vers son but.</p><h3>Lire les distances</h3><p>En duel, le nombre de pas indique le plus court chemin sans tenir compte de l’autre pion. Un saut peut donc changer le résultat. Dans les cours de trajet, le rouge reste immobile et les sauts comptent.</p></div>`+button('close','Compris','check','primary'))
}
let page=0,mode='lesson',id=0,v=0,s,historyTurns=[],ori='p',hint=null,feedback='',bad=false,done=false,bonus=0,botTimer,wait=false,finished=false,review=-1,viewBetter=false,record=null;
const kind=()=>courses[id][1],training=()=>mode==='lesson'||mode==='exercise';
const wallOnly=()=>training()&&['wall','net','block'].includes(kind());
function resetInput(){
 hint=null;feedback='';bad=false;ori=wallOnly()?(id===7?'v':'h'):'p'
}
function stop(){abortDrag();window.scrollTo(0,0);clearTimeout(botTimer);wait=false;$('#toast').className='';modal.close()}
function lesson(i,variant=0,show=true){
 guideOpen=show;
 stop();id=i;v=variant;page=v?1:0;mode=v?'exercise':'lesson';
 if(!v){data.current=i;save()}
 historyTurns=[];s=position(i,v);done=false;bonus=0;resetInput();render()
}
function restore(ts){
 let t=state();return ts.map(([a,b])=>{let old=t;t=play(t,a,0);if(b!=null)t=play(t,b,1);return {s:old,a,b}})
}
function startGame(resume=false){
 guideOpen=!resume;
 stop();page=2;mode='duel';done=false;finished=false;record=null;
 const match=resume&&data.match;
 if(match)data.level=match.level;
 historyTurns=match?restore(match.turns):[];
 const last=historyTurns.at(-1);
 s=last?play(play(last.s,last.a,0),last.b,1):state();
 resetInput();saveMatch();render()
}
function saveMatch(){
 data.match=finished?null:{turns:historyTurns.map(h=>[h.a,h.b]),level:data.level};save()
}
function boardHTML(){
 const lessons=training()||mode==='demo',duel=mode==='duel';
 const turn=(k)=>{
 const name=k?(lessons?'Adversaire':bots[data.level]):'Toi';
 const n=distance(s,k);
 return `<div class="player ${k?'enemy':'you'}"><span class="marker"></span><strong>${name}</strong>${!k&&!done&&mode!=='review'&&!wait?'<span class="turn">À toi</span>':wait&&k?'<span class="turn">Réflexion…</span>':''}<span class="spacer"></span>${!lessons||kind()==='race'?'<span title="Murs restants">'+icon('wall',18)+s.n[k]+'</span>':''}<span title="Distance au but">${icon('route',17)}${lessons&&kind()==='route'&&!k?path(s,0,true).length:n} pas</span></div>`
 };
 const active=ori==='p'&&!wait&&!done&&mode!=='review',legal=active?moves(s.g,s.p[0],s.p[1]):[];
 let cells='',bars='',dots='',coords='',trace='';
 const marks=hint?.path||[];
 for(let i=0;i<81;i++){
 const r=row(i),c=fileOf(i),k=s.p.indexOf(i),spot=legal.includes(i),goal=r===0?'topline':r===8?'bottomline':'';
 const pos='style="--c:'+c+';--r:'+r+'"';
 const light=hint?.a===i,ghost=mode==='review'&&!viewBetter&&historyTurns[review]?.a===i;
 const tag=spot?'button':'div';
 cells+=`<${tag} ${pos} class="cell ${goal} ${spot?'legal':''} ${light?'light':''} ${ghost?'ghost':''} ${marks.includes(i)?'route':''}" ${spot?'aria-label="Aller en '+nameOf(i)+'" data-a="move'+i+'"':''}>${k>=0?pawn(k):spot?'<span class="dot"></span>':goal?'<svg aria-hidden="true" class="chev" viewBox="0 0 20 12"><path d="M3 9 10 3 17 9" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>':''}</${tag}>`;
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
 let i=index(w.slice(1));bars+='<i data-wall="'+w+'" class="bar '+w[0]+' '+cl+'" style="--c:'+fileOf(i)+';--r:'+row(i)+'"></i>'
 }
 const prev=historyTurns.at(-1);
 s.walls.forEach(w=>bar(w,duel&&prev?.b===w?'recent':''));
 if(mode==='review'&&!viewBetter)bar(historyTurns[review].a,'played');
 if(ori!=='p'&&!done&&!wait&&mode!=='review'){
 for(let i of anchors){
 let w=ori+nameOf(i);if(!fits(s,w))continue;
 dots+=`<button aria-label="${desc(w)}" data-a="anchor${w}" class="anchor" style="--c:${fileOf(i)};--r:${row(i)}"></button>`
 }}
 bar(hint?.a,'suggest');
 return `<section class="arena">${turn(1)}<div class="board"><div class="grid ${ori!=='p'&&!done&&!wait?'wallMode':''}">${cells}${bars}${dots}${coords}${trace}</div></div>${turn(0)}</section>`
}
function selector(){
 if(done||mode==='review'||(!wallOnly()&&(!s.n[0]||(training()&&kind()!=='race'))))return '';
 return '<div class="selector">'+(wallOnly()?'':button('p','Pion','move',ori==='p'?'chosen':''))+['h','v'].map((a,i)=>button(a,(i?'Vertical':'Horizontal'),'',(ori===a?'chosen ':'')+'orientation '+a)).join('')+'</div>'
}
function coach(msg,title='Conseil de Milo'){
 return `<div class="coach ${bad?'bad':''}">${milo()}<div><strong>${title}</strong><p aria-live="polite">${msg}</p></div></div>`
}
let guideOpen=true;
function gameMenu(){
 const options=[['nav0','Cours','book'],['nav1','Exercices','puzzle'],['nav2','Jouer contre un bot','game'],['nav3','Bilan et historique','chart']];
 if(!done)options.push(['detail',training()?'Conseil de Milo':'Consignes du duel','target']);
 if(mode==='lesson')options.push(['demo','Démonstration','eye']);
 options.push(['help','Règles du jeu','help'],['settings','Réglages','gear']);
 dialog('Sillage', '<div class="gameMenu">'+options.map(([a,l,i])=>button(a,l,i,'item')).join('')+'</div>')
}
function objective(){
 const start=position(id,v);
 let goal=courses[id][2];
 if(goal.includes('{gain}'))goal=goal.replace('{gain}',effects(start,play(start,solutions(start,id)[0],0)).net);
 return goal.replace('{steps}',path(start,0,true).length)
}
function detail(){
 const dueling=mode==='duel';
 const text=dueling?'Rejoins la ligne verte en premier. À chaque tour, avance ou pose un mur. Les compteurs indiquent les murs restants et la distance au but.':objective();
 const tip=feedback||(!dueling&&!v?courses[id][3]:'');
 dialog(dueling?'Duel contre '+bots[data.level]:courses[id][0],'<p>'+text+'</p>'+(selector()?'<p class="note">Glisse le mur depuis son bouton, ajuste ta visée et relâche pour le poser. Sors de la grille pour annuler.</p>':'')+(tip?coach(tip,bad?'Essaie encore':hint?'Indice de Milo':'Conseil de Milo'):'')+button('close','Reprendre','play','primary')+(mode==='lesson'?button('demo','Démonstration','eye','textBtn'):'')+button('help','Règles du jeu','help','textBtn'))
}
function compactInfo(){
 const dueling=mode==='duel';
 let title=dueling?'Duel contre '+bots[data.level]:courses[id][0];
 let sub=dueling?'Tour '+(historyTurns.length+(wait||done?0:1)):(v?'Exercice '+(v===1?'A':'B')+' · '+pad(id+1):'Leçon '+pad(id+1)+' / 12');
 const bar='<div class="toolbar">'+button('menu','','list','tool','Menu')+button(dueling?'detail':'list','<span>'+sub+'</span><strong>'+title+'</strong>','','titleButton')+button('settings','','gear','tool','Réglages')+'</div>';
 if(done){
  const won=dueling&&win(s.p[0],0);
  const label=dueling?(won?'Victoire !':'Défaite'):(v?'Exercice réussi':'Leçon réussie');
  const extra=dueling?(won?30:5):bonus;
  const next=dueling?'Analyser':v===2&&id===11?'Mon bilan':!v&&id===11?'Exercices':v?'Exercice suivant':'Leçon suivante';
  return bar+'<div class="dock result"><div class="outcome">'+icon(dueling&&!won?'flag':'check')+label+(extra?' · +'+extra+' XP':'')+'</div><div class="finishbuttons">'+button(dueling?'again':'restart','','reset','tool','Rejouer')+button('summary','Détails','book','tool')+button(dueling?'review':'next',next,'','primary')+'</div></div>'
 }
 let message='',action='detail',tone='';
 if(bad){message=feedback;tone='error'}
 else if(hint){message=feedback;tone='clue'}
 else if(guideOpen)message=dueling?'Vise la ligne verte. Touche une case ou glisse un mur depuis son bouton.':objective();
 const caption=message?'<div class="caption '+tone+'">'+button(action,'<span>'+message+'</span>',bad?'help':hint?'bulb':'target','brief')+button('dismiss','','x','tool','Masquer les consignes')+'</div>':'';
 let middle=hint?button('hide','Masquer','eye','lit'):dueling&&!data.assist?button('help','Règles','help'):button('hint','Indice','bulb');
 let tools='<div class="playtools">'+button('instructions','Consignes','book',guideOpen?'lit':'')+middle+(dueling?button('undo','Annuler','undo'):button('restart','Rejouer','reset'))+'</div>';
 return bar+'<div class="dock'+(wait?' waiting':'')+'">'+caption+selector()+tools+'</div>'
}
function recap(){
 const dueling=mode==='duel';
 dialog(dueling?'Fin du duel':'À retenir',dueling?'<p>'+historyTurns.length+' tours contre '+bots[data.level]+'. Revois tes décisions coup par coup.</p>':'<p>'+feedback+'</p>'+coach(courses[id][4],'Conseil de Milo')+button(v?'course':'variant',v?'Revoir le cours':'Travailler ce motif',v?'book':'puzzle','textBtn')+button('close','Compris','check','primary'))
}
function render(before){
 abortDrag();
 head();main.className='focus';
 main.innerHTML=boardHTML()+'<section class="panel">'+compactInfo()+'</section>';
 animateTurn(before,s,done)
}
function compare(s,t){
 const e=effects(s,t);
 return 'Toi '+distance(s,0)+' → '+distance(t,0)+' pas · Rouge '+distance(s,1)+' → '+distance(t,1)+' pas.'
}
function reviewPanel(){
 let h=historyTurns[review],a=h.a,bot=ranked(h.s,0),better=bot[0],same=better.score-bot.find(o=>o.a===a).score<.05;
 const show=viewBetter&&!same?better.a:a;
 hint=viewBetter?{a:show}:null;
 const change=compare(h.s,play(h.s,show,0));
 return `<div class="line"><strong class="lessonLabel">${icon('chart')}Analyse · ${review+1} / ${historyTurns.length}</strong>${button('nav3','Bilan','','plain')}</div>
 <h1>${same?'Bon choix':better.score===100?'Victoire possible':'Autre piste'}</h1><p class="goal">${viewBetter&&!same?'Suggestion':'Ton coup'} · ${desc(show)}<br>${change}</p>
 ${coach(same?'Ce coup fait partie des meilleurs selon le calcul à un tour.':(iswall(better.a)?desc(better.a)+'.':'Essaie de jouer en '+nameOf(better.a)+'.')+' '+compare(h.s,better.t),'Estimation à un tour')}
 ${!same?button('better',viewBetter?'Revoir mon coup':'Afficher la suggestion','eye','secondary'):''}
 <div class="actions">${review?button('prev','Précédent','','secondary'):''}${button('following',review===historyTurns.length-1?'Terminer':'Suivant','','primary')}</div>
 <p class="note">Les distances ignorent les pions. L’estimation tient compte des sauts immédiats et du coût des murs.</p>`
}
function analyse(turn=0){
 stop();mode='review';review=turn;page=3;s=historyTurns[review].s;resetInput();done=true;head();main.className='game';
 const detail=reviewPanel();
 main.innerHTML=boardHTML()+'<section class="side"><div class="card">'+detail+'</div></section>'
}
function wrong(message){
 feedback=message;bad=true;hint=null;
 data.miss[key(id,v)]=(data.miss[key(id,v)]||0)+1;save();chime(0);render()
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
 if(wait||done)return;
 if(iswall(a)&&!place(s,a,0))return toast('Chaque pion doit garder un passage.');
 if(!iswall(a)&&!moves(s.g,s.p[0],s.p[1]).includes(a))return;
 guideOpen=false;
 const t=play(s,a,0);
 if(training()){
 const type=kind(),sol=solutions(s,id),e=effects(s,t);
 if(!sol.includes(a)){
 let msg;
 if(type==='route'){
 const n=path(t,0,true)?.length;
 msg=n==null?'Cette case te coupe la route.':'Par '+nameOf(a)+', il faudrait '+(1+n)+' coups au lieu de '+path(s,0,true).length+'. Cherche un passage plus direct.'
 }else if(type==='jump')msg='Ce pas ne franchit pas le pion. Regarde deux cases plus haut.';
 else if(type==='flank')msg=row(a)<row(s.p[0])?'De ce côté, tu as encore '+distance(t,0)+' pas à faire. Compare avec l’autre diagonale.':'Vise une case sur le côté du pion rouge, à sa hauteur.';
 else if(type==='race')msg=distance(s,0)>distance(s,1)?'Le rouge est devant. '+(iswall(a)?'Ce mur lui ajoute '+e.opp+' pas et t’en ajoute '+e.me+'. Il faut un meilleur écart.':'Si tu avances, il peut filer droit au but. Utilise ton mur maintenant.'):'Tu peux gagner en avançant directement. Chaque détour ou mur coûte un tour.';
 else if(type==='block'&&distance(t,1)===1)msg='Le rouge peut encore gagner au prochain tour. Coupe son dernier pas.';
 else msg='Ce mur ajoute '+e.opp+' pas au rouge et '+e.me+' à ton trajet. '+(type==='net'?'Gain net de '+e.net+'. Cherche à relier deux murs.':id===7?'Essaie un crochet vertical plus près de la sortie.':'Compare avec un mur qui l’oblige à aller plus loin sur le côté.');
 return wrong(msg)
 }
 const prev=s;historyTurns.push({s,a});s=t;resetInput();
 if(type==='race'&&!win(s.p[0],0)){
 const b=path(s,1,true)[0];historyTurns.at(-1).b=b;s=step(s,b,1);
 }
 done=!['route','race'].includes(type)||win(s.p[0],0);
 if(done){
 const k=key(id,v);bonus=data.done[k]?0:20;data.log[k]={first:data.log[k]?.first||Date.now(),count:(data.log[k]?.count||Number(!!data.done[k]))+1};
 data.done[k]=true;save();
 feedback=type==='route'?'Tu as atteint la ligne en '+historyTurns.length+' coups, sans détour inutile.':type==='race'?'Tu as franchi la ligne en premier en '+historyTurns.length+' tours.':iswall(a)?'Le rouge fait '+e.opp+' pas de plus. '+(e.me?'Ton détour coûte '+e.me+' pas. ':'Ton trajet reste intact. ')+compare(prev,t):'De '+nameOf(prev.p[0])+' à '+nameOf(a)+' en un seul coup. '+(type==='jump'?'Tu as gagné un temps grâce au saut.':'Tu peux maintenant monter tout droit.');
 if(iswall(a))hint={path:path(s,1),k:1};
 }else if(type==='route')feedback=nextStep();
 else feedback=(iswall(a)?'Le mur lui ajoute '+e.opp+' pas. ':'')+'Le rouge avance en '+nameOf(s.p[1])+'. Il te reste '+distance(s,0)+' pas, contre '+distance(s,1)+' pour lui.';
 chime(done?2:1);render(prev);return
 }
 const h={s,a};historyTurns.push(h);s=t;resetInput();chime();
 if(win(s.p[0],0))return finish(true,h.s);
 wait=true;render(h.s);
 botTimer=setTimeout(()=>{
 const b=choose(s,1,data.level);h.b=b;s=play(s,b,1);wait=false;
 if(win(s.p[1],1))return finish(false,t);
 saveMatch();chime();render(t)
 },480)
}
function finish(won,before){
 finished=true;wait=false;done=true;
 record={won,at:Date.now(),level:data.level,date:new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'short'}),turns:historyTurns.map(h=>[h.a,h.b])};
 data.records.unshift(record);saveMatch();chime(won?2:0);render(before)
}
function clue(){
 const a=training()?solutions(s,id)[0]:choose(s,0,1);
 if(a==null)return;
 if(training()){const k=key(id,v);data.hints[k]=(data.hints[k]||0)+1;save()}
 guideOpen=false;bad=false;hint={a};ori=iswall(a)?a[0]:'p';
 feedback=(iswall(a)?desc(a)+'. Glisse le mur sur le repère et relâche. ':'Avance en '+nameOf(a)+'. ')+(training()?kind()==='race'&&!iswall(a)?'Continue vers le haut. Tu as le temps d’arriver avant lui.':courses[id][3]:compare(s,play(s,a,0)));
 if(training()&&kind()==='route')hint.path=[a,...path(step(s,a,0),0,true)];
 if(iswall(a))hint.path=path(play(s,a,0),1),hint.k=1;
 render()
}
function libraryList(ex=false){
 const groups=['Déplacements et sauts','Construction des murs','Calcul de course'];
 return groups.map((title,j)=>'<h3>'+title+'</h3>'+courses.slice(j*4,j*4+4).map(([name],x)=>{
 const i=j*4+x;
 return ex?`<div class="exerciseRow"><span>${name}</span>${[1,2].map(z=>button('study'+i+'-'+z,z===1?'A':'B',data.done[key(i,z)]?'check':'',data.done[key(i,z)]?'passed':'','Exercice '+(z===1?'A':'B')+' · '+name)).join('')}</div>`:
 button('study'+i+'-0','<span>'+pad(i+1)+'</span>'+name+(data.done[key(i,0)]?icon('check'):''),'',id===i?'item current':'item')
 }).join('')).join('')
}
function catalog(ex){
 dialog(ex?'Exercices · '+(total(1)+total(2))+'/24':'Parcours · '+total(0)+'/12',(ex?'<p>Deux variantes par motif. A et B se jouent sans conseil initial.</p>'+button('random','Exercice au hasard','puzzle','primary'):'')+libraryList(ex))
}
function setup(){
 stop();page=2;mode='setup';head();main.className='other';
 main.innerHTML=`<section class="card menu"><div class="line"><h1>Choisis ton adversaire</h1>${button('help','','help','icon','Règles du jeu')}</div><p>Traverse le plateau avant le bot. Vous disposez de 10 murs chacun.</p>
 ${data.match?button('resume','Reprendre contre '+bots[data.match.level]+' · Tour '+(data.match.turns.length+1),'play','primary'):''}
 <div class="bots">${bots.map((n,i)=>button('level'+i,milo(['#67f6cf','#ffc35f','#ff8186'][i])+'<strong>'+n+'</strong><span>'+levels[i]+'</span>','','bot '+(i===data.level?'pickedBot':''))).join('')}</div>
 <p class="style">${['Pixel avance souvent tout droit et laisse parfois passer une occasion.','Nova compare les trajets et bloque quand le détour est rentable.','Orion examine plusieurs coups et anticipe ta meilleure réponse immédiate.'][data.level]}</p>
 ${toggle('assist','Indices en duel',data.assist)}
 ${button('new',data.match?'Nouvelle partie':'Lancer le duel','game','primary')}</section>`
}
function toggle(k,l,on){return button(k,l+'<i class="switch '+(on?'on':'')+'"></i>','','toggle')}
let gamesShown=10;
function stats(more=false){
 if(!more)gamesShown=10;
 const y=window.scrollY;
 stop();page=3;mode='stats';head();main.className='other';
 const score=data.records.filter(r=>r.won).length;
 const trouble=courses.map((c,i)=>[i,[0,1,2].reduce((n,j)=>n+(data.miss[key(i,j)]||0),0)]).filter(a=>a[1]).sort((a,b)=>b[1]-a[1]);
 main.innerHTML=`<section class="card menu"><div class="line"><h1>Mon bilan</h1><strong class="xp">${icon('zap')}${xp()} XP</strong></div>
 <div class="numbers">${[total(0)+'/12',total(1)+total(2)+'/24',score+'/'+data.records.length].map((n,i)=>'<div><strong>'+n+'</strong>'+['Leçons','Exercices','Victoires'][i]+'</div>').join('')}</div>
 ${button('journal','Exporter mon historique (.md)','book','secondary')}
 <p class="note">Le fichier contient tous tes duels, les coups joués et ta progression sur cet appareil. Rien n’est envoyé à GitHub.</p>
 <h3>À retravailler</h3>${trouble.length?trouble.slice(0,3).map(([i,n])=>button('study'+i+'-'+(data.done[key(i,1)]?2:1),courses[i][0]+'<small>'+n+' erreur'+(n>1?'s':'')+'</small>','puzzle','item')).join(''):'<p>Les motifs sur lesquels tu fais des erreurs apparaîtront ici.</p>'}
 <h3>Derniers duels</h3>${data.records.length?data.records.slice(0,gamesShown).map((r,i)=>button('replay'+i,'<b class="'+(r.won?'victory':'defeat')+'">'+(r.won?'Victoire':'Défaite')+'</b> '+bots[r.level]+' <small>'+r.date+' · '+r.turns.length+' tours</small>','chart','item')).join(''):'<p>Termine un duel pour revoir tes coups et les suggestions de Milo.</p>'+button('nav2','Jouer un duel','game','primary')}
 ${gamesShown<data.records.length?button('more','Afficher les duels précédents','','textBtn'):''}
 <p class="note">${persistent?'Progression enregistrée sur ce navigateur.':'Stockage indisponible. Progression limitée à cette session.'} 20 XP par nouvelle position réussie, 30 par victoire et 5 par défaite.</p></section>`
 if(more)window.scrollTo(0,y)
}
function settings(){dialog('Réglages',toggle('sound','Effets sonores',data.sound)+toggle('coords','Coordonnées du plateau',data.coords)+toggle('motion','Animations des pions',data.motion!==false)+toggle('assist','Indices en duel',data.assist)+'<p class="note">Les indices proposent un coup à partir des distances. Ils ne garantissent pas la victoire.</p>')}
function act(a){
 if(drag)return;
 if(wait&&!['sound','help','close'].includes(a))return toast('Le bot joue son coup…');
 if(a.startsWith('study'))return lesson(...a.slice(5).split('-').map(Number));
 if(a.startsWith('level')){data.level=+a.slice(5);save();return setup()}
 if(a.startsWith('replay')){record=data.records[+a.slice(6)];historyTurns=restore(record.turns);data.level=record.level;viewBetter=false;return analyse()}
 if(a.startsWith('move'))return submit(+a.slice(4));
 if(a.startsWith('anchor')){
 const w=a.slice(6);
 if(!place(s,w,0))return toast('Ce mur fermerait le dernier chemin.');
 return submit(w)
 }
 switch(a){
 case 'close':return modal.close();
 case 'menu':return gameMenu();
 case 'instructions':if(bad||hint){bad=false;hint=null;feedback='';guideOpen=true}else guideOpen=!guideOpen;return render();
 case 'detail':return detail();
 case 'summary':return recap();
 case 'dismiss':guideOpen=false;if(hint)hint=null;bad=false;feedback='';return render();
 case 'settings':return settings();
 case 'sound':case 'motion':case 'coords':case 'assist':
 data[a]=!data[a];save();if(a==='sound'&&data.sound)chime();
 if(a==='sound')head();else if(mode==='setup'){const wasOpen=modal.open;setup();if(wasOpen)settings()}else if(mode==='review')analyse(review);else if(mode==='demo')demo(exampleChoice);else if(mode!=='stats'){if(a==='assist'&&mode==='duel')resetInput();render()}
 if(modal.open)settings();return;
 case 'help':return rules();
 case 'random':{
 const variants=courses.flatMap((_,i)=>[[i,1],[i,2]]).filter(([i,z])=>i!==id||z!==v);
 const fresh=variants.filter(([i,z])=>!data.done[key(i,z)]);
 const options=fresh.length?fresh:variants;
 return lesson(...options[Math.floor(Math.random()*options.length)])}
 case 'demo':return demo();
 case 'compare':return demo(1);
 case 'list':return catalog(!!v);
 case 'nav0':return mode==='lesson'?catalog(false):lesson(data.current);
 case 'nav1':return catalog(true);
 case 'nav2':case 'quit':return setup();
 case 'nav3':return stats();
 case 'more':gamesShown+=10;return stats(true);
 case 'journal':return exportJournal();
 case 'restart':return lesson(id,v,false);
 case 'course':return lesson(id);
 case 'variant':return lesson(id,data.done[key(id,1)]?2:1);
 case 'next':return !v?id===11?catalog(true):lesson(id+1):v===1?lesson(id,2):id===11?stats():lesson(id+1,1);
 case 'p':case 'h':case 'v':guideOpen=false;resetInput();ori=a;return render();
 case 'hint':return clue();
 case 'hide':resetInput();return render();

 case 'undo':{if(!historyTurns.length)return toast('Aucun tour à annuler.');const old=s;s=historyTurns.pop().s;resetInput();saveMatch();return render(old)}
 case 'new':if(data.match?.turns.length)return dialog('Nouvelle partie','<p>La partie en cours sera remplacée.</p>'+button('again','Commencer','game','primary')+button('close','Annuler','','textBtn'));
 case 'again':return startGame();
 case 'resume':return startGame(true);
 case 'review':viewBetter=false;return analyse();
 case 'better':viewBetter=!viewBetter;return analyse(review);
 case 'prev':viewBetter=false;return analyse(review-1);
 case 'following':viewBetter=false;return review===historyTurns.length-1?stats():analyse(review+1)
 }
}
document.addEventListener('click',e=>{const el=e.target.closest('button[data-a]');if(el)act(el.dataset.a);else if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open&&(hint||guideOpen||bad)&&!done&&document.body.classList.contains('playing')){guideOpen=false;resetInput();render()}});
lesson(data.current)

let exampleChoice=0;
function demo(second=0){
 modal.close();exampleChoice=second;mode='demo';page=0;v=0;done=true;historyTurns=[];resetInput();
 s=position(id,0);
 const [alt,title,why,solution]=demos[id],a=second?solutions(s,id)[0]:alt.length===2?index(alt):alt;
 const after=play(s,a,0);
 hint=iswall(a)?{a,k:1,path:path(after,1)}:{a,path:[a,...path(after,0,true)]};
 head();main.className='game';
 main.innerHTML=boardHTML()+'<section class="side"><div class="card"><div class="line"><strong class="lessonLabel">'+icon('book')+'Démonstration · '+(second?'2':'1')+' / 2</strong>'+button('list','Parcours','list','plain')+'</div><h1>'+title+'</h1><p class="goal">'+(iswall(a)?desc(a):'Déplacement en '+desc(a))+'. '+(iswall(a)?'Le pointillé rouge montre le détour après la pose.':'Le pointillé vert montre le parcours possible.')+'</p>'+coach(second?solution:why,second?'Le coup à retenir':'Le premier réflexe')+'<div class="actions">'+(second?button('demo','Revoir le premier coup','reset','secondary')+button('course','À moi de jouer','play','primary'):button('compare','Comparer les deux coups','eye','primary'))+'</div>'+(!second?button('course','Retour au cours','','textBtn'):'')+'</div></section>'
}

