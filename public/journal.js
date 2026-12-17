'use strict';
function stamp(value){
 return value?new Date(value).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'}):'—'
}
function journal(){
 const wins=data.records.filter(r=>r.won).length;
 const rows=['# Blockus · Mon historique','','Export du '+stamp(Date.now()),'',
  '- '+xp()+' XP', '- Classement local de '+data.elo+' Elo',
  '- '+total(0)+' leçons sur '+courses.length+' et '+exerciseCount()+' exercices sur '+courses.length*sets,
  '- '+wins+' victoires et '+(data.records.length-wins)+' défaites',
  '', '## Ma progression','','| Motif | Position | Première réussite | Réussites | Erreurs | Indices |',
  '| --- | --- | --- | ---: | ---: | ---: |'];
 courses.forEach(([title],i)=>{
  for(let j=0;j<=sets;j++){
   const k=key(i,j),entry=data.log[k];
   rows.push('| '+pad(i+1)+' · '+title+' | '+(j?'Exercice '+seriesInfo(i,j).number+' · '+seriesInfo(i,j).title:'Cours')+' | '+(entry?.first?stamp(entry.first):data.done[k]?'Validé':'À faire')+' | '+(entry?.count||Number(!!data.done[k]))+' | '+(data.miss[k]||0)+' | '+(data.hints[k]||0)+' |')
  }
 });
 rows.push('','## Mes duels','','Les coups sont présentés du point de vue du pion vert. Les distances après chaque tour ignorent les sauts.','');
 function game(r,label){
  let t=state();
  rows.push('### '+label+' · '+bots[r.level]+' · '+(r.elo?.rival??r.rating??levels[r.level])+(r.elo?' Elo · '+eloLabel(r):''), '', (r.at?stamp(r.at):r.date||'En cours')+' · '+r.turns.length+' tours','',
  '| Tour | Mon coup | Réponse du bot | Mes pas restants | Pas du bot |','| ---: | --- | --- | ---: | ---: |');
  r.turns.forEach(([a,b],n)=>{
   t=play(t,a,0);if(b!=null)t=play(t,b,1);
   rows.push('| '+(n+1)+' | '+desc(a)+' | '+(b==null?'—':desc(b))+' | '+distance(t,0)+' | '+distance(t,1)+' |')
  });
  rows.push('')
 }
 if(data.match?.turns.length)game(data.match,'Partie en cours');
 data.records.forEach((r,i)=>game(r,'Duel '+(data.records.length-i)+' · '+(r.resigned?'Abandon':r.won?'Victoire':'Défaite')));
 if(!data.records.length&&!data.match?.turns.length)rows.push('Aucun duel joué pour le moment.','');
 journalSieges(rows);
 return rows.join('\n')
}
function exportJournal(){
 const url=URL.createObjectURL(new Blob([journal()],{type:'text/markdown;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='Historique-Blockus.md';
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
