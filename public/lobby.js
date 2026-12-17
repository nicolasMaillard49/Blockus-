'use strict';
const guestSlot='sillage.invite.v1';
function defaults(){
 return {elo:1000,theme:0,volume:75,motion:true,log:{},hints:{},done:{},miss:{},records:[],sound:true,coords:true,current:0,level:1,assist:true,match:null}
}
function inviteLink(){
 try{return new URL(window.location.href).searchParams.get('invite')==='1'}catch{return false}
}
let guest=inviteLink(),persistent=true,owner=null,switching=false;
function loadProfile(){
 const fresh=defaults();
 try{
  const temp=guest?sessionStorage.getItem(guestSlot):null;
  if(guest)fresh.level=0;
  Object.assign(fresh,JSON.parse(guest?temp:localStorage.getItem('sillage2')))
 }catch{persistent=false}
 return fresh
}
function save(){
 if(switching)return;
 try{
  if(guest)sessionStorage.setItem(guestSlot,JSON.stringify(data));
  else localStorage.setItem('sillage2',JSON.stringify(data))
 }catch{persistent=false}
}
function guestDialog(){
 dialog(guest?'Quitter le mode invité':'Mode invité',
  '<div class="guestIntro">'+milo('#9b9eff')+'<p>'+(guest?'Les parties et la progression de cet invité seront effacées. Tu retrouveras ton profil et ta partie en cours.':'Prête ton téléphone. L’invité joue avec un profil temporaire. Tes parties, tes exercices et ton Elo restent séparés.')+'</p></div>'+
  button('switchGuest',guest?'Retrouver mon profil':'Jouer en invité','game','primary')+button('close','Annuler','','textBtn'))
}
function switchGuest(){
 stop();hush();clearMoment();guideOpen=false;
 const entering=!guest;
 try{
  const url=new URL(window.location.href);
  if(entering)url.searchParams.set('invite','1');else url.searchParams.delete('invite');
  window.history.replaceState(null,'',url.href)
 }catch{}
 try{sessionStorage.removeItem(guestSlot)}catch{}
 guest=entering;
 if(guest){
  owner={data,persistent};
  persistent=true;
  const {theme,sound,volume,useMedia,motion,coords}=data;
  data={...defaults(),theme,sound,volume,useMedia,motion,coords,level:0};
  save()
 }else{
  switching=true;
  persistent=owner?.persistent??true;
  data=owner?.data??loadProfile();
  owner=null
 }
 mediaOnly=false;unlocked=false;
 id=data.current;v=0;pickLevel=data.level;
 themeOn();home(false);switching=false
}
function showcase(){
 const tile=(x,y)=>'left:'+(50+(x-y)*9.6)+'%;top:'+(53+(x+y-4)*7.35)+'%';
 const cells=range(25).map(i=>{
  const x=i%5,y=Math.floor(i/5);
  return '<i class="plinth '+(i===16?'auraA':i===8?'auraB':'')+'" style="'+tile(x,y)+'"></i>'
 }).join('');
 const walls=[[1,1,1],[3,3,1],[2,1.5,0]].map(([x,y,d])=>'<i class="rail '+(d?'':'cross')+'" style="'+tile(x,y)+'">'+(data.theme===6?hedge('h'):'')+'</i>').join('');
 return '<div class="showcase" aria-hidden="true"><div class="deck">'+cells+walls+
  '<div class="pilot a" style="'+tile(1,3)+'">'+modelHTML(data.theme,0)+'</div><div class="pilot b" style="'+tile(3,1)+'">'+modelHTML(data.theme,1)+'</div></div></div>'
}
function home(remember=true){
 stop();clearMoment();mode='home';page=-1;done=true;prediction=null;record=null;historyTurns=[];hint=null;feedback='';guideOpen=false;
 if(remember){data.lastPlay='home';save()}
 head();main.className='lobby';
 const profile=guest?button('guest','Invité','guest','profileTag'):button('ladder',data.elo+' Elo','trophy','profileTag');
 const top='<div class="homeTop"><div class="brand">'+$('.brand').innerHTML+'</div><div class="homeIcons">'+profile+
  button('muteHome','',data.sound&&data.volume?'sound':'mute','icon',data.sound&&data.volume?'Couper le son':'Activer le son')+
  button('settings','','gear','icon','Réglages')+'</div></div>';
 const duel=data.match;
 const go=button(duel?'resume':'nav2',duel?'Reprendre contre '+bots[duel.level]:'Jouer un duel','play','primary launch');
 const tile=(a,label,sub,ic,cls)=>button(a,'<i>'+icon(ic,23)+'</i><strong>'+label+'</strong><span>'+sub+'</span>','','homeTile '+cls);
 const progress=data.practice;
 const resume=progress&&courses[progress.id]&&courses[progress.id][5][progress.v]===progress.setup?button('practiceResume','Reprendre '+(progress.v?'l’exercice '+seriesInfo(progress.id,progress.v).number:'la leçon '+(progress.id+1)),'route','practiceLink'):'';
 const actions='<section class="homeActions">'+go+(duel?button('nav2','Changer d’adversaire','game','practiceLink'):'')+
  siegeLaunch()+'<div class="homeTiles">'+tile('nav0','Cours',total(0)+' / '+courses.length+' leçons','book','learn')+
  tile('nav1','Exercices',exerciseCount()+' / '+(sets*courses.length)+' défis','puzzle','train')+
  tile('nav3','Bilan',xp()+' XP','chart','results')+
  tile('themes','Thèmes',themes[data.theme][1],'layers','style')+'</div>'+resume+
  '<div class="homeFoot">'+button('guest',guest?'Quitter le mode invité':'Mode invité','guest','guestAction')+button('help','Règles','help','guestAction')+'</div></section>';
 main.innerHTML='<div class="lobbyInner">'+top+showcase()+actions+'</div>';
 drawModels(main);refreshScene()
}
function resignWarning(){
 if(mode!=='duel'||done||wait)return;
 const cost=eloResult(data.elo,matchRating,false).delta;
 dialog('Abandonner le duel ?', '<p>'+(historyTurns.length?'Défaite contre '+bots[data.level]+' · '+signed(cost)+' Elo'+(guest?' sur le profil invité':'')+'.':'Aucun coup joué. Ton Elo reste inchangé.')+'</p>'+
  button('confirmResign','Abandonner','flag','primary forfeit')+button('close','Continuer le duel','','textBtn'))
}
function resign(){
 if(mode!=='duel'||done||wait||!modal.open)return;
 modal.close();
 if(!historyTurns.length){data.match=null;return home()}
 finish(false,undefined,true)
}
