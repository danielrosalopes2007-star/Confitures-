/* =====================================================================
   SONS : bruitages et musique, fabriqués en code (Web Audio)
   Aucun fichier audio : chaque son est une petite note synthétisée.
   Sur iPad, le son ne peut démarrer qu'après un premier toucher :
   debloquer() est appelé à chaque toucher (voir main.js).
   Attention : si l'iPad est en mode silencieux, Safari peut couper le son.
   ===================================================================== */
import { CONFIG } from "../config.js";
import { save } from "../systems/sauvegarde.js";

let ac = null, fx = null, mus = null;      // contexte audio, volume bruitages, volume musique
let musicTimer = null, nextNote = 0, step = 0;

const note = n => 440 * Math.pow(2, (n - 69) / 12);   // numéro de note (60 = do) → fréquence

function init(){
  if (ac) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  try { ac = new AC(); } catch(e){ return false; }
  const master = ac.createGain(); master.connect(ac.destination);
  fx = ac.createGain(); fx.connect(master);
  mus = ac.createGain(); mus.connect(master);
  appliquerReglages();
  document.addEventListener("visibilitychange", () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (ac.state !== "running") ac.resume().catch(() => {}); });
  return true;
}

// à appeler pendant un toucher : autorise le son (règle des navigateurs)
export function debloquer(){
  if (!init()) return;
  if (ac.state !== "running" && !document.hidden) ac.resume().catch(() => {});
  if (save.music) demarrerMusique();
}

// état du son, pour les tests : "aucun", "suspended" ou "running"
export const etat = () => ac ? ac.state : "aucun";

export function appliquerReglages(){
  if (!ac) return;
  fx.gain.value = save.sound ? CONFIG.sound.effects : 0;
  mus.gain.value = save.music ? CONFIG.sound.music : 0;
  if (save.music) demarrerMusique(); else arreterMusique();
}

/* ---------- briques de base ---------- */
// une note : forme d'onde, fréquence de départ → d'arrivée, durée, volume
function ton(t, f1, f2, dur, vol, type = "sine", dest = fx){
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f1, t);
  if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
}
// une note de boîte à musique (son pur + harmonique qui s'éteint vite)
function clochette(t, n, dur, vol, dest = fx){
  ton(t, note(n), note(n), dur, vol, "sine", dest);
  ton(t, note(n + 12), note(n + 12), dur * 0.4, vol * 0.25, "sine", dest);
}

/* ---------- les bruitages ---------- */
const SONS = {
  clic:       t => ton(t, 1300, 900, 0.05, 0.12, "triangle"),
  prendre:    t => ton(t, 520, 880, 0.09, 0.18, "triangle"),
  poser:      t => ton(t, 700, 480, 0.08, 0.14, "triangle"),
  pop:        (t, h = 0) => { ton(t, 620 + h*60, 260, 0.11, 0.32); ton(t, 1800, 1200, 0.03, 0.05, "triangle"); },
  refus:      t => { ton(t, 190, 150, 0.12, 0.2, "square"); ton(t + 0.11, 160, 120, 0.14, 0.16, "square"); },
  confiture:  t => [72, 76, 79, 84].forEach((n, k) => clochette(t + k*0.07, n, 0.5, 0.2)),
  piece:      t => { ton(t, note(83), note(83), 0.08, 0.14, "square"); ton(t + 0.08, note(88), note(88), 0.3, 0.14, "square"); },
  construire: t => { [60, 64, 67, 72, 76].forEach((n, k) => clochette(t + k*0.06, n, 0.45, 0.2)); SONS.piece(t + 0.35); },
  gagne:      t => { [72, 76, 79].forEach((n, k) => clochette(t + k*0.12, n, 0.3, 0.22)); [72, 76, 79, 84].forEach(n => clochette(t + 0.4, n, 1.2, 0.13)); },
  perdu:      t => [67, 64, 60].forEach((n, k) => ton(t + k*0.18, note(n), note(n) * 0.98, 0.32, 0.16, "triangle")),
};

// joue un bruitage par son nom (ne fait rien si le son est coupé ou pas encore autorisé)
export function jouer(nom, ...args){
  if (!ac || !save.sound || ac.state !== "running" || !SONS[nom]) return;
  SONS[nom](ac.currentTime + 0.005, ...args);
}

/* ---------- la musique : petite boucle douce (do majeur) ---------- */
// 4 accords (do, la mineur, fa, sol) × 8 croches ; 0 = silence
const ACCORDS = [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]];
const MELODIE = [
  76, 0, 79, 0, 76, 74, 72, 0,   72, 0, 76, 0, 74, 72, 69, 0,
  69, 72, 0, 77, 76, 0, 72, 0,   71, 0, 74, 0, 79, 0, 0, 0,
  76, 0, 79, 0, 84, 81, 79, 0,   72, 0, 76, 0, 74, 0, 72, 0,
  77, 76, 74, 0, 72, 0, 69, 0,   71, 74, 0, 79, 0, 0, 0, 0,
];
function planifierMusique(horizon = ac.currentTime + 0.3){
  const croche = 30 / CONFIG.sound.tempo;
  while (nextNote < horizon){
    const k = step % MELODIE.length, acc = ACCORDS[Math.floor(k / 8) % 4];
    if (k % 8 === 0) acc.forEach((n, j) => clochette(nextNote + j*0.02, n, croche*7, 0.12, mus));
    if (k % 8 === 4) clochette(nextNote, acc[0] + 12, croche*3, 0.08, mus);
    if (MELODIE[k]) clochette(nextNote, MELODIE[k], croche*2.5, 0.16, mus);
    nextNote += croche; step++;
  }
}
function demarrerMusique(){
  if (!ac || musicTimer) return;
  nextNote = ac.currentTime + 0.1; step = 0;
  musicTimer = setInterval(() => { if (ac.state === "running") planifierMusique(); else nextNote = ac.currentTime + 0.1; }, 100);
}
function arreterMusique(){ clearInterval(musicTimer); musicTimer = null; }

/* ---------- pour les tests : enregistre des sons dans un tampon (sans les jouer) ---------- */
export async function enregistrer(noms, duree = 1.2, musique = 0){
  const saved = [ac, fx, mus, nextNote, step], rate = 44100;
  const off = new OfflineAudioContext(1, Math.ceil(rate * (noms.length * duree + musique + 0.5)), rate);
  ac = off; fx = off.createGain(); fx.gain.value = CONFIG.sound.effects; fx.connect(off.destination);
  mus = off.createGain(); mus.gain.value = CONFIG.sound.music; mus.connect(off.destination);
  noms.forEach((n, k) => SONS[n](0.1 + k * duree, 3));
  if (musique){ nextNote = noms.length * duree + 0.3; step = 0; planifierMusique(nextNote + musique); }
  const buf = await off.startRendering();
  [ac, fx, mus, nextNote, step] = saved;
  return Array.from(buf.getChannelData(0));
}
export const nomsDesSons = () => Object.keys(SONS);
