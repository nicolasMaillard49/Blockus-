'use strict';
// Title, exercise type, concept, coaching cue, takeaway and three distinct positions.
const courses=[
["Le plus court chemin","route",
"Touche les cases marquées pour rejoindre le haut en {steps} coups.",
"Regarde où finit le mur devant toi. Vise l’extrémité la plus proche pour le contourner sans perdre de temps.",
"Compte aussi les pas de côté. Deux routes qui montent autant peuvent avoir des longueurs différentes.",
["e3 e7 hd5 vf6 hb7 vb4 hg7 hf3","c3 g7 hc4 hd7 vg6 ve5 ha7","f3 c7 hf5 vd5 hb7 vb4 hg7 hc3"]],
["Sortir d’une impasse","route",
"Trouve la sortie du couloir et atteins le haut en {steps} coups.",
"Un mur barre la montée. Avant de partir sur le côté, vérifie que tu peux remonter dès la case suivante.",
"À un embranchement, regarde une case au-delà du premier virage. Un mur vertical peut forcer un second détour.",
["e4 b7 hd5 ve6 hb7","f3 c7 hf4 vd5 hc6","d4 h7 hd5 vb6 hf7"]],
["Le saut direct","jump",
"Passe de l’autre côté du pion adverse en un seul coup.",
"Face à un pion voisin, vérifie la case juste derrière lui. Si le passage est libre, tu peux la rejoindre directement.",
"Le saut te fait gagner une case. Dans une course serrée, évite aussi d’en offrir un à l’adversaire.",
["e4 e5 hc6 vf5 hb3","c5 c6 hd5 vb7 hf4","g3 g4 hf3 ve6 hb6"]],
["Le saut en diagonale","flank",
"Le saut droit est bloqué. Passe en diagonale du côté qui laisse le trajet le plus court.",
"Regarde derrière le pion rouge. Si un mur empêche le saut, tu peux sortir à sa gauche ou à sa droite, à condition que le côté soit libre.",
"La diagonale dépend du passage derrière le pion adverse. Une fois sur le côté, anticipe le prochain mur.",
["e4 e5 hd6 vb6 hg4","d5 d6 hd7 vf7 hb4","g4 g5 hf6 vd6 hc3"]],
["L’appui sur le bord","wall",
"Ajoute au moins {gain} coups au trajet rouge sans rallonger le tien.",
"Le bord ferme déjà une issue. Colle un mur horizontal au bord, devant le pion rouge. Il devra contourner les deux cases du mur.",
"Un mur au centre se contourne souvent en un pas de côté. Adossé au bord, il peut en imposer deux.",
["g4 a5 hc6 vf5","c3 i4 he6 vb6","f4 a6 hd5 vg4"]],
["Prolonger une barrière","wall",
"Prolonge un mur. Ajoute {gain} pas au rouge et aucun à ton trajet.",
"Repère le petit espace entre le bord et la barrière. En le fermant, tu obliges le pion à chercher l’autre extrémité.",
"Le bon mur tire parti des obstacles déjà posés. Pense à vérifier les deux extrémités avant de jouer.",
["f5 b4 hc4 ve7","c4 h5 hf5 vd4","g3 b6 hc6 vf5"]],
["Fermer la brèche","wall",
"Ferme le passage entre les deux murs. Cherche un détour de {gain} coups sans allonger ton chemin.",
"Deux cases libres entre deux murs alignés forment une brèche. Un seul mur suffit à les relier.",
"Une brèche centrale peut devenir un piège. Si ton adversaire a encore un mur, compte la distance jusqu’aux bords avant de t’y engager.",
["h3 d3 hb3 hf3","i4 d5 hb5 hf5","a3 f4 hc4 hg4"]],
["Le crochet","wall",
"Place un mur vertical qui coûte {gain} coups à l’adversaire sans ralentir ton pion.",
"Le pion longe la barrière vers sa sortie. Dresse un mur perpendiculaire sur le chemin, du côté du pion. Il devra revenir sur ses pas.",
"Un crochet oblige à reculer avant de repartir. Place-le du bon côté du mur existant, sans le traverser.",
["g4 c4 ha4 hc4","h4 d5 hd5 hf5","a3 g5 hh5 hf5"]],
["Le gain net","net",
"Pose un mur qui te donne {gain} coups d’avantage sur les trajets, même si tu dois faire un détour.",
"Compare les deux détours. Si le rouge perd trois pas et toi un seul, l’écart change de deux. Poser le mur consomme aussi ton tour.",
"Un mur peut gêner les deux joueurs et rester rentable. Compare la variation des distances puis retranche le tour de pose.",
["c3 d5 hb5 hf5","g4 f6 hc6 hg6","c4 d6 hb6 hf6"]],
["La menace immédiate","block",
"Empêche le rouge de gagner au prochain tour et impose-lui le plus long détour possible.",
"Le pion rouge touche presque sa ligne. Cherche d’abord la case où il peut gagner, puis le mur qui coupe le plus de sorties.",
"À une case du but, la priorité est absolue. Si tu ne peux pas gagner maintenant, supprime toutes les arrivées immédiates.",
["h5 b2 hc2","b5 f2 hc2 hg2","i5 d2 hb2 hf2"]],
["L’avantage du trait","race",
"Gagne cette course avec un seul mur en réserve. Le rouge avance après chaque coup et n’a plus de mur.",
"Vous êtes à la même distance. C’est à toi de jouer, donc tu arrives en premier si tu avances. Un mur qui ne fait perdre qu’un pas coûte aussi un tour.",
"À distance égale, le premier à jouer gagne une course sans obstacle ni contact. Économise tes murs quand tu as déjà le bon tempo.",
["c5 g5 vd6 hf7","g6 c4 ve5 hb7","b4 h6 vd5 hf8"]],
["Renverser la course","race",
"Tu es en retard. Trouve quand utiliser ton dernier mur, puis gagne la course contre le rouge.",
"Calcule le retard, puis ajoute un tour pour poser ton mur. Cherche à réunir plusieurs obstacles avant que le rouge ne les dépasse.",
"Tu as combiné le calcul de course et un blocage. En duel, refais ce calcul dès qu’un mur ou un saut change les distances.",
["h5 b4 hc4 ve7","i5 d4 hb4 hf4","b5 h4 hf4 vd7"]]
];
function position(id,v){
 if(id>=40)return pairPosition(id,v)
 if(id>=36)return forcePosition(id,v)
 const [a,b,...w]=courses[id][5][v].split(' ');
 return state(a,b,w.join(' '),['route','jump','flank'].includes(courses[id][1])?[0,0]:[1,0])
}
function solutions(s,id){
 if(id>=40)return pairSolutions(s)
 if(id>=36)return s.first!=null?[s.first]:forcedWins(s,s.left).actions
 const kind=courses[id][1],list=actionList(s,0);
 if(kind==='route'){
 const n=path(s,0,true).length;
 return list.filter(o=>path(o.t,0,true)?.length===n-1).map(o=>o.a)
 }
 if(kind==='jump'||kind==='flank'){
 const options=list.filter(o=>kind==='jump'?row(o.a)===row(s.p[0])-2:row(o.a)===row(s.p[0])-1&&fileOf(o.a)!==fileOf(s.p[0]));
 const min=Math.min(...options.map(o=>distance(o.t,0)));
 return options.filter(o=>distance(o.t,0)===min).map(o=>o.a)
 }
 if(kind==='race'){
 const dif=distance(s,1)-distance(s,0);
 if(dif>=0||!s.n[0])return list.filter(o=>!iswall(o.a)&&distance(o.t,0)<distance(s,0)).map(o=>o.a)
 }
 const ws=list.filter(o=>iswall(o.a)&&(![7,25].includes(id)||o.a[0]==='v')&&(id!==24||o.a[0]==='h')&&(kind==='net'||!effects(s,o.t).me)&&(kind!=='block'||distance(o.t,1)>1));
 const best=Math.max(...ws.map(o=>effects(s,o.t).net));
 return ws.filter(o=>effects(s,o.t).net===best).map(o=>o.a)
}

// The first line is a tempting alternative, the second is a worked example.
const demos=[
 ['d3','Compter les pas de côté',
 'Par la gauche, le premier mur te pousse jusqu’en colonne c. Un second mur te force ensuite à revenir en d. Six montées et trois pas de côté font neuf coups.',
 'Par la droite, la colonne f est libre jusqu’en haut. Une seule case de côté suffit. Six montées et un pas de côté font sept coups.'],
 ['d4','Regarder au-delà du virage',
 'La sortie gauche est en c4. Tu peux y arriver en deux pas, mais le mur sous c7 t’impose ensuite un troisième pas de côté. Total de huit coups.',
 'La case f4 donne accès à toute la colonne. Depuis e4, compte un pas vers la droite puis cinq vers le haut. Tu économises deux tours.'],
 ['d4','Gagner un temps au contact',
 'Partir en d4 évite le contact. Il faut encore rejoindre la dernière ligne. En duel, le rouge en profite pour jouer à son tour.',
 'Le pion est juste devant toi en e5. Le passage entre e5 et e6 est libre. En sautant directement en e6, tu montes de deux rangées en un coup.'],
 ['d5','Choisir la bonne diagonale',
 'Tu as le droit de sortir en d5 car le mur bloque le saut droit. Mais ce même mur te force à faire un pas de plus vers c5 avant de remonter.',
 'En f5, tu as déjà dépassé le bout du mur. Il te reste quatre pas tout droit. La diagonale de droite est donc plus rapide.'],
 ['hb5','Utiliser la limite du plateau',
 'Un mur sous b5 et c5 paraît proche du pion. Il laisse pourtant la colonne a ouverte. Le rouge descend en quatre pas comme avant.',
 'Décale le mur d’une colonne vers le bord. Le rouge doit passer par b5 et c5 avant de descendre. Son trajet passe de quatre à six pas.'],
 ['hb3','Exploiter le mur voisin',
 'Un mur isolé sous b3 et c3 laisse la colonne a accessible. Le rouge rejoint sa ligne en quatre pas au lieu de trois.',
 'En reliant le bord au mur sous c4 et d4, tu déplaces la première sortie jusqu’en e4. Le rouge doit faire six pas. Toi, toujours quatre.'],
 ['hc2','Relier deux obstacles',
 'Si tu bloques d2 sans relier les deux murs, le rouge peut prendre e3 puis descendre. Il arrive en trois coups.',
 'La jonction sous d3 et e3 crée une barrière continue de six cases. La sortie la plus proche est désormais en a3. Il lui faut cinq coups.'],
 ['he4','Forcer un retour en arrière',
 'Prolonger la barrière jusqu’en f4 oblige le rouge à marcher deux cases de plus. Mais il continue dans la même direction.',
 'Avec ce retour vertical, il doit remonter deux cases puis les redescendre. Quatre pas de plus pour lui, aucun pour toi.'],
 ['hd4','Comparer les deux détours',
 'On compte ici les trajets sans les sauts. Ce premier mur ajoute un pas au rouge et aucun à ton trajet. Le bénéfice est annulé par le tour de pose.',
 'Relie les deux segments. Le rouge passe de quatre à sept pas et toi de sept à huit. Tu gagnes deux pas sur l’écart, soit un temps après la pose.'],
 ['he2','Repérer la case de victoire',
 'Même si la barrière est longue, la case b1 reste accessible au rouge. Il gagne immédiatement. Repère d’abord toutes les arrivées en un coup.',
 'En fermant le côté gauche, tu obliges le rouge à passer par e2. Son trajet passe de un à quatre pas. Tu as supprimé la menace immédiate.'],
 ['hg5','Savoir garder un mur',
 'La course est à égalité, quatre pas chacun. Ton mur lui ajoute un pas, mais tu lui laisses jouer en premier. Tu ne gagnes aucun temps.',
 'En avançant en c6, il te reste trois pas, contre quatre au rouge. En continuant droit devant, tu atteins la ligne avant lui sans dépenser ton mur.'],
 ['hb3','Décider avant de bouger',
 'Tu as quatre pas à faire et le rouge trois. Avec un simple détour d’un pas, vous revenez à égalité, mais c’est au rouge de jouer. Il gagne.',
 'Ferme le bord tant que le rouge est en b4. Il lui faut désormais six pas. Après sa réponse, tu as encore un temps d’avance. File tout droit.']
]
