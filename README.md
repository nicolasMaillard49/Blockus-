# Sillage

Jeu de stratégie en français sur une grille de 9 × 9. Douze cours interactifs, vingt-quatre exercices et trois niveaux de duel contre des bots.

## Jouer

Rejoins la ligne verte avant le pion rouge. À chaque tour, déplace ton pion ou pose un mur de deux cases. Les règles complètes et les démonstrations sont accessibles depuis le jeu.

## Développement

Le jeu utilise uniquement HTML, CSS et JavaScript. Pour le tester, exécuter `python3 -m http.server 8080 --directory public` depuis la racine du dépôt puis ouvrir http://localhost:8080.

## Déploiement

Sur Vercel, importer ce dépôt en gardant la racine du projet. Le fichier `vercel.json` définit le dossier statique `public`. Aucune compilation, dépendance ou clé d’API requise.

La progression et les parties sont enregistrées dans le navigateur, pour le domaine utilisé. Les licences des polices DM Sans et Space Grotesk se trouvent dans le dossier public.

Dans Bilan, « Exporter mon historique (.md) » enregistre une copie locale des cours, erreurs, indices et coups des parties. Chaque export reflète les données au moment du téléchargement.
