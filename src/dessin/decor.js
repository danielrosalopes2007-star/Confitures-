/* =====================================================================
   DÉCOR (dessiné une fois, puis réutilisé)
   ===================================================================== */
import { CONFIG } from "../config.js";
import { ctx, W, H, now, bgCache, U, circle, rrect, offscreen } from "./ecran.js";

export function kitchenBg(buffetY){
  const key = "k" + Math.round(buffetY);
  if (bgCache[key]) return bgCache[key];
  const C = CONFIG.colors, u = U(), [c, x] = offscreen(W, H);
  // papier peint à fleurs
  x.fillStyle = C.wall; x.fillRect(0,0,W,H);
  const step = 46*Math.max(u,.8);
  for (let row = 0, y = 0; y < buffetY + step; row++, y += step*0.87){
    for (let col = 0, px = (row%2)*step/2; px < W + step; col++, px += step){
      if ((row + col) % 3 === 0){ flower(x, px, y, step*.16, (row+col)%2 ? C.wallFlower : C.wallFlower2); }
      else { x.fillStyle = C.wallDot; circle(x, px, y, step*.05); x.fill(); }
    }
  }
  // fenêtre ronde sur le verger (si la place le permet)
  const wr = Math.min(W*.16, 90*u), wx = W - wr - 24*u, wy = buffetY - wr*2.9;
  if (wy - wr > 300*u && W > 500){
    circle(x, wx, wy, wr+8*u); x.fillStyle = "#ffffff"; x.fill();
    x.save(); circle(x, wx, wy, wr); x.clip();
    const sg = x.createLinearGradient(0, wy-wr, 0, wy+wr); sg.addColorStop(0, C.sky); sg.addColorStop(1, C.sky2); x.fillStyle = sg; x.fillRect(wx-wr, wy-wr, wr*2, wr*2);
    x.fillStyle = C.hill2; x.beginPath(); x.ellipse(wx, wy+wr*1.1, wr*1.5, wr*.7, 0, 0, Math.PI*2); x.fill();
    tree(x, wx - wr*.35, wy + wr*.25, wr*.32, "#ff8fb1"); tree(x, wx + wr*.4, wy + wr*.35, wr*.26, "#ffb38a");
    x.restore();
    x.strokeStyle = "#ffffff"; x.lineWidth = 5*u; x.beginPath(); x.moveTo(wx-wr, wy); x.lineTo(wx+wr, wy); x.moveTo(wx, wy-wr); x.lineTo(wx, wy+wr); x.stroke();
  }
  // guirlande de fanions
  const fy = -2*u; x.strokeStyle = "#ffffff"; x.lineWidth = 2; x.beginPath(); x.moveTo(0, fy); x.quadraticCurveTo(W/2, fy + 14*u, W, fy); x.stroke();
  const flags = Math.ceil(W / (38*u));
  for (let k = 0; k <= flags; k++){
    const t = k/flags, px = t*W, py = fy + 4*(7*u)*t*(1-t);
    x.fillStyle = CONFIG.colors.confetti[k % 6]; x.beginPath(); x.moveTo(px-11*u, py); x.lineTo(px+11*u, py); x.lineTo(px, py + 15*u); x.closePath(); x.fill();
  }
  // buffet menthe
  const by = buffetY;
  x.fillStyle = "rgba(90,60,90,.12)"; x.fillRect(0, by - 4, W, 8);
  const tg = x.createLinearGradient(0, by, 0, by + 18*u); tg.addColorStop(0, C.buffetTop); tg.addColorStop(1, C.buffet);
  x.fillStyle = tg; rrect(x, -10, by, W + 20, 18*u, 6*u); x.fill();
  x.fillStyle = C.buffetEdge; x.fillRect(0, by + 18*u, W, 4*u);
  const fg = x.createLinearGradient(0, by + 22*u, 0, H); fg.addColorStop(0, C.buffet); fg.addColorStop(1, C.buffetDark);
  x.fillStyle = fg; x.fillRect(0, by + 22*u, W, H);
  // portes du buffet avec moulures + boutons
  const doors = W > 600 ? 3 : 2, dw = (W - 40*u) / doors, dy = by + 40*u, dh = H - dy - 20*u;
  for (let k = 0; k < doors; k++){
    const dx = 20*u + k*dw;
    rrect(x, dx + 6*u, dy, dw - 12*u, dh, 14*u); x.fillStyle = "rgba(255,255,255,.14)"; x.fill();
    x.strokeStyle = "rgba(60,140,110,.35)"; x.lineWidth = 3*u; x.stroke();
    rrect(x, dx + 18*u, dy + 12*u, dw - 36*u, dh - 24*u, 10*u); x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 2*u; x.stroke();
    x.fillStyle = C.knob; circle(x, dx + dw/2, dy + 28*u, 6*u); x.fill(); x.fillStyle = "rgba(255,255,255,.6)"; circle(x, dx + dw/2 - 2*u, dy + 26*u, 2*u); x.fill();
  }
  // nappe en dentelle sur le dessus
  x.fillStyle = "rgba(255,255,255,.75)";
  for (let px = 0; px < W; px += 16*u){ x.beginPath(); x.arc(px + 8*u, by + 22*u, 8*u, 0, Math.PI); x.fill(); }
  return bgCache[key] = c;
}
export function flower(x, px, py, r, color){
  x.fillStyle = color;
  for (let k=0;k<5;k++){ const t = k/5*Math.PI*2; circle(x, px + Math.cos(t)*r, py + Math.sin(t)*r, r*.75); x.fill(); }
  x.fillStyle = "#ffe08a"; circle(x, px, py, r*.55); x.fill();
}
export function tree(x, px, py, r, fruit){
  x.fillStyle = "#c9956b"; rrect(x, px - r*.15, py, r*.3, r*1.3, r*.1); x.fill();
  x.fillStyle = "#8fdcb0"; circle(x, px, py - r*.2, r); x.fill(); circle(x, px - r*.6, py + r*.1, r*.7); x.fill(); circle(x, px + r*.6, py + r*.1, r*.7); x.fill();
  x.fillStyle = fruit; for (const [a,b] of [[-.4,-.4],[.3,-.6],[.5,.1],[-.6,.2],[0,0]]){ circle(x, px + a*r, py + b*r, r*.13); x.fill(); }
}
export function orchardBg(){
  if (bgCache.map) return bgCache.map;
  const C = CONFIG.colors, u = U(), [c, x] = offscreen(W, H);
  const g = x.createLinearGradient(0,0,0,H*.5); g.addColorStop(0, C.sky); g.addColorStop(1, C.sky2); x.fillStyle = g; x.fillRect(0,0,W,H);
  // soleil doux
  const sg = x.createRadialGradient(W*.82, H*.12, 0, W*.82, H*.12, 90*u); sg.addColorStop(0,"rgba(255,240,180,1)"); sg.addColorStop(.4,"rgba(255,236,170,.8)"); sg.addColorStop(1,"rgba(255,236,170,0)");
  x.fillStyle = sg; x.fillRect(0,0,W,H*.4);
  x.fillStyle = C.hill2; x.beginPath(); x.moveTo(0,H*.33); x.quadraticCurveTo(W*.3,H*.23,W*.6,H*.31); x.quadraticCurveTo(W*.85,H*.37,W,H*.28); x.lineTo(W,H); x.lineTo(0,H); x.fill();
  for (let k=0;k<7;k++) tree(x, W*(.06 + k*.15), H*(.29 + (k%2)*.03), 20*u, CONFIG.colors.confetti[k%6]);
  x.fillStyle = C.hill; x.beginPath(); x.moveTo(0,H*.42); x.quadraticCurveTo(W*.5,H*.34,W,H*.45); x.lineTo(W,H); x.lineTo(0,H); x.fill();
  // fleurs dans l'herbe
  for (let k=0;k<40;k++){ const px = (k*97.3 % 1)*0 + ((k*137) % 100)/100*W, py = H*.47 + ((k*53) % 100)/100*H*.5; flower(x, px, py, 4*u, k%3 ? "#ffffff" : "#ffc7d8"); }
  return bgCache.map = c;
}
// nuages qui flottent au-dessus du verger
export function clouds(){
  const u = U();
  ctx.fillStyle = "rgba(255,255,255,.95)";
  for (const [cx,cy,s] of [[.18,.12,1],[.62,.2,.8],[.42,.06,.6]]){ const x=W*cx+Math.sin(now*.25+cx*9)*12, y=H*cy, r=26*u*s; circle(ctx,x,y,r); ctx.fill(); circle(ctx,x+r,y+r*.2,r*.8); ctx.fill(); circle(ctx,x-r,y+r*.25,r*.7); ctx.fill(); }
}
