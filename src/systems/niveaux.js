/* =====================================================================
   NIVEAUX : coups donnés, solveur, vérification, textes d'objectif
   ===================================================================== */
import { CONFIG } from "../config.js";
import { goalMet, legalMoves, applyMove, jamCounts } from "./regles.js";

// coups donnés pour le niveau i (sans les bonus de la confiturerie)
export const movesOf = i => Math.ceil(CONFIG.levels[i].moves * CONFIG.difficulty.movesMultiplier);

// "niveau difficile" (pour le bocal bonus de la terrasse)
export const isHard = i => !CONFIG.levels[i].rest && i + 1 >= CONFIG.shop.hardLevelFrom;

// recherche en largeur du nombre minimal de coups (-1 = impossible en maxDepth coups)
export function solveLevel(start, goal, maxDepth){
  const key = js => js.slice().sort().join("|");
  if (goalMet(start, goal)) return 0;
  let frontier = [start]; const seen = new Set([key(start)]);
  for (let d = 1; d <= maxDepth; d++){
    const next = [];
    for (const js of frontier) for (const [i,j] of legalMoves(js)){
      const n = applyMove(js, i, j);
      const k = key(n); if (seen.has(k)) continue; seen.add(k);
      if (goalMet(n, goal)) return d;
      next.push(n);
    }
    if (!next.length) return -1;
    frontier = next;
  }
  return -1;
}

// minimum de coups du niveau i, et s'il est faisable avec les coups donnés
export function checkLevel(i){
  const L = CONFIG.levels[i], min = solveLevel(L.jars, L.goal, movesOf(i));
  return { min, feasible: min > 0 && min <= movesOf(i) };
}

// résultats du solveur, remplis au chargement (verified[i] = minimum de coups)
export const verified = [];
// vérifie tous les niveaux, un par un pour ne pas bloquer l'écran
export function verifyAll(i = 0){
  if (i >= CONFIG.levels.length){
    console.table(CONFIG.levels.map((L,k)=>({niveau:k+1, repos:!!L.rest, coups:movesOf(k), minimum:verified[k], faisable:verified[k]>0 && verified[k]<=movesOf(k)})));
    return;
  }
  verified[i] = checkLevel(i).min;
  setTimeout(() => verifyAll(i+1), 0);
}

/* ---------- pages de la carte ---------- */
export const pageCount = (nLevels, perPage) => Math.max(1, Math.ceil(nLevels / perPage));
export const pageOf = (idx, perPage) => Math.floor(Math.max(0, idx) / perPage);

/* ---------- textes ---------- */
export const de = w => (/^[aeiouy]/i.test(w) ? "d'" : "de ") + w;
export function goalText(goal){
  const parts = goal.map(([f,n], k) => {
    if (f === "*") return n + (n>1 ? " confitures" : " confiture") + " de n'importe quel fruit";
    const F = CONFIG.fruits[f];
    return k === 0 ? `${n} ${n>1?"confitures":"confiture"} ${de(F.plural)}` : `${n} ${de(F.plural)}`;
  });
  return "Fais " + parts.join(" et ");
}
export function missingText(jars, goal){
  const c = jamCounts(jars);
  return goal.filter(([f,n]) => (c[f]||0) < n).map(([f,n]) => {
    const miss = n - (c[f]||0);
    const what = f === "*" ? "" : " " + de(CONFIG.fruits[f].plural);
    return `${miss} ${miss>1?"confitures":"confiture"}${what}`;
  }).join(" et ");
}
