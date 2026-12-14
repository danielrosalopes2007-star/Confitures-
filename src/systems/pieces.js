/* =====================================================================
   PIÈCES : gains, étoiles, bonus de la confiturerie, achats
   Fonctions pures : elles reçoivent la sauvegarde en paramètre.
   ===================================================================== */
import { CONFIG } from "../config.js";

// bonus cumulés des éléments construits
export function perks(save){
  const p = { coinBonus: 0, extraMoves: 0, daily: 0, extraJar: 0 };
  for (const it of CONFIG.shop.items) if (save.built.includes(it.id)) for (const k in it.effect) p[k] += it.effect[k];
  return p;
}

// récompense d'un niveau gagné. optimum = minimum du solveur (ou 0 si inconnu)
export function winReward({ idx, movesLeft, movesStart, optimum, coinBonus = 0 }){
  const C = CONFIG.coins, left = movesLeft, total = movesStart;
  const opt = optimum > 0 ? optimum : total;
  const spare = Math.max(1, total - opt);
  const stars = left <= 0 ? 1 : (left >= Math.ceil(spare/2) ? 3 : 2);
  const base = C.base + idx*C.perLevel, bonus = left*C.perMoveLeft;
  const gain = Math.round((base + bonus) * (1 + coinBonus)), shop = gain - base - bonus;
  return { stars, base, bonus, left, shop, gain };
}

// enregistre une victoire dans la sauvegarde
export function applyWin(save, idx, reward){
  save.coins += reward.gain;
  save.stars[idx] = Math.max(save.stars[idx]||0, reward.stars);
  save.unlocked = Math.max(save.unlocked, Math.min(CONFIG.levels.length, idx + 2));
}

/* ---------- bonus du jour ---------- */
export const todayKey = (d = new Date()) => d.getFullYear() + "-" + (d.getMonth()+1) + "-" + d.getDate();
export const dailyReady = (save, day = todayKey()) => perks(save).daily > 0 && save.lastDaily !== day;
// renvoie le montant gagné (0 si pas disponible)
export function claimDaily(save, day = todayKey()){
  if (!dailyReady(save, day)) return 0;
  const amount = perks(save).daily;
  save.coins += amount; save.lastDaily = day;
  return amount;
}

/* ---------- construire un élément ---------- */
const lower = name => name.replace(/^L'/, "l'").replace(/^Le /, "le ").replace(/^La /, "la ");
// renvoie { ok: true } ou { ok: false, message }
export function buildItem(save, i){
  const items = CONFIG.shop.items, it = items[i];
  if (save.built.includes(it.id)) return { ok: false, message: "" };
  if (i > 0 && !save.built.includes(items[i-1].id)) return { ok: false, message: `Construis d'abord ${lower(items[i-1].name)}.` };
  if (save.coins < it.price) return { ok: false, message: `Il te manque ${it.price - save.coins} pièces. Gagne des niveaux pour en avoir plus !` };
  save.coins -= it.price; save.built.push(it.id);
  return { ok: true, message: `${it.name} est construit${it.id === "etagere" || it.id === "terrasse" || it.id === "marmite" || it.id === "enseigne" ? "e" : ""} ! ${it.bonus}.` };
}

/* ---------- styles (purement visuels) ---------- */
export const styleList = id => CONFIG.shop.styles[id];
export const owns = (save, id, sid) => { const st = styleList(id).find(s => s.id === sid); return !!st && (st.price === 0 || (save.owned[id] || []).includes(sid)); };
export function styleOf(save, id){ const sid = save.styles && save.styles[id]; return sid && owns(save, id, sid) ? sid : styleList(id)[0].id; }
// choisit (et achète si besoin) le style k de l'élément id
// renvoie { ok, bought, message }
export function pickStyle(save, id, k){
  const st = styleList(id)[k];
  let bought = false, message;
  if (!owns(save, id, st.id)){
    if (save.coins < st.price) return { ok: false, bought, message: `Il te manque ${st.price - save.coins} pièces pour le style « ${st.name} ».` };
    save.coins -= st.price; (save.owned[id] = save.owned[id] || []).push(st.id);
    bought = true; message = `Style « ${st.name} » acheté et mis en place !`;
  } else message = `Style « ${st.name} » mis en place.`;
  save.styles[id] = st.id;
  return { ok: true, bought, message };
}
