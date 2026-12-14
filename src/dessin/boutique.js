/* =====================================================================
   MA CONFITURERIE : dessin des éléments, murs, sols et de la boutique
   ===================================================================== */
import { CONFIG } from "../config.js";
import { ctx, W, H, now, bgCache, U, circle, rrect, mix, rgba, offscreen } from "./ecran.js";
import { gingham } from "./fruits.js";
import { text, sparkle } from "./interface.js";
import { flower, tree } from "./decor.js";
import { save } from "../systems/sauvegarde.js";
import { styleOf as styleOfSave } from "../systems/pieces.js";

export const styleOf = id => styleOfSave(save, id);
// emplacement de chaque élément dans la scène (fractions de la scène)
export const SLOTS = {
  enseigne: { x: .25, y: .04,  w: .5,  h: .15 },
  etagere:  { x: .03, y: .30,  w: .32, h: .26 },
  marmite:  { x: .72, y: .44,  w: .25, h: .38 },
  comptoir: { x: .2,  y: .585, w: .5,  h: .235 },
  terrasse: { x: 0,   y: .78,  w: 1,   h: .22 }
};
export function shopIcon(x, y, r){
  ctx.fillStyle = "#ffffff"; rrect(ctx, x - r, y - r*.35, r*2, r*1.3, r*.2); ctx.fill();
  ctx.fillStyle = CONFIG.colors.accent; rrect(ctx, x - r*.35, y + r*.15, r*.7, r*.8, r*.1); ctx.fill();
  for (let k = 0; k < 4; k++){ ctx.fillStyle = k % 2 ? "#ffffff" : "#ffd36b"; ctx.beginPath(); ctx.moveTo(x - r*1.15 + k*r*.575, y - r*.35); ctx.lineTo(x - r*1.15 + (k+1)*r*.575, y - r*.35); ctx.lineTo(x - r*1.15 + (k+1)*r*.575 - r*.1, y - r); ctx.lineTo(x - r*1.15 + k*r*.575 + r*.1, y - r); ctx.fill(); }
}
export function miniJar(x, bot, w, fid){
  const F = CONFIG.fruits[fid], h = w*1.25, t = bot - h;
  rrect(ctx, x, t, w, h, w*.22); ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fill();
  rrect(ctx, x + w*.08, t + h*.18, w*.84, h*.76, w*.18);
  const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, F.dark); g.addColorStop(.4, F.jam); g.addColorStop(1, F.dark);
  ctx.fillStyle = g; ctx.fill();
  ctx.fillStyle = "#fffaf3"; rrect(ctx, x + w*.18, t + h*.45, w*.64, h*.26, w*.08); ctx.fill();
  ctx.fillStyle = F.color; circle(ctx, x + w/2, t + h*.58, w*.08); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.6)"; rrect(ctx, x + w*.14, t + h*.22, w*.1, h*.5, w*.05); ctx.fill();
  ctx.fillStyle = gingham(F.color, Math.max(2, w*.1)); ctx.beginPath(); ctx.moveTo(x - w*.1, t + h*.12); ctx.quadraticCurveTo(x + w/2, t - h*.18, x + w*1.1, t + h*.12); ctx.lineTo(x + w*1.04, t + h*.2); ctx.lineTo(x - w*.04, t + h*.2); ctx.fill();
  ctx.strokeStyle = F.dark; ctx.lineWidth = Math.max(1, w*.05); ctx.beginPath(); ctx.moveTo(x - w*.02, t + h*.16); ctx.lineTo(x + w*1.02, t + h*.16); ctx.stroke();
}
// dessine un élément dans la boîte b (px) ; icon = version vignette ; sid = style (par défaut celui choisi)
export function drawItem(id, b, icon, sid){
  sid = sid || styleOf(id);
  const C = CONFIG.colors, { x, y, w, h } = b;
  if (id === "comptoir"){
    const P = {
      bois:   { t1: "#f3d3a8", t2: "#d9a774", b1: "#f6dcb8", b2: "#dfae7c", panel: "rgba(150,95,50,.35)" },
      marbre: { t1: "#ffffff", t2: "#e3dde3", b1: "#fdfbfd", b2: "#e2dce2", panel: "rgba(150,140,160,.45)", veins: true },
      rose:   { t1: "#ffffff", t2: "#ffe3ec", b1: "#ffcadb", b2: "#f59ab8", panel: "rgba(255,255,255,.65)" }
    }[sid];
    ctx.fillStyle = "rgba(90,60,90,.15)"; ctx.beginPath(); ctx.ellipse(x + w/2, y + h, w*.52, h*.06, 0, 0, Math.PI*2); ctx.fill();
    const g = ctx.createLinearGradient(0, y + h*.4, 0, y + h); g.addColorStop(0, P.b1); g.addColorStop(1, P.b2);
    ctx.fillStyle = g; rrect(ctx, x + w*.03, y + h*.4, w*.94, h*.6, h*.06); ctx.fill();
    if (P.veins){ ctx.save(); rrect(ctx, x + w*.03, y + h*.32, w*.94, h*.68, h*.06); ctx.clip(); ctx.strokeStyle = "rgba(150,140,165,.35)"; ctx.lineWidth = Math.max(1, w*.006);
      for (let k = 0; k < 6; k++){ const sx = x + w*(k*.19 - .05); ctx.beginPath(); ctx.moveTo(sx, y + h*.3); ctx.bezierCurveTo(sx + w*.08, y + h*.5, sx - w*.02, y + h*.7, sx + w*.1, y + h); ctx.stroke(); } ctx.restore(); }
    for (let k = 0; k < 3; k++){ rrect(ctx, x + w*(.08 + k*.3), y + h*.52, w*.26, h*.4, h*.05); ctx.strokeStyle = P.panel; ctx.lineWidth = Math.max(1.5, w*.012); ctx.stroke(); }
    const tg = ctx.createLinearGradient(0, y + h*.32, 0, y + h*.43); tg.addColorStop(0, P.t1); tg.addColorStop(1, P.t2);
    ctx.fillStyle = tg; rrect(ctx, x, y + h*.32, w, h*.11, h*.04); ctx.fill();
    ctx.strokeStyle = "rgba(120,80,90,.15)"; ctx.lineWidth = 1; ctx.stroke();
    const rx = x + w*.6, rw = w*.3;
    ctx.fillStyle = sid === "rose" ? "#a8e6cf" : "#ffb3c8"; rrect(ctx, rx, y + h*.08, rw, h*.25, h*.04); ctx.fill();
    ctx.fillStyle = "#ffe8ef"; rrect(ctx, rx + rw*.1, y, rw*.8, h*.12, h*.03); ctx.fill();
    ctx.fillStyle = "#8fe0c0"; rrect(ctx, rx + rw*.2, y + h*.02, rw*.6, h*.07, h*.02); ctx.fill();
    ctx.fillStyle = "#ffffff"; for (let a = 0; a < 3; a++) for (let c2 = 0; c2 < 2; c2++){ circle(ctx, rx + rw*(.25 + a*.25), y + h*(.17 + c2*.08), Math.max(1.5, w*.012)); ctx.fill(); }
    miniJar(x + w*.12, y + h*.33, w*.11, "f"); miniJar(x + w*.27, y + h*.33, w*.11, "c");
  }
  if (id === "etagere"){
    const P = {
      rustique: { p1: "#c98f5e", p2: "#8a5a32", br: "#7a4c2a", kind: "tri" },
      metal:    { p1: "#55505c", p2: "#1f1a24", br: "#2a2430", kind: "curl" },
      fleurs:   { p1: "#ffffff", p2: "#e9e1ea", br: "#ffffff", kind: "tri", flowers: true }
    }[sid];
    [.47, .97].forEach((py, pi) => {
      const yy = y + h*py;
      for (const bx of [.12, .82]){
        if (P.kind === "tri"){ ctx.fillStyle = P.br; ctx.beginPath(); ctx.moveTo(x + w*bx, yy); ctx.lineTo(x + w*(bx + .07), yy); ctx.lineTo(x + w*bx, yy + h*.12); ctx.fill(); if (P.flowers){ ctx.strokeStyle = "#e9e1ea"; ctx.lineWidth = 1; ctx.stroke(); } }
        else { ctx.strokeStyle = P.br; ctx.lineWidth = Math.max(1.5, w*.015); ctx.beginPath(); ctx.moveTo(x + w*bx, yy + h*.13); ctx.lineTo(x + w*bx, yy); ctx.lineTo(x + w*(bx + .08), yy); ctx.stroke();
          ctx.beginPath(); ctx.arc(x + w*(bx + .03), yy + h*.05, w*.03, 0, Math.PI*1.5); ctx.stroke(); }
      }
      const fr = pi ? ["o","k","r"] : ["f","m","c"];
      fr.forEach((f, k) => miniJar(x + w*(.08 + k*.31), yy, w*.24, f));
      const g = ctx.createLinearGradient(0, yy, 0, yy + h*.06); g.addColorStop(0, P.p1); g.addColorStop(1, P.p2);
      ctx.fillStyle = g; rrect(ctx, x, yy, w, h*.06, h*.02); ctx.fill();
      if (P.flowers){ ctx.strokeStyle = "#e3d6e2"; ctx.lineWidth = 1; ctx.stroke();
        for (let k = 0; k < 5; k++) flower(ctx, x + w*(.1 + k*.2), yy + h*.03, Math.max(1.5, h*.018), k % 2 ? "#ff8fb1" : "#c9a8ff"); }
      if (sid === "rustique"){ ctx.strokeStyle = "rgba(90,50,20,.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + w*.05, yy + h*.025); ctx.lineTo(x + w*.6, yy + h*.03); ctx.stroke(); }
    });
  }
  if (id === "marmite"){
    const P = {
      cuivre: { d: C.copperDark, l: "#ffb98f", m: C.copper, rim: "#ffcfae" },
      fonte:  { d: "#151217", l: "#77707e", m: "#38333d", rim: "#8a8490" },
      bleue:  { d: "#2c55b8", l: "#c4d9ff", m: "#5b8cf0", rim: "#ffffff", dots: true }
    }[sid];
    ctx.fillStyle = "rgba(90,60,90,.15)"; ctx.beginPath(); ctx.ellipse(x + w/2, y + h, w*.52, h*.04, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = C.enamel; rrect(ctx, x + w*.05, y + h*.56, w*.9, h*.44, w*.06); ctx.fill();
    ctx.strokeStyle = "#e8d6dc"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#ffd3df"; rrect(ctx, x + w*.18, y + h*.7, w*.64, h*.22, w*.05); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.7)"; rrect(ctx, x + w*.24, y + h*.73, w*.52, h*.06, w*.03); ctx.fill();
    for (const kx of [.25, .5, .75]){ ctx.fillStyle = "#b9a2b6"; circle(ctx, x + w*kx, y + h*.62, w*.04); ctx.fill(); }
    ctx.fillStyle = "#8fd8ff"; for (let k = 0; k < 4; k++){ const fx = x + w*(.3 + k*.13); ctx.beginPath(); ctx.ellipse(fx, y + h*.535, w*.03, h*.02 + Math.sin(now*12 + k)*h*.005, 0, 0, Math.PI*2); ctx.fill(); }
    const px = x + w*.12, pw = w*.76, pt = y + h*.25, pb = y + h*.53;
    const g = ctx.createLinearGradient(px, 0, px + pw, 0); g.addColorStop(0, P.d); g.addColorStop(.35, P.l); g.addColorStop(.55, P.m); g.addColorStop(1, P.d);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(px, pt); ctx.lineTo(px + pw, pt); ctx.quadraticCurveTo(px + pw, pb, px + pw*.82, pb); ctx.lineTo(px + pw*.18, pb); ctx.quadraticCurveTo(px, pb, px, pt); ctx.fill();
    if (P.dots){ ctx.fillStyle = "rgba(255,255,255,.8)"; for (let k = 0; k < 7; k++){ circle(ctx, px + pw*(.12 + (k%4)*.25), pt + (pb-pt)*(k < 4 ? .4 : .72), Math.max(1.2, w*.018)); ctx.fill(); } }
    ctx.strokeStyle = P.d; ctx.lineWidth = Math.max(2, w*.04);
    for (const s2 of [-1, 1]){ ctx.beginPath(); ctx.arc(x + w/2 + s2*pw*.55, pt + (pb-pt)*.3, w*.07, s2 > 0 ? -Math.PI/2 : Math.PI/2, s2 > 0 ? Math.PI/2 : Math.PI*1.5); ctx.stroke(); }
    ctx.fillStyle = CONFIG.fruits.f.jam; ctx.beginPath(); ctx.ellipse(x + w/2, pt, pw/2, (pb-pt)*.14, 0, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = P.rim; ctx.lineWidth = Math.max(2, w*.03); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.4)"; rrect(ctx, px + pw*.18, pt + (pb-pt)*.25, pw*.08, (pb-pt)*.55, pw*.04); ctx.fill();
    ctx.strokeStyle = C.woodDark; ctx.lineWidth = Math.max(2, w*.035); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + w*.55, pt); ctx.lineTo(x + w*.78, y + h*.04); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = Math.max(2, w*.03);
    for (let k = 0; k < 3; k++){ const t = (now*.6 + k/3) % 1, sx = x + w*(.3 + k*.2), sy = pt - t*h*.25;
      ctx.globalAlpha = Math.sin(t*Math.PI); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.bezierCurveTo(sx - w*.06, sy - h*.04, sx + w*.06, sy - h*.07, sx, sy - h*.11); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  if (id === "enseigne"){
    const bt = y + h*.28, bh = y + h - bt, label = icon ? "Ouvert" : "Confiturerie", fs = Math.min(bh*.5, w*.13);
    ctx.strokeStyle = sid === "bois" ? "#b08a5e" : "#b9a2b6"; ctx.lineWidth = Math.max(1.5, w*.008);
    for (const cx2 of [.2, .8]){ ctx.beginPath(); ctx.moveTo(x + w*cx2, y); ctx.lineTo(x + w*cx2, bt); ctx.stroke(); }
    if (sid === "neon"){
      const fl = .82 + .18*Math.sin(now*9)*Math.sin(now*2.3);
      ctx.fillStyle = "#4a2f4f"; rrect(ctx, x, bt, w, bh, h*.2); ctx.fill();
      ctx.save(); ctx.shadowColor = "#ff4d94"; ctx.shadowBlur = 14*fl;
      ctx.strokeStyle = rgba("#ff8fbf", fl); ctx.lineWidth = Math.max(2, w*.012); rrect(ctx, x + w*.03, bt + h*.07, w*.94, bh - h*.14, h*.15); ctx.stroke();
      text(label, x + w/2, bt + bh/2 + 1, fs, rgba("#ffe3f0", fl), "center", 700);
      ctx.restore();
    } else if (sid === "bois"){
      const g = ctx.createLinearGradient(0, bt, 0, y + h); g.addColorStop(0, "#e9c08f"); g.addColorStop(1, "#c98f5e");
      ctx.fillStyle = g; rrect(ctx, x, bt, w, bh, h*.12); ctx.fill();
      ctx.strokeStyle = "#a06d42"; ctx.lineWidth = Math.max(2, w*.012); ctx.stroke();
      ctx.strokeStyle = "rgba(120,70,30,.25)"; ctx.lineWidth = 1; for (let k = 1; k < 3; k++){ ctx.beginPath(); ctx.moveTo(x + w*.04, bt + bh*k/3); ctx.lineTo(x + w*.96, bt + bh*k/3); ctx.stroke(); }
      text(label, x + w/2, bt + bh/2 + 1, fs, "#fff6e6", "center", 700);
      if (!icon) for (const fx of [.08, .92]) flower(ctx, x + w*fx, bt + bh/2, Math.max(2, bh*.1), "#ff8fb1");
    } else {
      ctx.fillStyle = "#c98f5e"; rrect(ctx, x, bt, w, bh, h*.08); ctx.fill();
      ctx.fillStyle = "#3e4b49"; rrect(ctx, x + w*.025, bt + h*.06, w*.95, bh - h*.12, h*.05); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.fillRect(x + w*.06, bt + h*.1, w*.4, bh*.3);
      text(label, x + w/2 + (icon ? 0 : w*.05), bt + bh/2 + 1, fs*.95, "rgba(255,255,255,.92)", "center", 600);
      if (!icon){ ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = Math.max(1, w*.006);
        const sx = x + w*.1, sy = bt + bh/2, r = bh*.16; ctx.beginPath(); ctx.moveTo(sx, sy - r); ctx.quadraticCurveTo(sx + r*1.2, sy - r, sx, sy + r*1.2); ctx.quadraticCurveTo(sx - r*1.2, sy - r, sx, sy - r); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sx - r*.5, sy - r*1.2); ctx.lineTo(sx, sy - r*.9); ctx.lineTo(sx + r*.5, sy - r*1.2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + w*.3, bt + bh*.8); ctx.quadraticCurveTo(x + w*.55, bt + bh*.86, x + w*.8, bt + bh*.78); ctx.stroke(); }
    }
  }
  if (id === "terrasse"){
    const P = {
      rouges:     { p1: "#f0a083", p2: "#c8613f", flowers: ["#ff4d5e", "#ff7a85", "#ff4d5e", "#ffd36b", "#ff4d5e"] },
      lavande:    { p1: "#ffffff", p2: "#e6dcef", lavender: true },
      guirlandes: { p1: "#ffc2d4", p2: "#f59ab8", flowers: ["#ffffff", "#a8e6cf", "#ffffff", "#a8e6cf", "#ffffff"], lights: true }
    }[sid];
    if (P.lights && b.lightsOnly){
      // guirlandes qui descendent le long des bords de la boutique
      const sch = h/.22, sTop = y - .78*sch, y0 = sTop + sch*.1, y1 = sTop + sch*.74;
      for (const [sx, dir] of [[x + w*.014, 1], [x + w*.986, -1]]){
        ctx.strokeStyle = "#7a6a78"; ctx.lineWidth = 1.5; ctx.beginPath();
        for (let t = 0; t <= 1.001; t += .02){ const yy = y0 + (y1 - y0)*t, xx = sx + dir*Math.sin(t*Math.PI*6)*w*.006; t ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
        ctx.stroke();
        for (let k = 0; k < 10; k++){ const t = (k + .5)/10, yy = y0 + (y1 - y0)*t, xx = sx + dir*Math.sin(t*Math.PI*6)*w*.006;
          const on = Math.sin(now*3 + k*1.1 + dir) > -.3, col = CONFIG.colors.confetti[k % 6];
          if (on){ ctx.fillStyle = rgba("#fff6c4", .5); circle(ctx, xx, yy + 4, 9); ctx.fill(); }
          ctx.fillStyle = on ? col : mix(col, .5, 140); ctx.beginPath(); ctx.ellipse(xx, yy + 4, 4, 5.5, 0, 0, Math.PI*2); ctx.fill(); }
      }
    }
    if (P.lights && (icon || b.lightsOnly)){
      // guirlande lumineuse sous le store (ou en haut de la vignette)
      let lx0, lx1, ly;
      if (icon){ lx0 = x; lx1 = x + w; ly = y + h*.12; }
      else { const sch = h/.22, sTop = y - .78*sch; lx0 = x; lx1 = x + w; ly = sTop + sch*.06 + w/20 + 6; }
      ctx.strokeStyle = "#7a6a78"; ctx.lineWidth = 1.5;
      const n = icon ? 5 : 12, sag = icon ? h*.12 : w*.025;
      for (let seg = 0; seg < 2; seg++){ ctx.beginPath(); const a0 = lx0 + (lx1-lx0)*seg/2, a1 = lx0 + (lx1-lx0)*(seg+1)/2; ctx.moveTo(a0, ly); ctx.quadraticCurveTo((a0+a1)/2, ly + sag*2, a1, ly); ctx.stroke(); }
      for (let k = 0; k < n; k++){
        const t = (k + .5)/n, seg = t < .5 ? 0 : 1, lt = (t - seg*.5)*2, bx = lx0 + (lx1-lx0)*t, by = ly + sag*2*2*lt*(1-lt) + 4;
        const on = Math.sin(now*3 + k*1.3) > -.3, col = CONFIG.colors.confetti[k % 6];
        if (on){ ctx.fillStyle = rgba("#fff6c4", .45); circle(ctx, bx, by + 2, icon ? 6 : 9); ctx.fill(); }
        ctx.fillStyle = on ? col : mix(col, .5, 140); ctx.beginPath(); ctx.ellipse(bx, by + 3, icon ? 2.5 : 4, icon ? 3.5 : 5.5, 0, 0, Math.PI*2); ctx.fill();
      }
    }
    if (b.lightsOnly) return;
    const pots = icon ? [[x + w*.1, w*.8]] : [[x + w*.015, w*.27], [x + w*.715, w*.27]];
    for (const [px, pw] of pots){
      const ph = icon ? h*.42 : h*.42, pb = y + h*.96, pt = pb - ph;
      if (P.lavender){
        for (let k = 0; k < 7; k++){ const sx = px + pw*(.12 + k*.125), top = pt - ph*(.75 + (k%3)*.18);
          ctx.strokeStyle = "#6fbf7f"; ctx.lineWidth = Math.max(1, pw*.02); ctx.beginPath(); ctx.moveTo(sx, pt); ctx.lineTo(sx, top); ctx.stroke();
          ctx.fillStyle = k % 2 ? "#a98bef" : "#c3a6ff"; for (let j = 0; j < 5; j++){ ctx.beginPath(); ctx.ellipse(sx, top + j*ph*.1, pw*.035, ph*.06, 0, 0, Math.PI*2); ctx.fill(); } }
      } else {
        ctx.fillStyle = "#7fd39a"; for (let k = 0; k < 6; k++){ circle(ctx, px + pw*(.1 + k*.16), pt - ph*.12 - (k%2)*ph*.15, pw*.13); ctx.fill(); }
        for (let k = 0; k < 5; k++){ const fx = px + pw*(.14 + k*.18), fy = pt - ph*(.3 + (k%2)*.22), r = pw*.065;
          ctx.fillStyle = P.flowers[k]; for (let a = 0; a < 5; a++){ const t = a/5*Math.PI*2 + now*.3; circle(ctx, fx + Math.cos(t)*r, fy + Math.sin(t)*r, r*.8); ctx.fill(); }
          ctx.fillStyle = "#ffb347"; circle(ctx, fx, fy, r*.6); ctx.fill(); }
      }
      const g = ctx.createLinearGradient(0, pt, 0, pb); g.addColorStop(0, P.p1); g.addColorStop(1, P.p2);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(px, pt); ctx.lineTo(px + pw, pt); ctx.lineTo(px + pw*.92, pb); ctx.lineTo(px + pw*.08, pb); ctx.fill();
      if (P.lavender){ ctx.strokeStyle = "#d8cbe3"; ctx.lineWidth = 1; ctx.stroke(); }
      ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fillRect(px + pw*.02, pt + ph*.15, pw*.96, ph*.1);
      ctx.fillStyle = P.lavender ? "#c3a6ff" : "#ffffff"; for (let k = 0; k < 3; k++){ circle(ctx, px + pw*(.25 + k*.25), pt + ph*.55, pw*.035); ctx.fill(); }
    }
  }
}
// murs et sols de la boutique (x = contexte de dessin)
export function paintWall(x, X, Y, w, h, sid){
  const P = { rose: ["#ffeef3", "#ffe0ea"], menthe: ["#e9f9f1", "#c6eedc"], lavande: ["#f2ecff", "#ddd0ff"] }[sid];
  x.fillStyle = P[0]; x.fillRect(X, Y, w, h);
  if (sid === "rose"){ x.fillStyle = P[1]; for (let px = 0; px < w; px += 36) x.fillRect(X + px, Y, 18, h); }
  if (sid === "menthe"){ x.fillStyle = P[1]; for (let r = 0, py = 12; py < h; r++, py += 22) for (let px = (r%2)*13 + 8; px < w; px += 26){ circle(x, X + px, Y + py, 4); x.fill(); } }
  if (sid === "lavande"){ for (let r = 0, py = 18; py < h; r++, py += 38) for (let px = (r%2)*22 + 12; px < w; px += 44) flower(x, X + px, Y + py, 4.5, r % 2 ? "#ffffff" : P[1]); }
}
export function paintFloor(x, X, Y, w, h, sid){
  x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip();
  if (sid === "damier"){
    const tile = Math.max(24, w/12);
    for (let r = 0; r*tile*.5 < h; r++) for (let k = -2; k*tile < w + tile; k++){
      x.fillStyle = (r + k) % 2 ? CONFIG.colors.floorA : CONFIG.colors.floorB;
      const ty = Y + r*tile*.5, ox = X + r*tile*.15; x.beginPath(); x.moveTo(ox + k*tile, ty); x.lineTo(ox + (k+1)*tile, ty); x.lineTo(ox + (k+1)*tile + tile*.15, ty + tile*.5); x.lineTo(ox + k*tile + tile*.15, ty + tile*.5); x.fill();
    }
  }
  if (sid === "parquet"){
    const ph = 13;
    for (let r = 0; r*ph < h; r++){
      const off = (r % 3)*37;
      for (let px = -off; px < w; px += 110){
        x.fillStyle = (r + Math.round(px/110)) % 2 ? "#f1d4ae" : "#e8c49b"; x.fillRect(X + px, Y + r*ph, 110, ph);
        x.strokeStyle = "rgba(150,95,50,.25)"; x.lineWidth = 1; x.strokeRect(X + px + .5, Y + r*ph + .5, 110, ph);
      }
    }
  }
  if (sid === "roses"){
    const t = Math.max(20, w/14);
    for (let r = 0; r*t < h; r++) for (let k = 0; k*t < w; k++){ x.fillStyle = (r + k) % 2 ? "#ffd6e2" : "#ffffff"; x.fillRect(X + k*t, Y + r*t, t, t); }
    x.fillStyle = "#ffb3c8"; for (let r = 0; r*t < h; r++) for (let k = 0; k*t < w; k++){ if ((r + k) % 2 === 0){ x.beginPath(); x.moveTo(X + k*t + t/2, Y + r*t + t*.3); x.lineTo(X + k*t + t*.7, Y + r*t + t/2); x.lineTo(X + k*t + t/2, Y + r*t + t*.7); x.lineTo(X + k*t + t*.3, Y + r*t + t/2); x.fill(); } }
  }
  x.restore();
}
export function shopScene(){
  const u = U(), sw = Math.min(W - 24, 560);
  const rowH = Math.max(52, Math.min(70*u, H*.068)), gap = 7;
  const cardsH = 5*(rowH + gap);
  const top = 84*u, sh = Math.max(220, Math.min(sw*1.2, H - top - cardsH - 24));
  return { x: (W - sw)/2, y: top, w: sw, h: sh, rowH, gap, cardsY: top + sh + 14 };
}
export const slotBox = (sc, id) => { const s = SLOTS[id]; return { x: sc.x + s.x*sc.w, y: sc.y + s.y*sc.h, w: s.w*sc.w, h: s.h*sc.h }; };
export function shopBg(sc){
  const key = "shop" + Math.round(sc.w) + "x" + Math.round(sc.h) + styleOf("mur") + styleOf("sol");
  if (bgCache[key]) return bgCache[key];
  const C = CONFIG.colors, [c, x] = offscreen(sc.w, sc.h), w = sc.w, h = sc.h, fl = h*.8;
  x.save(); rrect(x, 0, 0, w, h, 26); x.clip();
  paintWall(x, 0, 0, w, fl, styleOf("mur"));
  // fenêtre sur le verger
  const wx = w*.42, wy = h*.31, ww = w*.27, wh = h*.21;
  x.fillStyle = "#ffffff"; rrect(x, wx - 6, wy - 6, ww + 12, wh + 12, 14); x.fill();
  x.save(); rrect(x, wx, wy, ww, wh, 10); x.clip();
  const sg = x.createLinearGradient(0, wy, 0, wy + wh); sg.addColorStop(0, C.sky); sg.addColorStop(1, C.sky2); x.fillStyle = sg; x.fillRect(wx, wy, ww, wh);
  x.fillStyle = C.hill2; x.beginPath(); x.ellipse(wx + ww/2, wy + wh*1.05, ww*.8, wh*.4, 0, 0, Math.PI*2); x.fill();
  tree(x, wx + ww*.3, wy + wh*.58, ww*.13, "#ff8fb1"); tree(x, wx + ww*.72, wy + wh*.64, ww*.11, "#ffd36b");
  x.restore();
  x.strokeStyle = "#ffffff"; x.lineWidth = 5; x.beginPath(); x.moveTo(wx + ww/2, wy); x.lineTo(wx + ww/2, wy + wh); x.moveTo(wx, wy + wh/2); x.lineTo(wx + ww, wy + wh/2); x.stroke();
  paintFloor(x, 0, fl, w, h - fl, styleOf("sol"));
  x.fillStyle = "#ffffff"; x.fillRect(0, fl - 8, w, 8);
  // store rayé
  const aw = h*.06, n = 10;
  for (let k = 0; k < n; k++){ x.fillStyle = k % 2 ? C.awningB : C.awningA; x.fillRect(k*w/n, 0, w/n + 1, aw); x.beginPath(); x.arc(k*w/n + w/n/2, aw, w/n/2, 0, Math.PI); x.fill(); }
  x.restore();
  return bgCache[key] = c;
}
export function sparkleBurst(b, t){
  const cx = b.x + b.w/2, cy = b.y + b.h/2;
  for (let k = 0; k < 10; k++){
    const ang = k/10*Math.PI*2 + t*2, d = Math.max(b.w, b.h)*(.35 + t*.45);
    sparkle(cx + Math.cos(ang)*d, cy + Math.sin(ang)*d*.8, Math.min(b.w, 120)*.12*(1 - t), 1 - t);
  }
}
