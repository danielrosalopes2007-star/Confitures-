/* =====================================================================
   SONS : vrais enregistrements (licence CC0), dans assets/sons/
   Verre, bulles, remplissage, pièces, marimba… joués doucement,
   avec un petit écho de pièce. Volumes dans CONFIG.sound.
   Sur iPad, le son ne peut démarrer qu'après un premier toucher :
   debloquer() est appelé à chaque toucher (voir main.js).
   Attention : si l'iPad est en mode silencieux, Safari peut couper le son.
   ===================================================================== */
import { CONFIG } from "../config.js";
import { save } from "../systems/sauvegarde.js";

// adresses des fichiers son (Vite les ajoute au jeu publié)
const FICHIERS = Object.fromEntries(Object.entries(
  import.meta.glob("../../assets/sons/*.mp3", { eager: true, query: "?url", import: "default" })
).map(([chemin, url]) => [chemin.split("/").pop().replace(".mp3", ""), url]));

let ac = null, G = null;            // contexte audio et ses branchements
const tampons = {};                 // sons déjà décodés, par nom
let chargement = null;

function graphe(c){
  const sortie = c.createDynamicsCompressor();          // évite tout son trop fort
  sortie.threshold.value = -20; sortie.ratio.value = 3; sortie.connect(c.destination);
  const fx = c.createGain(); fx.connect(sortie);
  // petit écho de pièce (réponse fabriquée : un souffle qui s'éteint)
  if (CONFIG.sound.reverb > 0){
    const echo = c.createConvolver(), long = Math.floor(c.sampleRate * 1.6), ir = c.createBuffer(2, long, c.sampleRate);
    for (let ch = 0; ch < 2; ch++){ const d = ir.getChannelData(ch); for (let i = 0; i < long; i++) d[i] = (Math.random()*2 - 1) * Math.pow(1 - i/long, 4); }
    echo.buffer = ir;
    const humide = c.createGain(); humide.gain.value = CONFIG.sound.reverb;
    fx.connect(echo); echo.connect(humide); humide.connect(sortie);
  }
  return { c, fx };
}

// décode un fichier son (les deux façons, pour les vieux Safari)
const decoder = (c, data) => new Promise((ok, ko) => { const p = c.decodeAudioData(data, ok, ko); if (p && p.then) p.then(ok, ko); });
function charger(c, cible){
  return Promise.all(Object.entries(FICHIERS).map(([nom, url]) =>
    fetch(url).then(r => r.arrayBuffer()).then(d => decoder(c, d)).then(b => { cible[nom] = b; }).catch(() => {})));
}

function init(){
  if (ac) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  try { ac = new AC(); } catch(e){ return false; }
  G = graphe(ac);
  appliquerReglages();
  chargement = charger(ac, tampons);
  document.addEventListener("visibilitychange", () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (ac.state !== "running") ac.resume().catch(() => {}); });
  return true;
}

// à appeler pendant un toucher : autorise le son (règle des navigateurs)
export function debloquer(){
  if (!init()) return;
  if (ac.state !== "running" && !document.hidden) ac.resume().catch(() => {});
}

// état du son, pour les tests : "aucun", "suspended" ou "running"
export const etat = () => ac ? ac.state : "aucun";
// nombre de sons prêts, pour les tests
export const sonsPrets = () => Object.keys(tampons).length;

export function appliquerReglages(){
  if (!ac) return;
  G.fx.gain.value = save.sound ? CONFIG.sound.effects : 0;
}

// joue un enregistrement ; vitesse > 1 = un peu plus aigu
function lire(t, nom, vitesse = 1, volume = 1){
  const b = G.tampons ? G.tampons[nom] : tampons[nom];
  if (!b) return;
  const s = G.c.createBufferSource(), g = G.c.createGain();
  const v = CONFIG.sound.variation;
  s.buffer = b; s.playbackRate.value = vitesse * (1 + (Math.random()*2 - 1) * v);
  g.gain.value = (CONFIG.sound.volumes[nom] ?? 1) * volume;
  s.connect(g); g.connect(G.fx); s.start(t);
}

/* ---------- ce qu'on entend à chaque moment du jeu ---------- */
const SONS = {
  clic:       t => lire(t, "clic"),
  prendre:    t => lire(t, "prendre"),
  poser:      t => lire(t, "poser"),
  pop:        (t, h = 1) => lire(t, "verre", 0.9 + h*0.05),     // tintement du bocal, plus aigu quand il se remplit
  refus:      t => lire(t, "refus"),
  confiture:  t => lire(t + 0.05, "confiture"),
  piece:      t => lire(t, "piece"),
  construire: t => { lire(t, "construire"); lire(t + 0.1, "confettis"); },
  gagne:      t => { lire(t, "gagne"); lire(t + 0.15, "confettis"); },
  perdu:      t => lire(t, "perdu"),
};

// joue un son par son nom (ne fait rien si le son est coupé ou pas encore autorisé)
export function jouer(nom, ...args){
  if (!ac || !save.sound || ac.state !== "running" || !SONS[nom]) return;
  SONS[nom](ac.currentTime + 0.005, ...args);
}

/* ---------- pour les tests : enregistre des sons dans un tampon (sans les jouer) ---------- */
export async function enregistrer(noms, duree = 1.2){
  const garde = G, rate = 44100;
  const off = new OfflineAudioContext(2, Math.ceil(rate * (noms.length * duree + 1)), rate);
  G = graphe(off); G.fx.gain.value = CONFIG.sound.effects; G.tampons = {};
  await charger(off, G.tampons);
  noms.forEach((n, k) => SONS[n](0.1 + k * duree, 3));
  const buf = await off.startRendering();
  G = garde;
  return Array.from(buf.getChannelData(0));
}
export const nomsDesSons = () => Object.keys(SONS);
