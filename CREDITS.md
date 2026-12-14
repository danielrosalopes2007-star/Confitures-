# Crédits

## Jeu
- **Confitures** : idée, réglages et prototype par l'auteur du dépôt.
- Tous les dessins (fruits, bocaux, décor, confiturerie) sont faits en code dans `src/dessin/`, sans image externe.

## Outils et ressources utilisés
| Quoi | Rôle | Licence |
|---|---|---|
| [Phaser 3](https://phaser.io) | moteur du jeu (écrans, temps, toucher) | MIT |
| [Fredoka](https://github.com/hafontia/Fredoka-One) (via Fontsource) | police d'écriture, dans `assets/fonts/` | SIL Open Font License 1.1 (`assets/fonts/OFL.txt`) |
| [Vite](https://vite.dev) | prépare le jeu pour le web | MIT |
| [Vitest](https://vitest.dev) | tests automatiques | MIT |
| [Playwright](https://playwright.dev) | captures d'écran de vérification | Apache 2.0 |

## Sons (dossier `assets/sons/`)
Tous les sons viennent du **SFX Kit by Wyzowl** (https://github.com/wyzowl/sfx-kit), par le paquet npm `@fastmotion/sfx` 0.6.0.
Licence **CC0 1.0** (domaine public : utilisation libre, même commerciale, sans obligation de citer) : `assets/sons/LICENCE-CC0.txt`.
Convertis en MP3 (mono, 96 kb/s), sans autre modification.

| Fichier du jeu | Son d'origine |
|---|---|
| clic.mp3 | click-tap-soft |
| prendre.mp3 | pop-small-in |
| poser.mp3 | pop-small-out |
| verre.mp3 | foley-glass-touch |
| refus.mp3 | notification-failure-knock |
| confiture.mp3 | transform-fill |
| piece.mp3 | money-coin-stack |
| construire.mp3 | notification-success-sparkle |
| gagne.mp3 | notification-success-warm |
| confettis.mp3 | celebration-confetti |
| perdu.mp3 | notification-failure-minor |

Si tu ajoutes une image, un son ou une musique, ajoute une ligne ici avec sa source et sa licence.
