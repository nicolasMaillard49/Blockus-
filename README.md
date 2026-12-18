# Blockus

Jeu de stratégie en français sur une grille de 9 × 9. 44 cours en onze chapitres, 660 exercices en 132 séries de cinq, douze adversaires fixes et Milo, un bot adaptatif.

## Jouer hors ligne

Ouvre le jeu avec Internet et attends **Prêt hors ligne** dans **Réglages → Installation**. Tu peux ensuite fermer le jeu et le relancer sans connexion. Sur iPhone, si tu ajoutes une icône à l’écran d’accueil depuis Safari, ouvre le jeu depuis cette icône une première fois avec Internet et vérifie le même indicateur. Utilise toujours le même navigateur ou la même app pour retrouver ton profil. Effacer les données du site peut supprimer les sauvegardes et la copie hors ligne.

Vercel lance `node scripts/build-offline.cjs` avant chaque publication. En local, exécuter cette commande après chaque modification avant de servir `public/` sur localhost ou en HTTPS. Le service worker contient la page de démarrage et vérifie les empreintes des fichiers avant d’activer la nouvelle version. Une mise à jour interrompue laisse la précédente disponible. Les données de jeu restent séparées du cache. Les tests de démarrage, d’intégrité et de reprise se lancent avec `node scripts/offline.cjs`.

## Bloqué

Depuis l’accueil, choisis librement parmi 36 défis contre Cerbère. Chaque position provient d’une suite de coups légaux. Tu arrives entre les tours 8 et 20, avec 8 à 19 murs en place et un trajet plus long que celui de ton adversaire. Gagne la course vers le haut, sans indice ni annulation. Le bouton Position affiche les réserves et les distances hors sauts.

Chaque défi garde sa propre partie en cours et ton meilleur nombre de coups. Le journal Markdown inclut les tentatives. Les duels, les cours et l’Elo restent indépendants. La sauvegarde reste locale au navigateur et le mode invité utilise sa propre session.

Lance `node scripts/blocked.cjs` pour rejouer les ouvertures, les 36 victoires témoins et les 180 parties de contrôle face à cinq stratégies. Les victoires sont des exemples vérifiés contre la défense du jeu, sans garantie de victoire contre toute défense théorique. Les solutions restent dans les tests, hors de la version servie au navigateur.

## Jouer

Rejoins la ligne verte avant le pion rouge. À chaque tour, déplace ton pion ou pose un mur de deux cases. Les règles complètes et les démonstrations sont accessibles depuis le jeu.

Dans Exercices, le bouton principal ouvre la première position non validée. Chaque thème présente trois séries, Découverte, Pratique et Défi. La difficulté est relative au thème et à la série. Elle est estimée à partir du trajet, des obstacles, des bifurcations ou du calcul forcé. Touche le nom de l’exercice pour rouvrir sa série. Les anciens identifiants de sauvegarde sont conservés indépendamment de ce nouvel ordre.

Chaque série comprend une introduction, une application, une position sans compteur de distance, puis deux calculs suivis d’une mise en pratique. Les calculs peuvent être passés avec Jouer directement. Le mur ou la case en doré représente une hypothèse de calcul.

Le chapitre 10 propose des finales à calculer contre toutes les réponses du rouge. Dans le thème 40, le premier coup est obligatoirement une pose de mur. Après ce coup, aucun joueur n’a de mur. Le moteur vérifie une victoire forcée dans le nombre de coups annoncé. Après réussite, ouvre Calcul puis Comparer les défenses.

Le chapitre 11 travaille l’ordre des murs, le mur préparatoire, la double menace et le sacrifice de trajet. Le rouge joue un déplacement entre deux poses et choisit la réponse qui minimise le gain net maximal. Le critère est la variation des distances (distance du rouge moins celle du vert), en comptant le déplacement du rouge. Ce calcul ne prédit pas l’issue du duel complet. Après une réussite, ouvrir Calcul pour jouer les autres défenses.

Le classement local démarre à 1 000 Elo, avec un coefficient de 32 et un plancher à 100. Les niveaux des bots sont indicatifs. Milo ajuste sa force selon le classement et les cinq derniers résultats, entre 400 et 1 900. Seuls les nouveaux duels terminés modifient le score, y compris les parties avec indices. Le bilan permet de revoir chaque tour et de comparer son coup à une suggestion. La précision est une estimation à un coup.

### Accueil et duels

Le menu du duel permet de revenir à l’accueil en gardant la partie. Abandonner ou remplacer un duel après un coup conservé compte comme une défaite sans XP. La confirmation affiche la variation d’Elo. Sans coup joué, le classement reste inchangé. En fin de partie, choisis Menu, Analyser ou Rejouer.

Le mode invité utilise le stockage de session de l’onglet. Il conserve ses propres parties, réglages, exercices et Elo au rechargement. Quitter ce mode efface ce profil temporaire. Le lien direct est [Jouer en invité](https://sillage-9x9.vercel.app/?invite=1). Le mode protège contre les modifications accidentelles. Toute personne ayant le téléphone peut en sortir.

Le signal « Coup brillant ! » récompense une parade unique, un saut utile ou un détour net d’au moins trois pas parmi les premiers choix de Milo à un tour. Il s’agit d’une estimation locale. Il accompagne aussi certaines combinaisons avancées résolues sans aide.

Dans Réglages, touche Tester le son. En cas de silence, essaye Sortie multimédia puis teste à nouveau. Les effets sont générés sur l’appareil. La rotation des pions Néon et l’onde de choc des murs suivent le réglage des animations et la préférence système de réduction des mouvements.

## Développement

Le jeu utilise uniquement HTML, CSS et JavaScript. Pour le tester, exécuter `python3 -m http.server 8080 --directory public` depuis la racine du dépôt puis ouvrir http://localhost:8080.

## Déploiement

Sur Vercel, importer ce dépôt en gardant la racine du projet. Le fichier `vercel.json` définit le dossier statique `public`. Aucune compilation, dépendance ou clé d’API requise.

La progression et les parties sont enregistrées dans le navigateur, pour le domaine utilisé. À la réouverture, un duel ou un exercice interrompu reprend au dernier coup enregistré. Une réponse du bot encore en attente est jouée automatiquement. Effacer les données du site efface aussi les sauvegardes. Les licences des polices DM Sans et Space Grotesk se trouvent dans le dossier public.

Dans Bilan, « Exporter mon historique (.md) » enregistre une copie locale des cours, erreurs, indices et coups des parties. Chaque export reflète les données au moment du téléchargement.

## Commandes

Pendant une partie, le menu en haut à gauche permet de changer de mode. Les consignes se replient au premier coup et le bouton Consignes les affiche de nouveau. Toucher le texte de la consigne ouvre le conseil détaillé.

Un anneau lumineux entoure ton pion. En duel, la réserve de murs figure entre les deux orientations. Touche le titre pour comparer les trajets et les stocks.

Le pion se déplace directement en touchant une case libre indiquée. Pour poser un mur, glisser Horizontal ou Vertical jusqu'à une intersection et relâcher. Le vert indique un emplacement possible, le rouge une pose interdite. Au doigt, la visée est décalée vers le haut pour laisser le mur visible. Sortir le viseur de la grille annule le geste. Il est aussi possible de sélectionner l'orientation puis de viser sur le plateau. Toucher une seconde fois la même orientation revient au déplacement en duel. Les animations peuvent être désactivées dans les réglages.

Touche la tête de Milo qui dépasse à droite pour lire sa question et sa méthode. Le bouton Montrer la solution révèle le coup. En duel, il s’agit d’une suggestion estimée à un tour. Le bilan permet de rejouer les positions ratées jusqu’à une réussite sans aide.

Dans Thèmes, choisis Néon, Citadelle, Orbite, Club privé, Verre, Old Money ou Nature. Dans Nature, les haies fleuries ont les mêmes règles que les murs. Le volume et les animations se règlent depuis la roue dentée. Les sons sont synthétisés après interaction.

## Rendus 3D

Les plateaux et les murs utilisent les styles CSS et les illustrations SVG des sept thèmes. Les pions et l’icône sont modélisés dans Blender 4.3 par `scripts/atelier.py`. Les vues orthographiques sont calculées dans Cycles et regroupées en images WebP. La rotation Néon utilise 96 vues par couleur. Les déplacements et les effets de pose sont animés dans le navigateur. Les surfaces tactiles restent alignées sur la grille. Les modèles procéduraux du navigateur prennent le relais en cas de problème de chargement.

Pour recréer les images avec Blender et ImageMagick 7, lancer `bash scripts/render.sh` à la racine du dépôt. Les images compilées sont versionnées dans `public/atelier`. Vercel peut donc servir le jeu directement.

L’origine de production et les anciennes clés de stockage restent inchangées pour préserver les profils locaux. Le mode invité reste distinct du profil principal.

## Tests

Exécuter `node scripts/atelier.cjs` pour contrôler les images et les animations, `node scripts/test.cjs` pour valider la banque de positions et `node scripts/session.cjs` pour le parcours, les indices, le journal et la reprise de partie. Lancer `node scripts/feedback.cjs` pour contrôler les profils, les abandons, les signaux sonores et les vues 3D. Pour reconstruire la banque, exécuter dans l’ordre `node scripts/bank.cjs`, `node scripts/bank.cjs --extend`, `node scripts/tactics.cjs` puis `node scripts/order.cjs` et `node scripts/pairs.cjs`. Préserver les identifiants des exercices publiés lors des évolutions.
