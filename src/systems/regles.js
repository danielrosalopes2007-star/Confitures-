/* =====================================================================
   RÈGLES DU TRI
   Un bocal = une chaîne de lettres, fruits du bas vers le haut ("mmf").
   ===================================================================== */
import { CONFIG } from "../config.js";

export const CAP = CONFIG.capacity;

// un bocal plein d'un seul fruit devient une confiture (fermée)
export const isJam = s => s.length === CAP && s.split("").every(ch => ch === s[0]);

// nombre de confitures par fruit ("*" = toutes)
export function jamCounts(jars){ const c = {"*":0}; for (const s of jars) if (isJam(s)) { c[s[0]] = (c[s[0]]||0)+1; c["*"]++; } return c; }

// l'objectif est-il atteint ?
export function goalMet(jars, goal){ const c = jamCounts(jars); return goal.every(([f,n]) => (c[f]||0) >= n); }

// pourquoi un coup est refusé (null = coup permis)
export function moveError(jars, i, j){
  const a = jars[i], b = jars[j];
  if (!a.length) return "Ce bocal est vide.";
  if (isJam(a) || isJam(b)) return "Cette confiture est fermée !";
  if (b.length >= CAP) return "Ce bocal est plein.";
  if (b.length && b[b.length-1] !== a[a.length-1]) return "Il faut le même fruit dessus, ou un bocal vide.";
  return null;
}

// tous les coups permis [de, vers]
export function legalMoves(jars){
  const out = [];
  for (let i = 0; i < jars.length; i++) for (let j = 0; j < jars.length; j++)
    if (i !== j && !moveError(jars, i, j)) out.push([i, j]);
  return out;
}

// joue un coup (sans vérifier) et renvoie les nouveaux bocaux
export function applyMove(jars, i, j){
  const n = jars.slice(); n[j] += n[i].slice(-1); n[i] = n[i].slice(0,-1);
  return n;
}
