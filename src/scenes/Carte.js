/* =====================================================================
   ÉCRAN : carte des niveaux
   ===================================================================== */
import { CONFIG } from "../config.js";
import { ctx, W, H, now, buttons, U, circle, rrect } from "../dessin/ecran.js";
import { orchardBg, clouds } from "../dessin/decor.js";
import { drawFruit } from "../dessin/fruits.js";
import { text, title, button, coinPill, star, soundButtons } from "../dessin/interface.js";
import { jouer } from "../sons/sons.js";
import { shopIcon } from "../dessin/boutique.js";
import { save, resetSave } from "../systems/sauvegarde.js";
import { dailyReady } from "../systems/pieces.js";
import { verified, movesOf, pageOf, pageCount } from "../systems/niveaux.js";
import { EcranScene } from "./EcranScene.js";

let resetArmed = 0;
let page = 0;   // page de la carte affichée
const pages = () => pageCount(CONFIG.levels.length, CONFIG.levelsPerPage);

export class Carte extends EcranScene {
  constructor(){ super("Carte"); }
  // à l'ouverture : la page du niveau à jouer
  demarrer(){ page = pageOf(save.unlocked - 1, CONFIG.levelsPerPage); }
  dessiner(){ drawMap(this); }
}

// les niveaux de la page affichée (i = numéro du niveau à partir de 0)
export function mapNodes(){
  const per = CONFIG.levelsPerPage, first = page*per, n = Math.min(per, CONFIG.levels.length - first);
  const u = U(), top = 190*u, bot = H - 190*u;
  const out = [];
  for (let k = 0; k < n; k++){ const i = first + k, t = k/(per-1); out.push({ i, x: W/2 + Math.sin(i*1.25) * Math.min(W*.3, 230), y: bot - t*(bot-top) }); }
  return out;
}
function drawMap(scene){
  const u = U(), C = CONFIG.colors;
  ctx.drawImage(orchardBg(), 0, 0, W, H);
  clouds();
  title("Confitures", W/2, 64*u, 48*u);
  text("Trie les fruits, remplis les bocaux", W/2, 108*u, 18*u, C.ink, "center", 600);
  coinPill(W - 16, 16, u*.9);
  soundButtons(u);
  if (pages() > 1){
    const lbl = `Verger ${page + 1} sur ${pages()}`;
    ctx.font = `700 ${15*u}px ${CONFIG.font}`; const lw = ctx.measureText(lbl).width + 28*u;
    ctx.fillStyle = "rgba(255,255,255,.85)"; rrect(ctx, W/2 - lw/2, 126*u, lw, 26*u, 13*u); ctx.fill();
    text(lbl, W/2, 139*u + 1, 15*u, C.ink, "center", 700);
  }
  const nodes = mapNodes();
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(90,140,110,.25)"; ctx.lineWidth = 26*u; ctx.beginPath(); nodes.forEach((p,i) => i ? ctx.lineTo(p.x,p.y+4) : ctx.moveTo(p.x,p.y+4)); ctx.stroke();
  ctx.strokeStyle = C.path; ctx.lineWidth = 22*u; ctx.beginPath(); nodes.forEach((p,i) => i ? ctx.lineTo(p.x,p.y) : ctx.moveTo(p.x,p.y)); ctx.stroke();
  ctx.strokeStyle = "#ffd0de"; ctx.lineWidth = 4*u; ctx.setLineDash([2*u,14*u]); ctx.stroke(); ctx.setLineDash([]);
  nodes.forEach(p => {
    const i = p.i;
    const L = CONFIG.levels[i], open = i < save.unlocked, cur = i === save.unlocked-1;
    const R = 30*u*(cur ? 1+Math.sin(now*4)*.06 : 1);
    ctx.fillStyle = "rgba(60,120,90,.22)"; ctx.beginPath(); ctx.ellipse(p.x, p.y+R*.85, R*.9, R*.25, 0,0,Math.PI*2); ctx.fill();
    const ring = !open ? C.locked : L.rest ? C.rest : C.accent;
    circle(ctx,p.x,p.y,R); ctx.fillStyle = ring; ctx.fill();
    const ig = ctx.createRadialGradient(p.x-R*.3,p.y-R*.3,0,p.x,p.y,R); ig.addColorStop(0,"#ffffff"); ig.addColorStop(1, open ? "#fff0f5" : "#ece4ea");
    circle(ctx,p.x,p.y,R*.8); ctx.fillStyle = ig; ctx.fill();
    if (open){
      text(String(i+1), p.x, p.y+2*u, 26*u, C.ink, "center", 700);
      const st = save.stars[i] || 0;
      for (let k=0;k<3;k++) star(p.x + (k-1)*17*u, p.y + R + 10*u - (k===1?3*u:0), 8*u, k < st);
      const gf = L.goal[0][0]; if (gf !== "*") drawFruit(gf, p.x + R*.85, p.y - R*.75, 11*u, 1, 1, false);
    } else {
      ctx.strokeStyle = "#a897a6"; ctx.lineWidth = 4*u; ctx.beginPath(); ctx.arc(p.x, p.y-4*u, 8*u, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = "#a897a6"; rrect(ctx, p.x-11*u, p.y-4*u, 22*u, 16*u, 4*u); ctx.fill();
    }
    if (L.rest){
      const tw = 52*u, tx = p.x - tw/2, ty = p.y + R + 21*u;
      ctx.fillStyle = C.rest; rrect(ctx, tx, ty, tw, 20*u, 10*u); ctx.fill();
      text("repos", tx + tw/2, ty + 10*u + 1, 13*u, "#ffffff", "center", 700);
    }
    if (verified[i] !== undefined && !(verified[i] > 0 && verified[i] <= movesOf(i))) text("!", p.x - R, p.y - R, 20*u, "#c00", "center", 700);
    if (open) buttons.push({ x: p.x-R*1.3, y: p.y-R*1.3, w: R*2.6, h: R*2.6, onTap: () => { jouer("clic"); scene.scene.start("Niveau", { idx: i }); }, id: "niveau-" + (i+1) });
  });
  const ok = verified.filter((v,i) => v > 0 && v <= movesOf(i)).length;
  const msg = verified.length < CONFIG.levels.length ? "Vérification des niveaux…" : `Niveaux vérifiés par le solveur : ${ok}/${CONFIG.levels.length} faisables`;
  const sbw = 230*u, sbx = W/2 - sbw/2, sby = H - 132*u;
  button("Ma confiturerie", sbx, sby, sbw, 50*u, () => scene.scene.start("Confiturerie"), { size: 21*u });
  buttons[buttons.length-1].id = "confiturerie";
  shopIcon(sbx + 30*u, sby + 25*u, 15*u);
  // flèches pour changer de page
  const ab = 46*u, ay = sby + 25*u - ab/2;
  if (page > 0){ button("‹", 14, ay, ab, ab, () => { page--; }, { bg: C.button2, fg: C.ink, size: 30*u }); buttons[buttons.length-1].id = "page-precedente"; }
  if (page < pages() - 1){ button("›", W - 14 - ab, ay, ab, ab, () => { page++; }, { bg: C.button2, fg: C.ink, size: 30*u }); buttons[buttons.length-1].id = "page-suivante"; }
  if (dailyReady(save)){ const bx = sbx + sbw - 8*u, by = sby + 4*u; circle(ctx, bx, by, 11*u); ctx.fillStyle = "#ff4d6d"; ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke(); text("!", bx, by + 1, 14*u, "#fff", "center", 700); }
  text(msg, W/2, H - 64*u, 14*u, "#3d7a62", "center", 600);
  const lbl = resetArmed > now ? "Touche encore pour effacer" : "Effacer la progression";
  ctx.font = `600 ${14*u}px ${CONFIG.font}`; const bw = ctx.measureText(lbl).width + 30*u;
  button(lbl, W/2 - bw/2, H - 48*u, bw, 30*u, () => {
    if (resetArmed > now){ resetSave(); resetArmed = 0; }
    else resetArmed = now + 2.5;
  }, { bg: "rgba(255,255,255,.75)", fg: "#3d7a62", size: 14*u, shade: "rgba(60,120,90,.2)" });
}
