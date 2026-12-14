/* =====================================================================
   ÉCRAN : Ma confiturerie (boutique à construire avec les pièces)
   ===================================================================== */
import { CONFIG } from "../config.js";
import { ctx, W, H, now, buttons, setButtons, U, rrect, rgba, easeOut } from "../dessin/ecran.js";
import { kitchenBg } from "../dessin/decor.js";
import { text, wrap, title, button, coin, coinPill, burstConfetti } from "../dessin/interface.js";
import { drawItem, paintWall, paintFloor, shopScene, slotBox, shopBg, sparkleBurst, styleOf } from "../dessin/boutique.js";
import { save, persist } from "../systems/sauvegarde.js";
import { perks, dailyReady, claimDaily, buildItem, styleList, owns, pickStyle } from "../systems/pieces.js";
import { EcranScene } from "./EcranScene.js";
import { jouer } from "../sons/sons.js";

const S = { anim: {}, toast: null, menu: null };

export class Confiturerie extends EcranScene {
  constructor(){ super("Confiturerie"); }
  dessiner(){ drawShop(this); }
}

const partName = id => id === "mur" ? "Les murs" : id === "sol" ? "Le sol" : CONFIG.shop.items.find(i => i.id === id).name;
function openStyles(id){ S.menu = { id, t0: now }; }
function chooseStyle(id, k, bx, by){
  const r = pickStyle(save, id, k);
  if (!r.ok){ jouer("refus"); return shopToast(r.message); }
  if (r.bought){ burstConfetti(bx, by, 30); jouer("piece"); }
  shopToast(r.message);
  persist();
  if (id !== "mur" && id !== "sol") S.anim[id] = now;
}
function drawStyleMenu(){
  const u = U(), C = CONFIG.colors, id = S.menu.id, list = styleList(id);
  setButtons([{ x: 0, y: 0, w: W, h: H, onTap: () => { S.menu = null; }, id: "menu-close-bg" }]);
  const a = Math.min(1, (now - S.menu.t0)/.2);
  ctx.fillStyle = `rgba(90,50,90,${.4*a})`; ctx.fillRect(0, 0, W, H);
  const pw = Math.min(W - 20, 600), colW = (pw - 28)/3, prev = colW - 12;
  const ph = 86*u + prev + 96*u, px = (W - pw)/2, py = H - ph - 16 + (1 - easeOut(a))*60;
  ctx.fillStyle = "rgba(120,40,90,.2)"; rrect(ctx, px, py + 6, pw, ph, 28); ctx.fill();
  ctx.fillStyle = C.card; rrect(ctx, px, py, pw, ph, 28); ctx.fill();
  buttons.push({ x: px, y: py, w: pw, h: ph, onTap: () => {} });
  text(partName(id), px + 22, py + 30*u, 22*u, C.ink, "left", 700);
  text("Choisis un style. Il change seulement le look, pas les bonus.", px + 22, py + 56*u, Math.min(14*u, 15), C.soft, "left", 600);
  button("×", px + pw - 54*u, py + 12*u, 42*u, 42*u, () => { S.menu = null; }, { bg: C.button2, fg: C.ink, size: 26*u });
  buttons[buttons.length-1].id = "menu-close";
  const cur = styleOf(id);
  list.forEach((st, k) => {
    const cx = px + 14 + k*colW, bx = cx + 6, by = py + 76*u, on = st.id === cur, has = owns(save, id, st.id);
    // aperçu
    ctx.save(); rrect(ctx, bx, by, prev, prev, 16); ctx.clip();
    if (id === "mur") paintWall(ctx, bx, by, prev, prev, st.id);
    else if (id === "sol") paintFloor(ctx, bx, by, prev, prev, st.id);
    else { ctx.fillStyle = "#fff0f5"; ctx.fillRect(bx, by, prev, prev); drawItem(id, { x: bx + prev*.1, y: by + prev*.1, w: prev*.8, h: prev*.8 }, true, st.id); }
    ctx.restore();
    rrect(ctx, bx, by, prev, prev, 16); ctx.strokeStyle = on ? "#7fd6b5" : "#f0e2ea"; ctx.lineWidth = on ? 4 : 2; ctx.stroke();
    text(st.name, bx + prev/2, by + prev + 18*u, Math.min(15*u, 16), C.ink, "center", 700);
    const ay = by + prev + 34*u, ah = 38*u;
    if (on){ ctx.fillStyle = "#7fd6b5"; rrect(ctx, bx, ay, prev, ah, ah/2); ctx.fill(); text("Acheté ✓", bx + prev/2, ay + ah/2 + 1, Math.min(16*u, 17), "#fff", "center", 700); }
    else if (has){ button("Utiliser", bx, ay, prev, ah, () => chooseStyle(id, k, bx + prev/2, by + prev/2), { size: Math.min(16*u, 17) }); buttons[buttons.length-1].id = "style-pick-" + k; }
    else {
      const can = save.coins >= st.price;
      button(String(st.price), bx, ay, prev, ah, () => chooseStyle(id, k, bx + prev/2, by + prev/2), can ? { bg: "#ffc531", fg: C.ink, size: Math.min(17*u, 18), shade: "rgba(200,140,0,.35)" } : { bg: "#eee4ec", fg: "#9a8a98", size: Math.min(17*u, 18), shade: "rgba(120,90,120,.2)" });
      buttons[buttons.length-1].id = "style-pick-" + k;
      ctx.font = `700 ${Math.min(17*u, 18)}px ${CONFIG.font}`; const lw = ctx.measureText(String(st.price)).width;
      coin(bx + prev/2 - lw/2 - 13*u, ay + ah/2, 9*u);
    }
  });
}
function shopToast(t){ S.toast = { text: t, t: now }; }
function build(i){
  const it = CONFIG.shop.items[i], r = buildItem(save, i);
  if (!r.ok){ if (r.message){ jouer("refus"); shopToast(r.message); } return; }
  persist();
  jouer("construire");
  S.anim[it.id] = now;
  const b = slotBox(shopScene(), it.id);
  burstConfetti(b.x + b.w/2, b.y + b.h/2, CONFIG.shop.burstCount);
  shopToast(r.message);
}
function takeDaily(x, y){
  const amount = claimDaily(save);
  if (!amount) return;
  persist();
  jouer("piece");
  burstConfetti(x, y, 30, ["#ffd36b", "#ffe9a0", "#e8a93a"]);
  shopToast(`+${amount} pièces ! Reviens demain pour le prochain bonus.`);
}
function drawShop(scene){
  const u = U(), C = CONFIG.colors, sc = shopScene(), items = CONFIG.shop.items, A = CONFIG.shop.buildAnimTime;
  // fond de page : papier peint du jeu
  const bgk = kitchenBg(H*2); ctx.drawImage(bgk, 0, 0, W, H);
  button("‹ Carte", 14, 22*u, 104*u, 44*u, () => { S.menu = null; scene.scene.start("Carte"); }, { bg: C.button2, fg: C.ink, size: 19*u });
  title("Ma confiturerie", W/2 + (W < 500 ? 14*u : 0), 44*u, (W < 500 ? 23 : 28)*u);
  coinPill(W - 14, 24*u, u*.9);
  // scène de la boutique
  ctx.fillStyle = "rgba(200,90,140,.2)"; rrect(ctx, sc.x, sc.y + 6, sc.w, sc.h, 26); ctx.fill();
  ctx.drawImage(shopBg(sc), sc.x, sc.y, sc.w, sc.h);
  const nextIdx = items.findIndex(it => !save.built.includes(it.id));
  // guirlande de la terrasse : derrière l'enseigne
  if (save.built.includes("terrasse") && styleOf("terrasse") === "guirlandes") drawItem("terrasse", { ...slotBox(sc, "terrasse"), lightsOnly: true });
  for (const id of ["enseigne", "etagere", "marmite", "comptoir", "terrasse"]){
    const i = items.findIndex(it => it.id === id), it = items[i], b = slotBox(sc, id);
    if (save.built.includes(id)){
      const t0 = S.anim[id], t = t0 ? (now - t0) / A : 1;
      if (t < 1){
        const s = Math.max(0, 1 - Math.exp(-6*t)*Math.cos(t*14));
        ctx.save(); ctx.translate(b.x + b.w/2, b.y + b.h); ctx.scale(s, s); ctx.translate(-(b.x + b.w/2), -(b.y + b.h));
        drawItem(id, b); ctx.restore();
        const g = ctx.createRadialGradient(b.x + b.w/2, b.y + b.h/2, 0, b.x + b.w/2, b.y + b.h/2, Math.max(b.w, b.h)*.8);
        g.addColorStop(0, rgba("#fff6c4", .6*(1-t))); g.addColorStop(1, "rgba(255,246,196,0)"); ctx.fillStyle = g; ctx.fillRect(b.x - b.w*.3, b.y - b.h*.3, b.w*1.6, b.h*1.6);
        sparkleBurst(b, t);
      } else drawItem(id, b);
      const hit = id === "terrasse" ? [{ x: b.x, y: b.y, w: b.w*.3, h: b.h }, { x: b.x + b.w*.7, y: b.y, w: b.w*.3, h: b.h }] : [b];
      for (const hb of hit) buttons.push({ ...hb, onTap: () => { jouer("clic"); openStyles(id); }, id: "item-" + id });
    } else {
      // emplacement vide : contour pointillé + prix
      const boxes = id === "terrasse" ? [{ x: b.x + b.w*.015, y: b.y + b.h*.3, w: b.w*.27, h: b.h*.66 }, { x: b.x + b.w*.715, y: b.y + b.h*.3, w: b.w*.27, h: b.h*.66 }] : [b];
      const next = i === nextIdx, pulse = next ? .55 + .45*Math.sin(now*4) : .45;
      for (const bb of boxes){
        ctx.fillStyle = `rgba(255,255,255,${next ? .35 : .2})`; rrect(ctx, bb.x, bb.y, bb.w, bb.h, 12); ctx.fill();
        ctx.setLineDash([6, 5]); ctx.strokeStyle = rgba(next ? "#ff6f9b" : "#b9a2b6", pulse); ctx.lineWidth = 2.5; ctx.stroke(); ctx.setLineDash([]);
      }
      const tb = boxes[0], tw = Math.min(tb.w - 8, 86*u), th = 24*u, tx = tb.x + tb.w/2 - tw/2, ty = tb.y + tb.h/2 - th/2;
      ctx.fillStyle = "#ffffff"; rrect(ctx, tx, ty, tw, th, th/2); ctx.fill();
      coin(tx + th*.55, ty + th/2, th*.36); text(String(it.price), tx + tw/2 + th*.25, ty + th/2 + 1, 15*u, C.ink, "center", 700);
    }
  }
  // bonus du jour (enseigne construite)
  if (perks(save).daily){
    const b = slotBox(sc, "enseigne"), bw = Math.min(sc.w*.5, 230*u), bh = 30*u, bx = sc.x + sc.w/2 - bw/2, by = b.y + b.h + 6;
    if (dailyReady(save)){ const k = 1 + Math.sin(now*5)*.03; ctx.save(); ctx.translate(bx + bw/2, by + bh/2); ctx.scale(k, k); ctx.translate(-(bx + bw/2), -(by + bh/2));
      button(`Bonus du jour : +${perks(save).daily}`, bx, by, bw, bh, () => takeDaily(bx + bw/2, by), { bg: "#ffc531", fg: "#5a3d5c", size: 16*u, shade: "rgba(200,140,0,.35)" }); ctx.restore(); buttons[buttons.length-1].id = "daily"; }
    else { ctx.fillStyle = "rgba(255,255,255,.85)"; rrect(ctx, bx, by, bw, bh, bh/2); ctx.fill(); text("Bonus pris, reviens demain", bx + bw/2, by + bh/2 + 1, 14*u, C.soft, "center", 600); }
  }
  // murs et sol : boutons dans les coins de la scène
  const pwid = Math.min(78*u, sc.w*.2), phh = 28*u;
  for (const [pid, label, pxx] of [["mur", "Murs", sc.x + 8], ["sol", "Sol", sc.x + sc.w - pwid - 8]]){
    button(label, pxx, sc.y + sc.h*.13, pwid, phh, () => openStyles(pid), { bg: "rgba(255,255,255,.92)", fg: C.ink, size: 14*u, shade: "rgba(120,60,100,.2)" });
    buttons[buttons.length-1].id = "style-" + pid;
  }
  // liste des éléments : nom, bonus, prix
  items.forEach((it, i) => {
    const cw = sc.w, cx = sc.x, cy = sc.cardsY + i*(sc.rowH + sc.gap), ch = sc.rowH, built = save.built.includes(it.id);
    ctx.fillStyle = "rgba(200,90,140,.15)"; rrect(ctx, cx, cy + 4, cw, ch, 18); ctx.fill();
    ctx.fillStyle = built ? "#effcf6" : "#ffffff"; rrect(ctx, cx, cy, cw, ch, 18); ctx.fill();
    if (i === nextIdx){ ctx.strokeStyle = C.accent; ctx.lineWidth = 2.5; rrect(ctx, cx + 1, cy + 1, cw - 2, ch - 2, 17); ctx.stroke(); }
    ctx.fillStyle = built ? "#c9f4e2" : "#fff0f5"; rrect(ctx, cx + 6, cy + 6, ch - 12, ch - 12, 14); ctx.fill();
    ctx.save(); if (!built && i !== nextIdx) ctx.globalAlpha = .45;
    drawItem(it.id, { x: cx + 12, y: cy + 12, w: ch - 24, h: ch - 24 }, true); ctx.restore();
    const actW = Math.min(132*u, cw*.34), tx = cx + ch + 4, tmax = cw - ch - actW - 16;
    const fsN = Math.min(17*u, 17), fsB = Math.min(14*u, 14.5);
    text(it.name, tx, cy + ch*.34, fsN, C.ink, "left", 700);
    const bl = wrap(it.bonus, tmax, fsB, 600);
    bl.slice(0, 2).forEach((l, k) => text(l, tx, cy + ch*.62 + k*fsB*1.15 - (bl.length > 1 ? fsB*.35 : 0), fsB, built ? "#2f8f68" : C.soft, "left", 600));
    const ax = cx + cw - actW - 10, ah = Math.min(40*u, ch - 18), ay = cy + ch/2 - ah/2;
    if (built){
      button("Styles", ax, ay, actW, ah, () => openStyles(it.id), { bg: "#7fd6b5", size: 17*u, shade: "rgba(60,140,110,.3)" });
      buttons[buttons.length-1].id = "styles-" + it.id;
    } else {
      const can = i === nextIdx && save.coins >= it.price;
      button(String(it.price), ax, ay, actW, ah, () => build(i), can ? { size: 18*u } : { bg: i === nextIdx ? "#ffd0de" : "#eee4ec", fg: i === nextIdx ? C.ink : "#9a8a98", size: 18*u, shade: "rgba(120,90,120,.2)" });
      buttons[buttons.length-1].id = "build-" + i;
      ctx.font = `700 ${18*u}px ${CONFIG.font}`; const lw = ctx.measureText(String(it.price)).width;
      coin(ax + actW/2 - lw/2 - 14*u, ay + ah/2, 10*u);
      if (i !== nextIdx){ ctx.fillStyle = "#b9a2b6"; rrect(ctx, ax + actW - 22*u, ay - 6*u, 18*u, 15*u, 3*u); ctx.fill(); ctx.strokeStyle = "#b9a2b6"; ctx.lineWidth = 2.5*u; ctx.beginPath(); ctx.arc(ax + actW - 13*u, ay - 6*u, 5*u, Math.PI, 0); ctx.stroke(); }
    }
  });
  if (S.menu) drawStyleMenu();
  if (S.toast && now - S.toast.t < 2.4){
    const a = Math.min(1, (2.4 - (now - S.toast.t))*3), tw = Math.min(W - 30, 460);
    ctx.globalAlpha = a; const tl = wrap(S.toast.text, tw - 30, 17*u), ty = S.menu ? 84*U() : sc.cardsY - 4;
    ctx.fillStyle = "rgba(90,61,92,.92)"; rrect(ctx, W/2 - tw/2, ty, tw, 18*u + tl.length*22*u, 16*u); ctx.fill();
    tl.forEach((l, k) => text(l, W/2, ty + 20*u + k*22*u, 17*u, "#fff")); ctx.globalAlpha = 1;
  }
}
