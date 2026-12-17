'use strict';
// Names are tied to a theme and difficulty, never to the solution.
const names=[
 'Le sentier|Le raccourci|La bifurcation|La piste libre|La ligne claire|La trouée|Le cap nord|La piste courte|La voie royale|Le bon kilomètre|Le chemin blanc|La piste haute|L’itinéraire discret|Cap sur la crête|Sans pas perdu',
 'Le passage|La porte étroite|Le détour|La sortie cachée|Le cul-de-sac|L’échappatoire|Le trou de souris|La porte du fond|La fausse sortie|La voie de secours|Le mur du fond|La sortie sèche|Le recoin|Le couloir trompeur|La dernière issue',
 'Le bond|Le relais|Le franchissement|Le face-à-face|Le grand saut|À pieds joints|Le saut franc|Un pas pour deux|Le voisin utile|La catapulte|La courte échelle|Le pont vivant|Le saut éclair|Au-dessus du rouge|La rangée gagnée',
 'La fourche|Le pas oblique|La réception|Le choix du flanc|Le contre-pied|Le biais|L’angle de fuite|Le détour oblique|La bascule latérale|Le côté sûr|La sortie en V|Le flanc opposé|L’équerre|Le choix oblique|La diagonale fine',
 'La rive|Le coin|La bordure|Le flanc fermé|La falaise|Le quai|La côte|Le littoral|L’appui naturel|Le bord fermé|L’estacade|La digue|Le bout du quai|Le bord rentable|La corniche',
 'La jointure|Le prolongement|La palissade|Le rempart|La muraille|Le maillon|Le mur rallongé|La ligne continue|Le maçon|Un mur de plus|Les deux briques|L’assemblage|Le raccord précis|Les murs voisins|L’enceinte',
 'La fente|Le raccord|La brèche|Le verrou|Le goulet|Le trou dans la haie|Le trait d’union|Le chaînon manquant|Le pont coupé|La charnière|La couture|Le passage scellé|Le bouchon|Le nœud central|La brèche fermée',
 'Le coude|L’angle droit|Le crochet|Le retour|Le piège en L|Le retour d’angle|Les deux branches|Le coude fermé|Le coin saillant|L’angle mort|La courbe brisée|Le crochet court|Le virage sec|La pointe|Le piège du coude',
 'La balance|Le troc|Le calcul|Le compromis|Le prix du mur|Le prix à payer|Les deux détours|Le bilan comptable|Le coût du trajet|L’échange favorable|Le calcul froid|La différence|La bonne dépense|La marge nette|La balance exacte',
 'La menace|Le sursis|Le dernier pas|L’interception|Le sauvetage|L’alerte|La porte du but|La défense éclair|Le tir de barrage|La fermeture|Le point critique|L’arrivée refusée|La parade urgente|La dernière seconde|La menace coupée',
 'Le départ|Le sprint|La cadence|Le tempo|Le fil du rasoir|À toi de jouer|La course pure|Le pas d’avance|Le premier arrivé|Au coude-à-coude|Le trait décisif|Le temps juste|La ligne de départ|Sans perdre un tour|Une case avant lui',
 'La poursuite|La relance|Le retard|Le renversement|Le retour en tête|Le retour possible|Le tour de pose|La course sauvée|Le piège tardif|La seconde chance|Le bon moment|Le temps rattrapé|La réserve utile|Une place à prendre|Le compte à rebours',
 'Le cap|Le premier angle|Le tournant|La sortie lointaine|Le tracé unique|Le premier pas|La tête de piste|La direction juste|L’entrée du dédale|Une seule piste|Le cap initial|L’ouverture juste|La route imposée|L’aiguillage|Le premier choix',
 'La traverse|Le pas de côté|La porte basse|Le décalage|La percée|Le pas décalé|La traverse basse|Le décalage utile|Par le flanc|Le couloir voisin|La porte de côté|La voie adjacente|L’entrée latérale|La marche de biais|La montée différée',
 'Le recul|La marche arrière|Le repli|Le demi-tour|L’élan retrouvé|Un pas de moins|La marche inverse|La sortie arrière|Le faux recul|Le retour utile|Le repli juste|À contre-courant|Tourner le dos|Le chemin inverse|Le recul gagnant',
 'La courbe|Le second virage|La chicane|Le slalom|Le serpentin|Le coude double|Les deux rives|La route courbe|Le grand S|Le couloir sinueux|Les lacets du nord|Le zigzag|Les deux flancs|Les virages serrés|Le tracé en S',
 'Le rebond|Le point d’appui|L’élan|Le passage aérien|Le tremplin|Le saut utile|La rampe|Le point de rencontre|Le pas offert|Le raccourci rouge|Le relais central|L’appui adverse|Le bond en route|Le saut sur mesure|Le passe-muraille',
 'La diagonale|La sortie de biais|Le flanc libre|L’échappée|Le saut dévié|L’angle de sortie|Le passage en biais|La position oblique|Le coin libre|Au ras du mur|Le saut de flanc|La porte de biais|La rive libre|La diagonale cachée|Le virage du saut',
 'Le déport|Le bond latéral|Le changement de voie|La traversée rapide|Le saut transversal|Le saut horizontal|Le bond de côté|Deux colonnes|La voie rapide|Le saut en largeur|La passerelle|Le pont de côté|D’une file à l’autre|Le transfert|Le bond transversal',
 'Le bord|Le saut interdit|Le dernier angle|Le pas décisif|La ligne finale|Le coin du but|La rangée haute|La fin du plateau|La sortie finale|Le bord utile|Le dernier saut|La marche du haut|La limite nord|L’angle gagnant|Le bord du ciel',
 'La randonnée|Le détour latéral|La grande traverse|La voie opposée|Le grand écart|Les colonnes|L’autre rive|La traversée basse|La longue diagonale|Le détour lointain|Le passage au large|Le cap éloigné|La route extérieure|Le chemin de ronde|La grande distance',
 'Les deux portes|Le lacet|Les zigzags|Le circuit|Le labyrinthe|La piste brisée|Les quatre virages|La route en lacets|Le double crochet|Les portes décalées|Les croisements|Les deux obstacles|La piste sinueuse|La succession|Les méandres',
 'Le tunnel|La voie longue|Le couloir|Le dédale|La longue marche|La longue voie|Les étapes|La marche lente|Le trajet profond|Le tunnel sombre|La grande montée|Le couloir des échos|Le demi-fond|La sortie du tunnel|Le marathon',
 'Le carrefour|Les chemins jumeaux|Les deux voies|La double option|Le choix ouvert|Les deux pistes|Le premier embranchement|À égalité|Le chemin bis|Les voies parallèles|La décision libre|L’autre option|La route de rechange|Les deux départs|Le carrefour final',
 'Le barrage|La barre|Le rideau|La traverse défensive|La coupure nette|La barre basse|Le mur à plat|La ligne de coupe|L’obstacle horizontal|Les deux colonnes|La traverse haute|Le rideau de fer|La barrière droite|Le frein horizontal|L’horizon fermé',
 'La cloison|La lame|La séparation|Le barrage debout|Le mur vertical|Le mur debout|Le changement forcé|La fente verticale|Le flanc coupé|Le séparateur|Deux rangées|Le couloir coupé|La lame droite|Le pilier|La porte verticale',
 'Le virage forcé|Le long retour|La grande boucle|Le détour forcé|La route brisée|Le grand tour|Les pas perdus|Le chemin rallongé|Le retour forcé|Le barrage profond|Le circuit forcé|La déviation|Le long crochet|Le retour au départ|La boucle lointaine',
 'L’avant-poste|La porte éloignée|L’embuscade|La défense distante|Le piège lointain|La défense en amont|Le point éloigné|Le barrage isolé|En avant du rouge|Le prochain passage|Le mur avancé|La sortie visée|Le guet|Le piège en aval|La coupure lointaine',
 'Le tribut|Le coût partagé|Le sacrifice|Le pari|Le gain réel|La part du feu|Les coûts croisés|Un détour pour deux|Le prix du temps|La perte utile|La dépense prévue|Le pari des distances|Le sacrifice rentable|Les deux factures|Le moindre mal',
 'La bascule|Le temps gagné|Le double effet|La rupture|L’écart décisif|Le gain double|Les temps perdus|La grande marge|Le détour rentable|Une pose décisive|La vraie distance|L’écart favorable|Les pas précieux|Le coup de frein|Les temps gagnés',
 'La dernière chance|La ligne rouge|L’arrêt|La parade|Le refus de défaite|Au bord du but|La menace rouge|La ligne interdite|Le mur de la fin|La garde basse|Le dernier filet|L’arrivée bloquée|Le pas défendu|La défense du fond|Le barrage vital',
 'La sortie sûre|La voie préservée|La fuite|Le passage protégé|La porte de secours|La sortie préservée|La route intacte|La porte verte|Le passage personnel|La fuite ouverte|La défense propre|Le passage du vert|Le détour évité|Le couloir protégé|La double vérification',
 'L’avance|La course tendue|Le tempo utile|La marge|Le sprint final|Le pas de marge|Garder la tête|Le temps en poche|Le mur en réserve|Le pas utile|La tête de course|L’avance préservée|L’arrivée juste|Le sprint mesuré|Le temps d’or',
 'Le duel serré|Les routes croisées|Le tempo fragile|Le parcours sinueux|La course exacte|Le compte juste|La course au virage|Les chemins serrés|Le pas précis|Le tournant final|L’égalité fragile|Le duel de distance|Les pas comptés|La course du coude|L’ordre des virages',
 'Le retard à combler|Le mur vital|Le tour gagné|Le retour au contact|La riposte|Un tour à reprendre|Le barrage nécessaire|Un retard d’un pas|La dernière pose|La course relancée|Au pied du mur|Le temps manquant|La place gagnée|La chance à saisir|Le blocage décisif',
 'La reconquête|La remontée|Le frein|La course inversée|La victoire arrachée|Contre la montre|Les pas de retard|Le compte inversé|L’écart effacé|La chasse|Le retard réduit|Le grand retour|Le temps reconquis|La course du dernier|Le fil de la victoire',
 'L’appât|Le bond préparé|La rencontre|Le saut forcé|La prise d’élan|Le rendez-vous|Le saut à venir|Le contact préparé|La rencontre forcée|Le bond du milieu|Le calcul du saut|La marche commune|L’appui imposé|Le tempo du bond|Le passage obligé',
 'Le piège du contact|La distance sûre|Le refus|Le saut empoisonné|Le faux cadeau|Le pas dangereux|La case offerte|Le refus du saut|Le piège à éviter|La case prudente|L’approche sûre|Le voisin menaçant|Le pas empoisonné|Le contact évité|L’appui refusé',
 'Le départ trompeur|La route jumelle|La ligne de défense|Le calcul des réponses|La variante cachée|L’épreuve des routes|La réponse cachée|La voie robuste|Le choix de ligne|La défense gênante|Le calcul à rebours|Le faux raccourci|Deux pistes égales|La pire réponse|La route garantie',
 'Le mur de survie|Le barrage ultime|Le temps de construire|La défense exacte|La forteresse|Le dernier mur|L’ultime barrière|Le dernier barrage|La suite exacte|Le seul verrou|Le calcul du mur|Le blocus final|La parade profonde|La forteresse rouge|Le dernier calcul',
 'La pose prioritaire|La porte avant le mur|L’ordre des travaux|Le premier verrou|Le barrage inversé|Une étape trop tôt|La mauvaise chronologie|La fenêtre de tir|Un détour en deux temps|Le chantier inversé|Le plan réversible|Deux pièces du puzzle|La porte franchie|Le verrou tardif|La priorité absolue',
 'La brique muette|Le mur discret|Le premier jalon|La réserve cachée|Le pari du second tour|L’appui invisible|L’ouverture silencieuse|Le faux temps perdu|Les fondations|Le mur sans profit|Le délai utile|La graine du piège|Le barrage en attente|La menace différée|Le piège à retardement',
 'Les deux menaces|La réponse mobile|La parade double|Le choix du rouge|Deux portes à guetter|La deuxième cible|L’option de repli|La riposte variable|Le plan de secours|La défense divisée|Deux fins possibles|La fourchette|La bifurcation rouge|Le piège à deux sorties|Le second front',
 'Le prix du détour|La dette volontaire|Le tribut du vert|Le calcul partagé|La boucle payante|La rançon du passage|Le coût du second mur|La perte acceptée|Le sacrifice commun|Les mètres sacrifiés|Le mur à double tranchant|Le chemin taxé|La perte maîtrisée|La course à crédit|La victoire coûteuse',
];
const ranks=['Facile','Accessible','Intermédiaire','Difficile','Expert'];
function seriesInfo(i,j){
 const slot=seriesOrder[i].indexOf(j),pack=Math.floor(slot/5),step=slot%5;
 return {pack,step,slot,title:names[i].split('|')[slot],number:i*sets+slot+1}
}
function variants(i,pack){
 const order=seriesOrder[i],pending=order.findIndex(z=>!data.done[key(i,z)]);
 pack??=pending<0?0:Math.floor(pending/5);
 const tabs=['Découverte','Pratique','Défi'].map((l,k)=>button('pack'+i+'-'+k,l+(order.slice(k*5,k*5+5).every(z=>data.done[key(i,z)])?' ✓':''),'',k===pack?'current':'')).join('');
 const rows=order.slice(pack*5,pack*5+5).map(j=>{
  const {title,step,number}=seriesInfo(i,j);
  return button('study'+i+'-'+j,'<span>'+number+'</span><b>'+title+'</b><small>'+(step>=3?'✦ ':'')+ranks[step]+(data.done[key(i,j)]?' ✓':' ›')+'</small>','','item exerciseItem')
 }).join('');
 dialog(courses[i][0],'<div class="divisionTabs">'+tabs+'</div><p class="note">'+courses[i][3]+'</p>'+rows+
 button('study'+i+'-0','Revoir la leçon','book','secondary')+button('tasks'+Math.floor(i/4),'Autres thèmes','puzzle','textBtn'))
}
