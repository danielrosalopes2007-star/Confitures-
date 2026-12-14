/* =====================================================================
   OUTIL : fabrique de nouveaux niveaux (on ne le lance qu'à la main)
     node outils/generer-niveaux.mjs 11 50
   Il affiche des lignes à recopier dans CONFIG.levels (src/config.js).
   Chaque niveau proposé est vérifié par le solveur : il est faisable,
   et son nombre minimal de coups suit une difficulté qui monte doucement.
   Même graine = mêmes niveaux (le hasard est "rejouable").
   ===================================================================== */
import { CONFIG } from "../src/config.js";
import { isJam, goalMet } from "../src/systems/regles.js";
import { solveLevel } from "../src/systems/niveaux.js";

const [from = 11, to = 50, seed = 2026] = process.argv.slice(2).map(Number);
const CAP = CONFIG.capacity;

// petit générateur de hasard avec graine
let s = seed >>> 0;
const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const pick = a => a[Math.floor(rnd() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const ORDRE = ["f", "m", "c", "o", "k", "r"];   // fruits, des plus anciens aux plus récents

// difficulté voulue pour le niveau n (numéro à partir de 1)
function cible(n) {
  const rest = n % 4 === 0;                        // 1 niveau sur 4 = repos (comme 4 et 8)
  const t = Math.min(1, (n - 11) / 39);            // 0 au niveau 11, 1 au niveau 50
  if (rest) return { rest, jars: 5, types: 3 + Math.round(t), fruits: [10, 13], min: [6, 9], marge: 4, goals: 1 };
  const jars = n < 26 ? 5 : 6;
  const types = Math.min(6, 4 + Math.floor(t * 2.99));
  const lo = Math.round(12 + t * 10);              // 12 → 22 coups minimum
  return { rest, jars, types, fruits: [15 + Math.round(t * 4), 18 + Math.round(t * 5)], min: [lo, lo + 2],
           marge: n < 30 ? 2 : 1, goals: t < .3 ? 1 : t < .7 ? 1 + (n % 2) : 2 };
}

// objectifs, à tour de rôle (n = numéro du niveau)
function objectif(n, c, types) {
  const f = shuffle(types.slice());
  const simples = [[[f[0], 1]], [[f[0], 2]], [[f[0], 1]], [["*", 2]]];
  const doubles = [[[f[0], 1], [f[1], 1]], [["*", 3]], [[f[0], 2], [f[1], 1]], [[f[0], 1], [f[1], 1]]];
  return (c.goals === 1 ? simples : doubles)[n % 4];
}

function essai(n, c) {
  const types = shuffle(ORDRE.slice(0, c.types).slice());
  const goal = objectif(n, c, types);
  const total = c.fruits[0] + Math.floor(rnd() * (c.fruits[1] - c.fruits[0] + 1));
  if (total > c.jars * CAP - 3) return null;       // garder au moins 3 places libres
  // fruits : assez pour l'objectif, le reste au hasard
  const sac = [];
  const need = {};
  for (const [f, n] of goal) if (f !== "*") need[f] = (need[f] || 0) + n * CAP;
  for (const f in need) for (let k = 0; k < need[f]; k++) sac.push(f);
  while (sac.length < total) sac.push(pick(types));
  shuffle(sac);
  const jars = Array.from({ length: c.jars }, () => "");
  for (const f of sac) {
    const libres = jars.map((j, i) => i).filter(i => jars[i].length < CAP);
    jars[pick(libres)] += f;
  }
  if (jars.some(isJam) || goalMet(jars, goal)) return null;
  // chaque sorte de fruit prévue est bien là, au moins 2 fois
  for (const f of types) if (sac.filter(x => x === f).length < 2) return null;
  const min = solveLevel(jars, goal, c.min[1] + 3);
  if (min < 1) return null;
  return { jars, goal, moves: min + c.marge, min, rest: c.rest };
}

for (let n = from; n <= to; n++) {
  const c = cible(n);
  // garde le candidat le plus proche de la difficulté voulue
  let L = null;
  const ecart = x => x.min < c.min[0] ? c.min[0] - x.min : x.min > c.min[1] ? x.min - c.min[1] : 0;
  // si un objectif ne donne rien, on essaie le type d'objectif suivant
  for (let k = 0; k < 90000; k++) {
    const x = essai(n + Math.floor(k / 30000), c);
    if (x && (!L || ecart(x) < ecart(L))) L = x;
    if (L && ecart(L) === 0) break;
  }
  if (!L) { console.error(`niveau ${n} : rien trouvé, change la graine`); continue; }
  const jars = "[" + L.jars.map(j => JSON.stringify(j)).join(",") + "],";
  const goal = "[" + L.goal.map(([f, q]) => `["${f}",${q}]`).join(",") + "],";
  console.log(`    { jars: ${jars.padEnd(42)} goal: ${goal.padEnd(18)} moves: ${String(L.moves).padEnd(2)}${L.rest ? ", rest: true" : ""} },   // ${n} (minimum ${L.min})`);
}
