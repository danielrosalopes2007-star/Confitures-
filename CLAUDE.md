# Confitures : règles du projet

Jeu de tri de fruits (Phaser 3) joué surtout sur **iPad**, en portrait.
L'auteur est **débutant** : explique toujours **simplement, en français**, sans jargon.

## Règles
- **Ne change pas le gameplay, les réglages ni le style** sans que ce soit demandé.
- Tous les réglages sont dans `src/config.js` (CONFIG). Ne mets pas de chiffres de réglage ailleurs.
- `src/systems/` = calculs purs (règles du tri, niveaux, pièces, sauvegarde) : **pas de dessin, pas de Phaser**, et chaque changement a son test dans `tests/`.
- `src/dessin/` = le dessin (copié du prototype). `src/scenes/` = les écrans : Menu, Carte, Niveau, Confiturerie.
- `src/sons/sons.js` = les bruitages : de **vrais enregistrements CC0** dans `assets/sons/` (pas de sons « synthé », l'auteur ne les aime pas). Volumes dans `CONFIG.sound`. Bouton son en haut à gauche du menu et de la carte. Pas de musique pour l'instant.
- Un nouveau niveau doit rester **faisable** (le test `tests/niveaux.test.js` le vérifie). Garde 1 niveau « repos » sur 4.
- La carte montre `levelsPerPage` niveaux par page (flèches ‹ › pour changer de page).
- Garde la clé de sauvegarde `confitures-save-v1`, sinon les joueurs perdent leur progression.
- Toute image, tout son ou toute police ajoutés vont dans `assets/`, avec une ligne dans `CREDITS.md`.
- `prototype/prototype.html` est le modèle d'origine : on n'y touche pas.

## Commandes
- `npm install` : installe les outils (une seule fois).
- `npm run dev` : lance le jeu en local pour le tester.
- `npm test` : lance les tests automatiques.
- `npm run build` : prépare la version web dans `dist/`.
- `npm run capture` : prend des captures du jeu et vérifie la console.
- `npm run niveaux -- 51 60` : propose de nouveaux niveaux (ici 51 à 60), déjà vérifiés, à recopier dans `src/config.js`.

## Comment vérifier (à faire avant chaque enregistrement)
1. `npm test` → tous les tests doivent passer.
2. `npm run capture` → ouvre le jeu en **390×844**, passe par le menu, la carte, le niveau 1 et la confiturerie,
   enregistre les images dans `captures/`, vérifie que le son démarre et que les 11 sons sont chargés, et doit afficher **« Aucune erreur dans la console »**.
3. Regarde les images de `captures/` pour vérifier que rien n'a bougé.

## Publication
À chaque mise à jour de la branche `main`, GitHub lance les tests puis publie le jeu
(`.github/workflows/publier.yml`) sur : https://danielrosalopes2007-star.github.io/Confitures-/
