/* =====================================================================
   INTERFACE (textes, boutons, pièces, étoiles, étincelles, confettis)
   ===================================================================== */
import { CONFIG } from "../config.js";
import { ctx, W, H, buttons, U, circle, rrect, mix } from "./ecran.js";
import { save } from "../systems/sauvegarde.js";

export function sparkle(x, y, r, a){
  if (r <= 0) return;
  ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = "#ffffff"; ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0,-r); ctx.quadraticCurveTo(0,0,r,0); ctx.quadraticCurveTo(0,0,0,r); ctx.quadraticCurveTo(0,0,-r,0); ctx.quadraticCurveTo(0,0,0,-r); ctx.fill();
  ctx.fillStyle = "#fff3a8"; circle(ctx,0,0,r*.25); ctx.fill();
  ctx.restore();
}
export function text(str, x, y, size, color = CONFIG.colors.ink, align = "center", weight = 600){
  ctx.font = `${weight} ${size}px ${CONFIG.font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}
export function wrap(str, maxW, size, weight = 600){
  ctx.font = `${weight} ${size}px ${CONFIG.font}`;
  const words = str.split(" "), lines = []; let cur = "";
  for (const w of words){ const t = cur ? cur+" "+w : w; if (ctx.measureText(t).width > maxW && cur){ lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
export function button(label, x, y, w, h, onTap, opts = {}){
  const bg = opts.bg || CONFIG.colors.button, fg = opts.fg || CONFIG.colors.buttonInk;
  ctx.fillStyle = opts.shade || "rgba(200,80,130,.35)"; rrect(ctx, x, y+5, w, h, h/2); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y+h); g.addColorStop(0, mix(bg.startsWith("#")?bg:"#ffffff", .25)); g.addColorStop(1, bg);
  ctx.fillStyle = bg.startsWith("#") ? g : bg; rrect(ctx, x, y, w, h, h/2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.35)"; rrect(ctx, x+h*.3, y+h*.1, w-h*.6, h*.26, h*.13); ctx.fill();
  text(label, x+w/2, y+h/2+1, opts.size || h*.42, fg, "center", 700);
  buttons.push({ x, y, w, h, onTap });
}
export function coin(x, y, r){
  circle(ctx,x,y,r); ctx.fillStyle = CONFIG.colors.coinDark; ctx.fill();
  const g = ctx.createRadialGradient(x-r*.3,y-r*.3,0,x,y,r); g.addColorStop(0,"#fff1b8"); g.addColorStop(1,CONFIG.colors.coin);
  circle(ctx,x,y,r*.82); ctx.fillStyle = g; ctx.fill();
  star(x, y+r*.03, r*.42, true, CONFIG.colors.coinDark);
}
export function coinPill(xr, y, u){
  const s = String(save.coins), h = 40*u;
  ctx.font = `700 ${22*u}px ${CONFIG.font}`; const w = ctx.measureText(s).width + h*1.4;
  ctx.fillStyle = "rgba(255,255,255,.9)"; rrect(ctx, xr-w, y, w, h, h/2); ctx.fill();
  coin(xr-w+h*.5, y+h/2, h*.36); text(s, xr - h*.35, y+h/2+1, 22*u, CONFIG.colors.ink, "right", 700);
}
export function star(x, y, r, on, fill){
  ctx.beginPath();
  for (let a=0;a<10;a++){ const t=a/10*Math.PI*2-Math.PI/2, d=a%2? r*.48 : r; ctx.lineTo(x+Math.cos(t)*d, y+Math.sin(t)*d); }
  ctx.closePath(); ctx.fillStyle = fill || (on ? CONFIG.colors.coin : "rgba(90,61,92,.15)"); ctx.fill();
  if (on && !fill){ ctx.strokeStyle = CONFIG.colors.coinDark; ctx.lineWidth = Math.max(1, r*.12); ctx.lineJoin = "round"; ctx.stroke(); }
}
export function title(str, x, y, size){
  ctx.font = `700 ${size}px ${CONFIG.font}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = size*.22; ctx.strokeText(str, x, y);
  ctx.fillStyle = CONFIG.colors.accent; ctx.fillText(str, x, y);
}

/* =====================================================================
   CONFETTIS
   ===================================================================== */
export let confetti = [];
export function clearConfetti(){ confetti = []; }
export function launchConfetti(){
  const A = CONFIG.anim, cols = CONFIG.colors.confetti, u = U();
  for (let k = 0; k < A.confettiCount; k++){
    const fromLeft = k % 2 === 0;
    confetti.push({
      x: fromLeft ? -10 : W + 10, y: H * (.35 + Math.random()*.25),
      vx: (fromLeft ? 1 : -1) * (250 + Math.random()*520) * Math.max(u,.8), vy: -(500 + Math.random()*650) * Math.max(u,.8),
      r: Math.random()*Math.PI, vr: (Math.random()-.5)*12, w: (6 + Math.random()*7)*u, h: (9 + Math.random()*8)*u,
      c: cols[k % cols.length], round: k % 5 === 0, life: 0
    });
  }
}
export function drawConfetti(dt){
  const g = CONFIG.anim.confettiGravity;
  confetti = confetti.filter(p => p.y < H + 40 && p.life < 6);
  for (const p of confetti){
    p.life += dt; p.vy += g*dt; p.vx *= Math.pow(.35, dt); p.vy = Math.min(p.vy, 380);
    p.x += (p.vx + Math.sin(p.life*6 + p.r)*40)*dt; p.y += p.vy*dt; p.r += p.vr*dt;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
    if (p.round){ circle(ctx, 0, 0, p.w*.5); ctx.fill(); }
    else { ctx.scale(1, Math.cos(p.life*8 + p.r)); ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h); }
    ctx.restore();
  }
}
export function burstConfetti(x, y, n, cols){
  const u = Math.max(U(), .8);
  for (let k = 0; k < n; k++){
    const a = -Math.PI/2 + (Math.random() - .5)*2.2, v = (250 + Math.random()*450)*u;
    confetti.push({ x, y, vx: Math.cos(a)*v, vy: Math.sin(a)*v, r: Math.random()*3, vr: (Math.random()-.5)*12,
      w: (5 + Math.random()*6)*u, h: (8 + Math.random()*7)*u, c: (cols || CONFIG.colors.confetti)[k % (cols || CONFIG.colors.confetti).length], round: k % 4 === 0, life: 0 });
  }
}
