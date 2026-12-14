/* =====================================================================
   DÉMARRAGE DU JEU (Phaser 3)
   Le canvas fait la taille de l'écran × la densité de pixels (DPR),
   pour rester net sur l'iPad, puis il est réduit à la taille de l'écran.
   ===================================================================== */
import Phaser from "phaser";
import { CONFIG } from "./config.js";
import { W, H, DPR, buttons, setSize, clearBgCache } from "./dessin/ecran.js";
import { verifyAll } from "./systems/niveaux.js";
import { debloquer, etat, sonsPrets, enregistrer, nomsDesSons } from "./sons/sons.js";
import { Menu } from "./scenes/Menu.js";
import { Carte } from "./scenes/Carte.js";
import { Niveau, jarCenters } from "./scenes/Niveau.js";
import { Confiturerie } from "./scenes/Confiturerie.js";

const mesure = () => ({ w: window.innerWidth, h: window.innerHeight, dpr: Math.min(window.devicePixelRatio || 1, 3) });
let m = mesure();
setSize(m.w, m.h, m.dpr);
const largeur = () => Math.round(W*DPR), hauteur = () => Math.round(H*DPR);

const game = new Phaser.Game({
  type: Phaser.CANVAS,              // dessin en canvas 2D, comme le prototype
  parent: "jeu",
  backgroundColor: CONFIG.colors.wall,
  banner: false,
  audio: { noAudio: true },        // les sons sont faits par src/sons/sons.js
  scale: { mode: Phaser.Scale.NONE, width: largeur(), height: hauteur(), zoom: 1 / DPR },
  scene: [Menu, Carte, Niveau, Confiturerie]
});

window.addEventListener("resize", () => {
  m = mesure();
  setSize(m.w, m.h, m.dpr);
  game.textures.get("ecran").setSize(largeur(), hauteur());
  game.scale.resize(largeur(), hauteur());
  game.scale.setZoom(1 / DPR);
});
document.addEventListener("gesturestart", e => e.preventDefault());
// le son ne peut démarrer qu'après un toucher (règle de Safari et des navigateurs)
for (const ev of ["pointerdown", "touchend", "keydown"]) document.addEventListener(ev, debloquer, { passive: true });
// on demande la police tout de suite, puis on redessine les décors quand elle est prête
if (document.fonts){
  Promise.all([500, 600, 700].map(w => document.fonts.load(`${w} 20px Fredoka`))).catch(() => {}).then(() => document.fonts.ready).then(() => { clearBgCache(); });
}

// petits accès pour les tests automatiques
window.__game = game;
window.__tap = id => { const b = buttons.find(b => b.id === id); if (b) b.onTap(); return !!b; };
window.__jarCenters = jarCenters;
window.__son = etat;
window.__sonsPrets = sonsPrets;
window.__enregistrerSons = (noms = nomsDesSons(), duree) => enregistrer(noms, duree);
window.__scene = () => game.scene.getScenes(true).map(s => s.scene.key)[0];

verifyAll();
