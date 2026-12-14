/* =====================================================================
   BOCAUX : placement à l'écran et dessin
   ===================================================================== */
import { CONFIG } from "../config.js";
import { CAP, isJam } from "../systems/regles.js";
import { ctx, W, H, now, U, circle, rrect, mix, rgba, easeOut } from "./ecran.js";
import { drawFruit, gingham } from "./fruits.js";
import { sparkle } from "./interface.js";

export function jarLayout(n, minTop = 0){
  const u = Math.min(U(), 1.15);
  const avail = Math.min(W, 760) - 40;
  const jw = Math.min(CONFIG.jarMaxWidth * Math.max(u,0.8), avail / (n + (n-1)*CONFIG.jarGapRatio));
  const gap = jw * CONFIG.jarGapRatio;
  const r = jw * 0.37, step = r * 1.98, pad = jw * 0.1;
  const bodyH = step * CAP + pad * 2;
  const total = n*jw + (n-1)*gap, x0 = (W - total) / 2;
  const bottom = Math.max(H * 0.68, minTop + bodyH + r*2.6);
  const out = [];
  for (let i = 0; i < n; i++){
    const x = x0 + i*(jw+gap);
    out.push({ x, w: jw, top: bottom - bodyH, bottom, r, step, pad, cx: x + jw/2 });
  }
  return out;
}
export const slotPos = (J, k) => ({ x: J.cx, y: J.bottom - J.pad - J.r - k*J.step });
export const liftPos = J => ({ x: J.cx, y: J.top - J.r*1.7 - J.w*0.3 });

// G = partie en cours (voir scenes/Niveau.js)
export function drawJar(G, J, s, i){
  const A = CONFIG.anim, jam = isJam(s);
  let dx = 0;
  const sh = G.shake[i]; if (sh){ const t = (now - sh)/0.3; if (t < 1) dx = Math.sin(t*Math.PI*6)*(1-t)*J.w*0.08; }
  const x = J.x + dx, w = J.w, top = J.top, bot = J.bottom, rad = w*0.24, cx = J.cx + dx;
  const selected = G.sel === i;
  const ja = G.jamAnim[i];
  const p = jam ? (ja ? Math.min(1, (now - ja)/A.jamTime) : 1) : 0;

  // lueur quand le bocal devient confiture
  if (jam && ja){
    const t = (now - ja - A.jamTime*0.5) / A.glowTime;
    if (t > 0 && t < 1){
      const a = Math.sin(t*Math.PI);
      const gr = ctx.createRadialGradient(cx, (top+bot)/2, w*.2, cx, (top+bot)/2, w*1.4);
      gr.addColorStop(0, rgba("#fff6c4", .9*a)); gr.addColorStop(1, "rgba(255,246,196,0)");
      ctx.fillStyle = gr; ctx.fillRect(cx - w*1.5, top - w, w*3, bot - top + w*2);
      for (let k=0;k<7;k++){ const ang = k/7*Math.PI*2 + t*2, d = w*(.75 + .2*Math.sin(k*3+t*8)); sparkle(cx + Math.cos(ang)*d, (top+bot)/2 + Math.sin(ang)*d*1.3, w*.2*a*(0.7+0.3*Math.sin(k+t*20)), a); }
    }
  }
  // ombre sur le buffet
  ctx.fillStyle = "rgba(60,120,100,.28)"; ctx.beginPath(); ctx.ellipse(cx + w*.06, bot + 1, w*.56, w*.09, 0, 0, Math.PI*2); ctx.fill();
  // halo de sélection
  if (selected){ ctx.save(); ctx.shadowColor = "rgba(255,255,255,1)"; ctx.shadowBlur = 22; rrect(ctx, x, top, w, bot-top, rad); ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fill(); ctx.restore(); }
  // verre arrière (transparence)
  rrect(ctx, x, top, w, bot-top, rad);
  const gb = ctx.createLinearGradient(x, 0, x+w, 0);
  gb.addColorStop(0, "rgba(255,255,255,.42)"); gb.addColorStop(.3, "rgba(230,250,255,.18)"); gb.addColorStop(.7, "rgba(230,250,255,.14)"); gb.addColorStop(1, "rgba(255,255,255,.38)");
  ctx.fillStyle = gb; ctx.fill();
  // contenu
  if (jam){
    const F = CONFIG.fruits[s[0]];
    const fillH = (bot - top - J.pad*1.4) * easeOut(p);
    ctx.save(); rrect(ctx, x+2, top, w-4, bot-top-2, rad); ctx.clip();
    const g = ctx.createLinearGradient(x, 0, x+w, 0);
    g.addColorStop(0, F.dark); g.addColorStop(.35, F.jam); g.addColorStop(.6, mix(F.jam,.25)); g.addColorStop(1, F.dark);
    ctx.fillStyle = g; ctx.fillRect(x, bot - fillH, w, fillH);
    ctx.fillStyle = rgba("#ffffff", .3); ctx.beginPath(); ctx.ellipse(cx, bot - fillH, w*.5, w*.07, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.28)";
    for (let k=0;k<7;k++){ const yy = bot - fillH*((k*37%100)/100) + 2; if (yy > bot-fillH+6) { circle(ctx, x + w*((k*53%80)/100+.1), yy, w*.045); ctx.fill(); } }
    // reflet qui passe sur la confiture
    const sweep = ((now*0.35 + i*0.21) % 1.6) - 0.3;
    const sg = ctx.createLinearGradient(x + w*sweep - w*.3, 0, x + w*sweep + w*.3, 0);
    sg.addColorStop(0,"rgba(255,255,255,0)"); sg.addColorStop(.5,"rgba(255,255,255,.28)"); sg.addColorStop(1,"rgba(255,255,255,0)");
    ctx.fillStyle = sg; ctx.fillRect(x, bot-fillH, w, fillH);
    ctx.restore();
    if (p < 1) for (let k = 0; k < s.length; k++){ const P = slotPos(J, k); drawFruit(s[k], P.x+dx, P.y + p*J.r*0.8, J.r*(1-p*0.9), 1+p*.3, 1 - p*0.5, false); }
  } else {
    for (let k = 0; k < s.length; k++){
      const isTop = k === s.length-1;
      if (isTop && G.flight && G.flight.to === i) continue;                // encore en vol
      if (isTop && selected){                                               // soulevé
        const P0 = slotPos(J,k), P1 = liftPos(J), t = easeOut(Math.min(1,(now-G.selT)/A.liftTime));
        const bob = Math.sin(now*6)*J.r*0.06*t;
        drawFruit(s[k], P0.x+dx, P0.y+(P1.y-P0.y)*t+bob, J.r);
        continue;
      }
      const P = slotPos(J,k);
      if (isTop && G.bounce && G.bounce.jar === i){                         // petit saut à l'arrivée
        const t = (now - G.bounce.t0) / A.bounceTime;
        if (t < 1){
          const hop = Math.abs(Math.sin(t*Math.PI*2)) * (1-t) * J.r * A.bounceHeight;
          const squash = t < .12 || (t > .45 && t < .58) ? .12*(1-t) : 0;
          drawFruit(s[k], P.x+dx, P.y - hop, J.r, 1+squash, 1-squash);
          continue;
        }
      }
      drawFruit(s[k], P.x+dx, P.y, J.r);
    }
  }
  // verre avant : reflets, épaisseur du fond, bord
  ctx.save();
  rrect(ctx, x, top, w, bot-top, rad); ctx.clip();
  const hl = ctx.createLinearGradient(x+w*.08, 0, x+w*.26, 0); hl.addColorStop(0,"rgba(255,255,255,.75)"); hl.addColorStop(1,"rgba(255,255,255,0)");
  ctx.fillStyle = hl; rrect(ctx, x+w*.08, top+w*.2, w*.18, (bot-top)*.68, w*.09); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.45)"; rrect(ctx, x+w*.8, top+w*.35, w*.06, (bot-top)*.35, w*.03); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(cx, bot - w*.04, w*.46, w*.08, 0, 0, Math.PI*2); ctx.fill();
  ctx.restore();
  rrect(ctx, x, top, w, bot-top, rad); ctx.strokeStyle = selected ? "#ffffff" : "rgba(255,255,255,.95)"; ctx.lineWidth = selected ? 4 : 2.5; ctx.stroke();
  rrect(ctx, x+2.5, top+2.5, w-5, bot-top-5, rad*.9); ctx.strokeStyle = "rgba(120,180,200,.25)"; ctx.lineWidth = 1; ctx.stroke();
  // col du bocal
  const nw = w*.86, nx = cx - nw/2, nh = w*.16, ny = top - nh*.55;
  rrect(ctx, nx, ny, nw, nh, nh*.4); ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = 2; ctx.stroke();
  // étiquette de confiture
  if (jam && p > .55){
    const F = CONFIG.fruits[s[0]];
    ctx.globalAlpha = Math.min(1,(p-.55)/.45);
    const lw = w*.84, lh = w*.5, ly = top + (bot-top)*0.42, lx = cx - lw/2;
    ctx.fillStyle = "rgba(0,0,0,.12)"; rrect(ctx, lx+2, ly+3, lw, lh, lh*.3); ctx.fill();
    rrect(ctx, lx, ly, lw, lh, lh*.3); ctx.fillStyle = "#fffaf3"; ctx.fill();
    ctx.strokeStyle = F.dark; ctx.lineWidth = 1.5; ctx.setLineDash([3,2]); rrect(ctx, lx+3, ly+3, lw-6, lh-6, lh*.25); ctx.stroke(); ctx.setLineDash([]);
    drawFruit(s[0], cx, ly + lh*.47, lh*.28, 1, 1, false);
    ctx.globalAlpha = 1;
  }
  drawLid(cx, ny, w, jam && p > .3 ? CONFIG.fruits[s[0]] : null, jam ? Math.min(1,(p-.3)/.4) : 0);
}
// couvercle : capsule + carré de tissu vichy noué d'un ruban
export function drawLid(cx, ny, w, F, k){
  const lw = w*1.02, lh = w*.2, lx = cx - lw/2, ly = ny - lh*.75;
  rrect(ctx, lx, ly, lw, lh, lh*.4); ctx.fillStyle = CONFIG.colors.lidMetal; ctx.fill();
  const color = F ? F.color : CONFIG.colors.lidCloth;
  // tissu : un dôme + pans festonnés
  const cw = w*1.26, top = ly - w*.16, hem = ly + lh*1.25;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - cw/2, hem);
  ctx.quadraticCurveTo(cx - cw*.52, top + w*.06, cx - cw*.3, top + w*.02);
  ctx.quadraticCurveTo(cx, top - w*.06, cx + cw*.3, top + w*.02);
  ctx.quadraticCurveTo(cx + cw*.52, top + w*.06, cx + cw/2, hem);
  const n = 7; for (let k2 = n; k2 >= 0; k2--){ const px = cx - cw/2 + k2*cw/n; ctx.lineTo(px, hem + (k2%2 ? w*.1 : 0)); }
  ctx.closePath();
  ctx.fillStyle = gingham(color, Math.max(3, w*.075)); ctx.fill();
  if (F && k < 1){ ctx.globalAlpha = 1 - k; ctx.fillStyle = gingham(CONFIG.colors.lidCloth, Math.max(3, w*.075)); ctx.fill(); ctx.globalAlpha = 1; }
  const sh = ctx.createLinearGradient(cx - cw/2, 0, cx + cw/2, 0);
  sh.addColorStop(0, "rgba(90,40,80,.22)"); sh.addColorStop(.35, "rgba(255,255,255,.15)"); sh.addColorStop(.65, "rgba(255,255,255,0)"); sh.addColorStop(1, "rgba(90,40,80,.25)");
  ctx.fillStyle = sh; ctx.fill();
  ctx.restore();
  // ficelle + nœud
  const ry = ly + lh*.8, rc = F ? F.dark : "#e0648d";
  ctx.strokeStyle = rc; ctx.lineWidth = Math.max(2, w*.045); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(cx - lw*.55, ry); ctx.quadraticCurveTo(cx, ry + w*.05, cx + lw*.55, ry); ctx.stroke();
  ctx.fillStyle = rc;
  for (const s of [-1,1]){ ctx.beginPath(); ctx.ellipse(cx + s*w*.09, ry + w*.01, w*.09, w*.055, s*.4, 0, Math.PI*2); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(cx, ry); ctx.lineTo(cx - w*.08, ry + w*.17); ctx.moveTo(cx, ry); ctx.lineTo(cx + w*.07, ry + w*.18); ctx.stroke();
  circle(ctx, cx, ry + w*.01, w*.04); ctx.fill();
}
