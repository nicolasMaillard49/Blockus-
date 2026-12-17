'use strict';
// Indices pédagogiques sans accès au calcul des solutions.
const questions=[
 'Combien de pas de côté te coûterait chaque extrémité du premier obstacle ?',
 'Après le virage, peux-tu continuer ou devras-tu faire demi-tour ?',
 'Quand deux pions se touchent, quelle règle change la longueur d’un pas ?',
 'Une fois le pion dépassé, quelle sortie risque de t’imposer un second détour ?',
 'En quoi une limite du plateau peut-elle servir de mur gratuit ?',
 'Si le rouge suivait la barrière, à quel endroit pourrait-il la contourner ?',
 'Quels murs laissent juste assez de place pour un passage entre eux ?',
 'Imagine le rouge au bout du couloir. De quel côté pourrait-il encore sortir ?',
 'Qui perd le plus de temps si les deux pions doivent dévier ?',
 'Combien de cases lui permettraient de gagner dès le prochain tour ?',
 'À distance égale, qui franchit la ligne en premier si aucun mur ne change ?',
 'Combien de pas dois-tu faire perdre pour combler ton retard et le tour de pose ?',
 'En partant mentalement de l’arrivée, par quelle ouverture passerais-tu ?',
 'À quelle hauteur peux-tu franchir la barrière sans revenir sur tes pas ?',
 'Quand la montée est fermée, que te coûte un changement de rangée ?',
 'Comment relier les deux ouvertures sans repasser par la même colonne ?',
 'Quelle différence de longueur obtiens-tu en tenant compte du contact ?',
 'Quelles sorties restent accessibles si la réception du saut est bloquée ?',
 'La règle du saut dépend-elle de la direction de ta ligne d’arrivée ?',
 'Que devient la règle du saut quand il manque une case de réception ?',
 'Quelle portion de la ligne verte peux-tu atteindre avec le moins de virages ?',
 'La première brèche débouche-t-elle sur une autre barrière ?',
 'Quelle sortie intermédiaire te permettrait de découper le trajet en deux ?',
 'Si tu inverses l’ordre de deux pas, le trajet garde-t-il la même longueur ?',
 'Le rouge pourrait-il contourner ton barrage des deux côtés aussi facilement ?',
 'À quel moment le rouge doit-il changer de colonne pour progresser ?',
 'Chaque pas en arrière doit être compensé. Quel couloir exploite cet effet ?',
 'Où les différents itinéraires du rouge se rejoignent-ils ?',
 'Quel écart reste-t-il une fois ton propre détour déduit ?',
 'Après le premier blocage, combien coûterait la deuxième sortie au rouge ?',
 'Quelles arrivées sont encore accessibles au rouge en un seul coup ?',
 'Quels détours laisseraient ton propre chemin intact ?',
 'Quel effet un tour de construction aurait-il sur ton avance ?',
 'Les virages sont déjà compris dans les distances. À qui est-ce de jouer ?',
 'Combien de temps faut-il regagner en comptant aussi le tour de pose ?',
 'Si tu étais le rouge, quelle sortie de secours choisirais-tu après le blocage ?'
];
function miloQuestion(){
 if(!training()){
  if(distance(s,1)===1)return 'Le rouge est proche du but. Quelles arrivées sont possibles dès ce tour ou le suivant ?';
  if(!s.n[0])return 'Sans mur, quel trajet réduit la distance sans offrir de saut au rouge ?';
  if(moves(s.g,s.p[0],s.p[1]).some(a=>Math.abs(row(a)-row(s.p[0]))+Math.abs(fileOf(a)-fileOf(s.p[0]))>1))return 'Les pions se touchent. Comment le contact change-t-il les deux distances ?';
  return distance(s,0)<=distance(s,1)?'Si chacun avançait à chaque tour, qui arriverait en premier ? Vérifie les sauts possibles.':'De combien de pas faudrait-il ralentir le rouge pour compenser ton retard et le tour de pose ?'
 }
 if(historyTurns.length&&kind()==='route')return path(s,0,true).length===1?'Quelle est la condition exacte pour gagner ?':s.g[s.p[0]][0]===-1?'Depuis chaque bout de cet obstacle, combien de virages restent à faire ?':'Compare deux trajets jusqu’à la prochaine ouverture. Combien de pas de côté exigent-ils ?';
 if(kind()==='race'&&!s.n[0])return 'Recompte les tours jusqu’à chaque arrivée. Qui joue en premier à partir de maintenant ?';
 if(kind()==='pair')return s.n[0]===1?'Quelle sortie est devenue plus coûteuse à fermer depuis le déplacement du rouge ?':[
  'Si tu inverses tes deux poses, le rouge peut-il traverser avant la seconde ?',
  'Quel mur sans effet immédiat prépare un détour plus long au tour suivant ?',
  'Si le rouge change de direction, quel autre passage peux-tu encore contrôler ?',
  'Combien de pas peux-tu accepter de perdre si le rouge en perd encore plus ?'
 ][id-40];
 if(kind()==='force')return historyTurns.length?'Après cette réponse, que se passe-t-il si le rouge cherche à te retarder plutôt qu’à foncer ?':[
 'Combien de tours manque-t-il si tu ne rencontres jamais le rouge ?',
 'Quel départ offrirait deux rangées au rouge pour le prix d’une ?',
 'Si deux routes sont aussi courtes, comment le rouge peut-il perturber chacune ?',
 'Une fois le mur posé, où le rouge et toi risquez-vous de vous croiser ?'
 ][id-36];
 return questions[id]
}
function softClue(){
 assisted=true;
 if(training()){const k=key(id,v);data.hints[k]=(data.hints[k]||0)+1;checkpoint()}
 guideOpen=false;bad=false;hint={soft:true};feedback=miloQuestion();render()
}

// Indice complémentaire : une méthode, sans sélection de coup.
function method(){
 const type=training()?kind():'duel';
 const mine=distance(s,0),other=distance(s,1);
 if(type==='pair')return 'Calcule les pas du rouge moins les tiens, avant et après la séquence. La différence mesure le gain net. Compte le déplacement du rouge entre les deux poses.';
 if(type==='force')return historyTurns.length?'Repars du nombre de coups restants. Pour chaque départ, garde la réponse du rouge la plus gênante et vérifie ta suite.':courses[id][3];
 if(type==='route'){
  const left=path(s,0,true).length;
  return 'Il reste '+left+' coup'+(left>1?'s':'')+'. Pour chaque départ, compte les pas jusqu’au but. Un saut ne coûte qu’un tour.'
 }
 if(type==='jump'||type==='flank')return 'Vérifie d’abord le passage entre les deux pions, puis la réception derrière le rouge. Un bord compte comme un obstacle.';
 if(type==='net')return 'Pour mesurer le gain net, enlève ton détour de celui du rouge. En duel, la pose coûte aussi un tour.';
 if(type==='block')return 'Imagine le tour du rouge après ta pose. Compte toutes ses arrivées immédiates, y compris les sauts.';
 if(type==='wall')return 'Le rouge est à '+other+' pas. Pour chaque mur envisagé, compare les deux contournements. Le plus court fixe le détour réel.';
 return 'Tu es à '+mine+' pas, le rouge à '+other+'. À égalité, le premier à jouer a l’avantage si personne ne saute ni ne pose de mur.'
}
