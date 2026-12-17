'use strict';
const sets=15, range=n=>Array.from({length:n},(_,i)=>i);
const sections=['Premiers pas','Architecture des murs','Lecture de course','Sorties et détours','Jeu de contact','Labyrinthes','Murs de précision','Initiative et défense','Finales'];
const trainingRoutes=[
 ['Le premier virage','Un seul départ conserve le trajet minimum. Compare les distances depuis les cases voisines.','Choisis le premier coup en remontant mentalement de la sortie vers le pion.'],
 ['La porte latérale','Cherche d’abord la colonne qui permet de franchir la barrière. Avancer en hauteur ne sert à rien si la porte est sur le côté.','Repère la brèche avant de choisir la direction. Le pas décisif est parfois horizontal.'],
 ['Reculer pour sortir','Il faut accepter de perdre une rangée. Trouve le premier endroit où tu peux changer de colonne.','Un recul qui libère une route courte peut coûter moins qu’un long contournement.'],
 ['L’itinéraire en S','Compte chaque changement de sens. Repère deux portes décalées, puis cherche le segment qui les relie.','La première ouverture ne suffit pas. Prépare le deuxième virage dès le premier.'],
 ['Le pion comme tremplin','Le rouge reste immobile. Utilise sa case comme point de passage pour économiser un déplacement.','Un contact bien préparé raccourcit la course. Vérifie la case de réception avant de t’aligner.'],
 ['La diagonale utile','Approche le pion par une voie qui empêche le saut droit. Regarde quelle sortie latérale rapproche du but.','La diagonale permet parfois de contourner un mur et de progresser dans le même tour.'],
 ['Le saut de côté','Le saut vaut aussi sur une ligne horizontale. Utilise-le pour franchir deux colonnes en une action.','Face à une barrière longue, un pion voisin sur la même rangée peut devenir un raccourci.'],
 ['Le verrou du bord','La ligne finale limite les sauts. Cherche les cases accessibles à côté du gardien rouge.','Un pion posé sur ta ligne d’arrivée ne peut pas condamner les deux diagonales si elles restent accessibles.'],
 ['La traversée','Ne fixe pas la case au-dessus de toi. Sur ce plateau, une sortie éloignée de ta colonne est plus rapide.','La ligne entière est le but. Une traversée de plusieurs colonnes peut être optimale.'],
 ['Le double détour','Repère les passages où tu devras tourner. Additionne les segments au lieu de choisir une case à la fois.','Compte le coût total des changements de colonne, même quand les murs ne se touchent pas.'],
 ['Le couloir profond','Ici, le trajet dépasse dix coups. Décompose-le en trois étapes et ne reviens pas sur une case visitée.','Sur une longue route, traite chaque sortie de couloir comme un objectif intermédiaire.'],
 ['Un choix à égalité','Plusieurs premiers coups sont aussi rapides. Trace deux solutions, puis joue celle que tu préfères.','En duel, à distance égale, préfère la route qui conserve plusieurs sorties.']
];
for(const [title,tip,lesson] of trainingRoutes)courses.push([title,'route','Rejoins le haut en {steps} coups. Le rouge reste immobile.',tip,lesson,[]]);
const advancedWalls=[
 ['Le barrage horizontal','wall','horizontal','Dans quelle colonne le rouge descend-il sans dévier ? Étudie les deux décalages du mur sous cette colonne.','Décaler un barrage d’une seule case peut changer la sortie la plus proche.'],
 ['La coupure verticale','wall','vertical','Lis la route du rouge sur les côtés. Ferme un passage horizontal avec un mur vertical.','Le bon sens du mur est perpendiculaire au trajet que tu veux couper.'],
 ['Le grand détour','wall','','Repère un couloir où le rouge devra parcourir deux fois les mêmes rangées.','Chaque case de recul ajoute aussi une case à remonter dans le bon sens.'],
 ['Le mur à distance','wall','','Le meilleur emplacement ne touche pas le pion. Cherche un passage obligé plus loin sur sa route.','Un mur en aval reste efficace si les deux chemins de l’adversaire y convergent.'],
 ['Le sacrifice mesuré','net','','Ton mur peut te ralentir. Compare le supplément imposé à chaque joueur et retiens le plus grand écart.','Accepte ton propre détour seulement si celui de l’autre joueur compense aussi le tour de pose.'],
 ['Le double bénéfice','net','','Cherche un écart d’au moins trois pas. Observe en priorité les portes qui offrent une sortie de secours au rouge.','Pour mesurer le gain, soustrais tes pas supplémentaires à ceux du rouge, puis tiens compte du tour de pose.'],
 ['La dernière rangée','block','','Le rouge est à un pas du but. Identifie la dernière case de son trajet et coupe-la du côté le plus coûteux.','Avec une seule rangée à défendre, déplacer la porte d’arrivée est souvent décisif.'],
 ['La sortie de secours','wall','','Écarte les murs qui rallongent aussi ton trajet. Le meilleur détour conserve ton accès direct à une sortie.','Deux murs peuvent ralentir autant le rouge. Celui qui garde ta route intacte est plus rentable.']
];
for(const [title,type,orientation,tip,summary] of advancedWalls)courses.push([title,type,type==='net'?'Maximise le gain net. Vise un écart de {gain} pas.':'Pose un mur '+(orientation?orientation+' ':'')+'qui ajoute {gain} pas au rouge et aucun à ton trajet.',tip,summary,[]]);
const finals=[
 ['Un temps d’avance','Tu as exactement un pas d’avance. Garde ton dernier mur et gagne au plus vite.','Repère ta colonne de sortie. Le rouge n’a plus de mur pour te dévier.','Avec une avance stable, offrir un tour de jeu à l’adversaire est inutile.'],
 ['La finale sinueuse','Les distances sont égales. Prends la route la plus courte sans poser de mur.','Le détour est déjà compris dans la distance. Si tu gagnes un pas à chaque tour, tu arriveras en premier.','À égalité, résiste au réflexe de bloquer. Le trait est ton avantage.'],
 ['Le sursis','Un pas de retard. Maximise le détour, puis fonce.','Tu dois récupérer ton retard et le tour utilisé pour construire. Cherche au moins deux pas de détour.','Tu peux gagner à égalité de distance si c’est à toi de jouer.'],
 ['La grande remontée','Rattrape ton retard avec un mur, puis file au but.','Compte les pas manquants et ajoute un pour le tour de pose. Cherche un mur qui impose au moins ce détour sans te gêner.','Quand le rouge n’a plus de murs, calcule sa trajectoire après la pose pour vérifier que tu arrives en premier.']
];
for(const [title,goal,tip,summary] of finals)courses.push([title,'race',goal,tip,summary,[]]);
function demoLine(i){
 if(i>=40)return pairDemo(i);
 if(demos[i])return demos[i];
 const p=position(i,0),best=solutions(p,i),a=best[0],choices=actionList(p,0).filter(o=>!best.includes(o.a)&&iswall(o.a)===iswall(a));
 const score=t=>iswall(a)?effects(p,t).net:-path(t,0,true).length;
 choices.sort((x,y)=>score(y.t)-score(x.t));
 const alt=choices[0]||actionList(p,0).find(o=>!best.includes(o.a))||{a:best[1]||a};
 if(i>=36){
  const limit=p.left;
  const counter=strongestReply(alt.t,limit-1);
  const first=play(p,a,0),defense=strongestReply(first,limit-1);
  return [iswall(alt.a)?alt.a:nameOf(alt.a),courses[i][0],
   'Le rouge peut répondre en '+nameOf(counter)+'. Tu ne peux alors plus garantir une arrivée en '+limit+' coups. '+courses[i][3],
   'Même après une défense en '+nameOf(defense)+', il te reste une victoire en '+(limit-1)+' coups au plus. '+courses[i][4]]
 }
 if(best.includes(alt.a))return [nameOf(alt.a),courses[i][0],'Ce départ est optimal. Compte les changements de colonne sur le trajet indiqué.','Autre départ, même longueur. Compare les ouvertures disponibles après chaque virage.'];
 const explain=b=>{
 const t=play(p,b,0),e=effects(p,t);
 return iswall(b)?'Ce mur ajoute '+e.opp+' pas au rouge et '+e.me+' à ton trajet.':('En '+nameOf(b)+', il reste '+path(t,0,true).length+' pas en gardant le rouge immobile.')
 };
 return [iswall(alt.a)?alt.a:nameOf(alt.a),courses[i][0],explain(alt.a)+' '+courses[i][3],explain(a)+' '+courses[i][4]]
}
sections.push('Calcul en profondeur');
const masterclasses=[
 ['Provoquer le saut','Compare ta distance au nombre de tours disponibles. Pour gagner un temps, il faut obliger le rouge à devenir un appui.','Choisis une ligne où même la défense la plus lente doit te laisser gagner du terrain. Un départ qui dépend de la coopération du rouge ne suffit pas.'],
 ['Refuser le tremplin','Avant de choisir une case, déplace mentalement le rouge. Peut-il franchir deux rangées en un tour grâce à toi ?','Une case apparemment rapide peut offrir un saut immédiat. Compte le temps que gagne le rouge avant de comparer tes deux chemins.'],
 ['Départager deux routes','Deux départs réduisent ta distance. Pour chacun, cherche la réponse qui retarde le plus ton arrivée.','À distance égale, le contact change la course. Une route est sûre seulement si tu gardes une suite gagnante contre toutes les réponses.'],
 ['Le dernier rempart','Commence par poser ton dernier mur. Le rouge n’a plus de mur. Compare les sorties restantes et prévois le premier contact.','Un détour peut donner un tremplin au rouge. Vérifie la course après la pose pour chaque sortie, en comptant aussi le tour de construction.']
];
for(const [title,tip,summary] of masterclasses)courses.push([title,'force','Gagne en {limit} coups ou moins contre la meilleure défense.',tip,summary,[]]);
