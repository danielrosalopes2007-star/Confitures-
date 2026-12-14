/* =====================================================================
   SONS : ambiance ASMR / lo-fi chill, fabriquée en code (Web Audio)
   Aucun fichier audio : chaque son est synthétisé.
   Tout passe par un filtre qui adoucit les aigus et un petit écho de pièce.
   Sur iPad, le son ne peut démarrer qu'après un premier toucher :
   debloquer() est appelé à chaque toucher (voir main.js).
   Attention : si l'iPad est en mode silencieux, Safari peut couper le son.
   ===================================================================== */
import { CONFIG } from "../config.js";
import { save } from "../systems/sauvegarde.js";

let ac = null, G = null;                 // contexte audio et ses branchements
let musicTimer = null, nextNote = 0, step = 0;

const note = n => 440 * Math.pow(2, (n - 69) / 12);   // numéro de note (60 = do) → fréquence

/* ---------- branchements : bruitages + musique → douceur → écho → sortie ---------- */
function graphe(c){
  const S = CONFIG.sound;
  const sortie = c.createDynamicsCompressor();          // évite tout son trop fort
  sortie.threshold.value = -18; sortie.ratio.value = 3; sortie.connect(c.destination);
  const doux = c.createBiquadFilter(); doux.type = "lowpass"; doux.frequency.value = S.softness; doux.Q.value = 0.5;
  doux.connect(sortie);
  // écho de pièce : réponse fabriquée (bruit qui s'éteint)
  const echo = c.createConvolver(), long = Math.floor(c.sampleRate * 2.4);
  const ir = c.createBuffer(2, long, c.sampleRate);
  for (let ch = 0; ch < 2; ch++){ const d = ir.getChannelData(ch); for (let i = 0; i < long; i++) d[i] = (Math.random()*2 - 1) * Math.pow(1 - i/long, 3.2); }
  echo.buffer = ir;
  const humide = c.createGain(); humide.gain.value = S.reverb; echo.connect(humide); humide.connect(sortie);
  const fx = c.createGain(), mus = c.createGain();
  for (const g of [fx, mus]){ g.connect(doux); g.connect(echo); }
  // la musique est encore un peu plus feutrée
  const musDoux = c.createBiquadFilter(); musDoux.type = "lowpass"; musDoux.frequency.value = 2400; musDoux.connect(mus);
  // bruit blanc (1 s), pour les souffles, la confiture et le vinyle
  const bruit = c.createBuffer(1, c.sampleRate, c.sampleRate), b = bruit.getChannelData(0);
  for (let i = 0; i < b.length; i++) b[i] = Math.random()*2 - 1;
  return { c, fx, mus, musDoux, bruit, vinyle: null };
}

function init(){
  if (ac) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  try { ac = new AC(); } catch(e){ return false; }
  G = graphe(ac);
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
  G.fx.gain.value = save.sound ? CONFIG.sound.effects : 0;
  G.mus.gain.value = save.music ? CONFIG.sound.music : 0;
  if (save.music) demarrerMusique(); else arreterMusique();
}

/* ---------- briques de base ---------- */
// enveloppe douce : monte en "a" secondes, s'éteint en "d" secondes
function env(t, vol, a, d){
  const g = G.c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  return g;
}
// son pur (sinus ou triangle) qui peut glisser d'une fréquence à l'autre
function ton(t, f1, f2, a, d, vol, type = "sine", dest = G.fx){
  const o = G.c.createOscillator(), g = env(t, vol, a, d);
  o.type = type; o.frequency.setValueAtTime(f1, t);
  if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + a + d);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + a + d + 0.05);
}
// souffle : bruit filtré dont le filtre glisse de f1 à f2
function souffle(t, f1, f2, a, d, vol, q = 1.2, type = "bandpass", dest = G.fx){
  const s = G.c.createBufferSource(), f = G.c.createBiquadFilter(), g = env(t, vol, a, d);
  s.buffer = G.bruit; s.loop = true;
  f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + a + d);
  s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random()*0.5); s.stop(t + a + d + 0.05);
}
// tintement de verre : un son pur + une harmonique "inharmonique" très légère
function verre(t, f, vol, d = 0.6, dest = G.fx){
  ton(t, f, f, 0.004, d, vol, "sine", dest);
  ton(t, f * 2.76, f * 2.76, 0.002, d * 0.35, vol * 0.18, "sine", dest);
}
// note de piano électrique (doux, chaud, un peu désaccordé)
function piano(t, n, d, vol, dest = G.musDoux){
  const f = note(n);
  ton(t, f, f, 0.015, d, vol, "sine", dest);
  ton(t, f * 1.003, f * 1.003, 0.015, d * 0.9, vol * 0.5, "triangle", dest);
  ton(t, f * 2, f * 2, 0.005, d * 0.25, vol * 0.12, "sine", dest);
}

/* ---------- les bruitages ---------- */
const SONS = {
  clic:       t => souffle(t, 2600, 2200, 0.002, 0.035, 0.16, 3),                         // petit tic feutré
  prendre:    t => souffle(t, 500, 1400, 0.05, 0.16, 0.18, 1.4),                          // souffle qui monte
  poser:      t => souffle(t, 1300, 450, 0.03, 0.16, 0.14, 1.4),                          // souffle qui descend
  pop:        (t, h = 1) => { verre(t, 1050 + h*110, 0.16, 0.55); ton(t, 220, 140, 0.003, 0.06, 0.12); },  // "tink" dans le bocal
  refus:      t => { ton(t, 330, 300, 0.02, 0.16, 0.08); ton(t + 0.12, 294, 262, 0.02, 0.22, 0.07); },      // "hm-hm" très doux
  confiture:  t => { souffle(t, 250, 900, 0.18, 0.45, 0.10, 0.9, "lowpass");                // confiture moelleuse
                     [79, 83, 86, 90].forEach((n, k) => verre(t + 0.25 + k*0.11, note(n), 0.07, 1.2)); },
  piece:      t => { verre(t, note(88), 0.07, 0.8); verre(t + 0.09, note(95), 0.05, 1.0); },
  construire: t => { souffle(t, 300, 1200, 0.25, 0.4, 0.06, 0.8, "lowpass");
                     [65, 69, 72, 76, 79].forEach((n, k) => verre(t + 0.15 + k*0.12, note(n + 12), 0.06, 1.3)); },
  gagne:      t => { [53, 60, 64, 67, 71, 74].forEach((n, k) => piano(t + k*0.045, n, 2.4, 0.07, G.fx));   // accord qui s'ouvre
                     [84, 88, 91].forEach((n, k) => verre(t + 0.5 + k*0.16, note(n), 0.05, 1.4)); },
  perdu:      t => [64, 60, 57].forEach((n, k) => piano(t + k*0.28, n, 0.9, 0.06, G.fx)),
};

// joue un bruitage par son nom (ne fait rien si le son est coupé ou pas encore autorisé)
export function jouer(nom, ...args){
  if (!ac || !save.sound || ac.state !== "running" || !SONS[nom]) return;
  SONS[nom](ac.currentTime + 0.005, ...args);
}

/* ---------- la musique : boucle lo-fi (accords jazzy, batterie feutrée, vinyle) ---------- */
// 4 accords de 2 temps chacun... × 2 : fa maj7, mi m7, ré m7, do maj9
const ACCORDS = [[41, 52, 57, 60, 64], [40, 50, 55, 59, 62], [38, 50, 53, 57, 60], [36, 52, 55, 59, 62]];
// petite mélodie rare (une note de temps en temps), 16 doubles-croches par accord ; 0 = silence
const MELODIE = [
  0,0,0,0, 76,0,0,0, 0,0,74,0, 0,0,0,0,   0,0,0,0, 0,0,0,0, 71,0,0,0, 0,0,0,0,
  0,0,72,0, 0,0,0,0, 69,0,0,0, 0,0,0,0,   0,0,0,0, 67,0,0,0, 0,0,0,0, 0,0,0,0,
];
function batterie(t, k){
  const p = k % 16;
  if (p === 0 || p === 10) ton(t, 95, 45, 0.004, 0.22, 0.22, "sine", G.musDoux);            // grosse caisse feutrée
  if (p === 4 || p === 12) souffle(t, 1800, 1400, 0.004, 0.12, 0.05, 0.7, "bandpass", G.musDoux);  // caisse claire balai
  if (p % 2 === 1) souffle(t, 7000, 7000, 0.002, 0.03, 0.012, 1, "highpass", G.mus);        // charleston très léger
}
function planifierMusique(horizon = ac.currentTime + 0.3){
  const dc = 15 / CONFIG.sound.tempo;                    // une double-croche
  while (nextNote < horizon){
    const k = step % 64, acc = ACCORDS[Math.floor(k / 16) % 4];
    const swing = (k % 2) ? dc * 0.18 : 0;               // léger balancement
    const t = nextNote + swing;
    if (k % 16 === 0) acc.forEach((n, j) => piano(t + j*0.018, n, dc*15, j ? 0.05 : 0.07));
    if (k % 16 === 10) acc.slice(2).forEach((n, j) => piano(t + j*0.015, n, dc*5, 0.03));
    if (MELODIE[k]) piano(t, MELODIE[k], dc*7, 0.045);
    batterie(t, k);
    nextNote += dc; step++;
  }
}
// grésillement de vinyle : petits craquements + souffle très léger, en boucle
function vinyle(debut = 0){
  const c = G.c, len = c.sampleRate * 4, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++){ d[i] = (Math.random()*2 - 1) * 0.015; if (Math.random() < 0.00025) d[i] += (Math.random()*2 - 1) * 0.5; }
  const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
  f.type = "bandpass"; f.frequency.value = 2500; f.Q.value = 0.6;
  s.buffer = buf; s.loop = true; g.gain.value = CONFIG.sound.crackle;
  s.connect(f); f.connect(g); g.connect(G.mus); s.start(debut);
  return s;
}
function demarrerMusique(){
  if (!ac || musicTimer) return;
  nextNote = ac.currentTime + 0.1; step = 0;
  if (CONFIG.sound.crackle > 0) G.vinyle = vinyle();
  musicTimer = setInterval(() => { if (ac.state === "running") planifierMusique(); else nextNote = ac.currentTime + 0.1; }, 100);
}
function arreterMusique(){
  clearInterval(musicTimer); musicTimer = null;
  if (G && G.vinyle){ try { G.vinyle.stop(); } catch(e){} G.vinyle = null; }
}

/* ---------- pour les tests : enregistre des sons dans un tampon (sans les jouer) ---------- */
export async function enregistrer(noms, duree = 1.2, musique = 0){
  const garde = [ac, G, nextNote, step], rate = 44100;
  const off = new OfflineAudioContext(2, Math.ceil(rate * (noms.length * duree + musique + 1)), rate);
  ac = off; G = graphe(off);
  G.fx.gain.value = CONFIG.sound.effects; G.mus.gain.value = CONFIG.sound.music;
  noms.forEach((n, k) => SONS[n](0.1 + k * duree, 3));
  if (musique){ nextNote = noms.length * duree + 0.3; step = 0; if (CONFIG.sound.crackle > 0) vinyle(nextNote); planifierMusique(nextNote + musique); }
  const buf = await off.startRendering();
  [ac, G, nextNote, step] = garde;
  return Array.from(buf.getChannelData(0));
}
export const nomsDesSons = () => Object.keys(SONS);
