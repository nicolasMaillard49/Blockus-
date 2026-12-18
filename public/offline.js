'use strict';
const offlineLabels={checking:'Vérification…',loading:'Téléchargement…',ready:'Prêt hors ligne',failed:'À réessayer',unsupported:'Indisponible'};
let offlineState='checking',offlineAttempt=0,offlineTimeout,offlineFirst=false;
function offlineItem(){
 return button('offline','Installation <small data-offline-status role="status">'+offlineLabels[offlineState]+'</small>','layers','item')
}
function offlineDetails(){
 const ready=offlineState==='ready',busy=['checking','loading'].includes(offlineState);
 const message=ready?'Tu peux fermer et rouvrir Blockus sans connexion. Duels, cours, exercices, défis, thèmes et sons sont sur cet appareil.':
  busy?'Garde le jeu ouvert et connecté pendant la préparation. Attends la confirmation avant de couper Internet.':
  offlineState==='unsupported'?'Ouvre Blockus dans Safari via le lien sécurisé du jeu pour préparer une copie locale.':
  'La copie locale est incomplète ou inaccessible. Vérifie ta connexion et l’espace disponible, puis réessaie.';
 const tip=window.navigator?.standalone?'Cette icône lance ta copie locale.':'Sur iPhone, dans Safari, touche Partager puis Ajouter à l’écran d’accueil. Ouvre ensuite l’icône une première fois avec Internet et vérifie ici que le jeu est prêt.';
 dialog('Jeu hors ligne','<h3>'+offlineLabels[offlineState]+'</h3><p>'+message+'</p><p>'+tip+'</p>'+
  '<p class="note">Les sauvegardes restent dans ce navigateur ou cette app. Effacer les données du site peut supprimer ta progression.</p>'+
  (busy||offlineState==='unsupported'?'':button('offlineCheck',ready?'Vérifier la copie':'Réessayer','reset','primary'))+button('settings','Retour aux réglages','','textBtn'))
}
function offlineShow(state){
 offlineState=state;
 const status=document.querySelector('[data-offline-status]');
 if(status)status.textContent=offlineLabels[state];
 if(modal.open&&modal.getAttribute('aria-label')==='Jeu hors ligne')offlineDetails()
}
function checkOfflineCopy(){
 const controller=window.navigator.serviceWorker.controller;
 if(!controller)return;
 const attempt=++offlineAttempt,channel=new MessageChannel();
 clearTimeout(offlineTimeout);
 const finish=ok=>{
  channel.port1.close();
  if(attempt!==offlineAttempt)return;
  clearTimeout(offlineTimeout);
  offlineShow(ok?'ready':'failed');
  if(ok&&offlineFirst&&mode==='home'&&!modal.open)toast('Blockus est prêt hors ligne');
  offlineFirst=false
 };
 offlineTimeout=setTimeout(()=>finish(false),30000);
 channel.port1.onmessage=e=>finish(e.data?.ok===true);
 try{controller.postMessage('blockus-check',[channel.port2])}catch{finish(false)}
}
async function prepareOffline(manual=false){
 const sw=window.navigator?.serviceWorker;
 if(!sw||!window.isSecureContext)return offlineShow('unsupported');
 if(manual)offlineShow('checking');
 if(sw.controller)checkOfflineCopy();
 else{
  offlineFirst=true;
  const attempt=++offlineAttempt;
  offlineShow('loading');
  clearTimeout(offlineTimeout);
  offlineTimeout=setTimeout(()=>{if(attempt===offlineAttempt)offlineShow('failed')},90000)
 }
 try{
  // Registration and update checks are independent of cached gameplay.
  const registration=await sw.register('./sw.js',{scope:'./',updateViaCache:'none'});
  const installing=registration.installing;
  if(installing)installing.addEventListener('statechange',()=>{
   if(installing.state==='redundant'&&!sw.controller)offlineShow('failed')
  });
  if(!sw.controller&&registration.active?.state==='activated'&&!installing){
   // A previous page might have lost control after a browser restart.
   if(manual)window.location.reload();
   else offlineShow('failed')
  }
 }catch{if(!sw.controller)offlineShow('failed')}
}
if(window.navigator?.serviceWorker){
 window.navigator.serviceWorker.addEventListener('controllerchange',checkOfflineCopy);
 window.addEventListener('online',()=>prepareOffline());
 window.addEventListener('pageshow',e=>{if(e.persisted)prepareOffline()});
 window.addEventListener('load',()=>prepareOffline(),{once:true})
}else offlineState='unsupported';
