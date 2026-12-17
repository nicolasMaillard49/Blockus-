# Sillage

Jeu de stratégie en français sur une grille de 9 × 9. 36 cours interactifs en neuf chapitres, 432 exercices et trois niveaux de duel contre des bots.

## Jouer

Rejoins la ligne verte avant le pion rouge. À chaque tour, déplace ton pion ou pose un mur de deux cases. Les règles complètes et les démonstrations sont accessibles depuis le jeu.

## Développement

Le jeu utilise uniquement HTML, CSS et JavaScript. Pour le tester, exécuter `python3 -m http.server 8080 --directory public` depuis la racine du dépôt puis ouvrir http://localhost:8080.

## Déploiement

Sur Vercel, importer ce dépôt en gardant la racine du projet. Le fichier `vercel.json` définit le dossier statique `public`. Aucune compilation, dépendance ou clé d’API requise.

La progression et les parties sont enregistrées dans le navigateur, pour le domaine utilisé. À la réouverture, un duel ou un exercice interrompu reprend au dernier coup enregistré. Une réponse du bot encore en attente est jouée automatiquement. Effacer les données du site efface aussi les sauvegardes. Les licences des polices DM Sans et Space Grotesk se trouvent dans le dossier public.

Dans Bilan, « Exporter mon historique (.md) » enregistre une copie locale des cours, erreurs, indices et coups des parties. Chaque export reflète les données au moment du téléchargement.

## Commandes

Pendant une partie, le menu en haut à gauche permet de changer de mode. Les consignes se replient au premier coup et le bouton Consignes les affiche de nouveau. Toucher le texte de la consigne ouvre le conseil détaillé.

Le pion se déplace directement en touchant une case libre indiquée. Pour poser un mur, glisser Horizontal ou Vertical jusqu'à une intersection et relâcher. Le vert indique un emplacement possible, le rouge une pose interdite. Au doigt, la visée est décalée vers le haut pour laisser le mur visible. Sortir le viseur de la grille annule le geste. Il est aussi possible de sélectionner l'orientation puis de viser sur le plateau. Toucher une seconde fois la même orientation revient au déplacement en duel. Les animations peuvent être désactivées dans les réglages.

Touche la tête de Milo qui dépasse à droite pour lire sa question et sa méthode. Le bouton Montrer la solution révèle le coup. En duel, il s’agit d’une suggestion estimée à un tour. Le bilan permet de rejouer les positions ratées jusqu’à une réussite sans aide.

Dans Thèmes, choisis Néon, Citadelle, Orbite, Club privé, Verre, Old Money ou Nature. Dans Nature, les haies fleuries ont les mêmes règles que les murs. Le volume et les animations se règlent depuis la roue dentée. Les modèles des pions sont calculés localement, les sons sont synthétisés après interaction.

## Tests

Exécuter `node scripts/test.cjs` pour valider la banque de positions et `node scripts/session.cjs` pour le parcours, les indices, le journal et la reprise de partie. Le générateur déterministe `node scripts/bank.cjs` reconstruit les positions. Préserver les identifiants des exercices publiés lors des évolutions.
