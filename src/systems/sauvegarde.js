/* =====================================================================
   SAUVEGARDE (pièces, niveau atteint, étoiles, confiturerie)
   Gardée dans le navigateur (localStorage), sous CONFIG.saveKey.
   ===================================================================== */
import { CONFIG } from "../config.js";

export const freshSave = () => ({ coins: 0, unlocked: 1, stars: [], built: [], lastDaily: "", styles: {}, owned: {}, sound: true, music: true });

const defaultStorage = () => (typeof localStorage !== "undefined" ? localStorage : null);

// lit la sauvegarde ; si elle est absente ou abîmée, on repart de zéro
export function loadSave(storage = defaultStorage()){
  let save = freshSave();
  try { const s = JSON.parse(storage.getItem(CONFIG.saveKey)); if (s && typeof s.coins === "number") save = Object.assign(save, s); } catch(e){}
  if (!Array.isArray(save.built)) save.built = [];
  if (!save.styles || typeof save.styles !== "object") save.styles = {};
  if (!save.owned || typeof save.owned !== "object") save.owned = {};
  if (typeof save.sound !== "boolean") save.sound = true;
  if (typeof save.music !== "boolean") save.music = true;
  return save;
}

export function writeSave(save, storage = defaultStorage()){ try { storage.setItem(CONFIG.saveKey, JSON.stringify(save)); } catch(e){} }

/* La sauvegarde du jeu en cours (partagée par tous les écrans). */
export let save = loadSave();
export function persist(){ writeSave(save); }
export function resetSave(){ save = freshSave(); persist(); }
