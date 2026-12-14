/* =====================================================================
   FRUITS : dessinés une fois dans une petite image (cache), puis copiés
   ===================================================================== */
import { CONFIG } from "../config.js";
import { ctx, DPR, circle, rrect, mix, rgba, offscreen } from "./ecran.js";

export const fruitCache = {};
export function fruitSprite(id, r){
  const R = Math.max(8, Math.ceil(r/6)*6), key = id + R + "_" + DPR;
  if (fruitCache[key]) return fruitCache[key];
  const S = R*3, [c, x] = offscreen(S, S);
  x.translate(S/2, S/2);
  paintFruit(x, id, R);
  return fruitCache[key] = { c, R, S };
}
export function paintFruit(x, id, r){
  const F = CONFIG.fruits[id];
  x.save();
  if (id === "c") x.scale(1.1, 0.96);
  if (id === "k"){
    // kiwi coupé : peau duveteuse, chair dégradée, rayons, pépins, cœur
    const g0 = x.createRadialGradient(-r*.3,-r*.3,r*.2,0,0,r); g0.addColorStop(0,"#c2905e"); g0.addColorStop(1,"#7a4f2a");
    circle(x,0,0,r); x.fillStyle = g0; x.fill();
    x.strokeStyle = "rgba(255,230,190,.35)"; x.lineWidth = r*.03;
    for (let a=0;a<40;a++){ const t=a/40*Math.PI*2; x.beginPath(); x.moveTo(Math.cos(t)*r*.9,Math.sin(t)*r*.9); x.lineTo(Math.cos(t)*r*1.02,Math.sin(t)*r*1.02); x.stroke(); }
    const g = x.createRadialGradient(0,0,r*.15,0,0,r*.86); g.addColorStop(0,"#f4ffd0"); g.addColorStop(.35,"#c8f07a"); g.addColorStop(1,F.color);
    circle(x,0,0,r*.86); x.fillStyle = g; x.fill();
    x.strokeStyle = "rgba(255,255,255,.45)"; x.lineWidth = r*.025;
    for (let a=0;a<24;a++){ const t=a/24*Math.PI*2; x.beginPath(); x.moveTo(Math.cos(t)*r*.25,Math.sin(t)*r*.25); x.lineTo(Math.cos(t)*r*.8,Math.sin(t)*r*.8); x.stroke(); }
    x.fillStyle = "#2d1c10";
    for (let a=0;a<14;a++){ const t=a/14*Math.PI*2; x.beginPath(); x.ellipse(Math.cos(t)*r*.42,Math.sin(t)*r*.42,r*.045,r*.09,t+Math.PI/2,0,Math.PI*2); x.fill(); }
    circle(x,0,0,r*.2); x.fillStyle = "#fbffe6"; x.fill();
  } else {
    // corps : dégradé bonbon + contour doux
    const g = x.createRadialGradient(-r*.35,-r*.45,r*.05,0,0,r*1.05);
    g.addColorStop(0, mix(F.color,.55)); g.addColorStop(.55, F.color); g.addColorStop(1, F.dark);
    circle(x,0,0,r); x.fillStyle = g; x.fill();
    // lumière rebondie en bas à droite
    x.save(); circle(x,0,0,r); x.clip();
    const g2 = x.createRadialGradient(r*.55,r*.7,0,r*.55,r*.7,r*.8); g2.addColorStop(0,"rgba(255,255,255,.35)"); g2.addColorStop(1,"rgba(255,255,255,0)");
    x.fillStyle = g2; x.fillRect(-r,-r,2*r,2*r);
    // ombre interne sous la couronne
    const g3 = x.createLinearGradient(0,-r,0,-r*.5); g3.addColorStop(0, rgba("#000000",.12)); g3.addColorStop(1,"rgba(0,0,0,0)");
    x.fillStyle = g3; x.fillRect(-r,-r,2*r,r);
    // détails propres à chaque fruit
    if (id === "f"){
      for (let k=0;k<16;k++){ const t=k*2.399, d=Math.sqrt((k+.5)/16)*r*.82, px=Math.cos(t)*d, py=Math.sin(t)*d*.9+r*.05;
        if (py < -r*.55) continue;
        x.fillStyle = rgba("#8a0f2e",.35); x.beginPath(); x.ellipse(px,py+r*.02,r*.05,r*.075,0,0,Math.PI*2); x.fill();
        x.fillStyle = "#ffe9a8"; x.beginPath(); x.ellipse(px,py,r*.035,r*.06,0,0,Math.PI*2); x.fill(); }
    }
    if (id === "o" || id === "c"){
      x.fillStyle = "rgba(255,255,255,.22)";
      for (let k=0;k<40;k++){ const t=k*2.399, d=Math.sqrt((k+.5)/40)*r*.95; circle(x,Math.cos(t)*d,Math.sin(t)*d,r*.025); x.fill(); }
    }
    if (id === "m"){ x.fillStyle = "rgba(230,235,255,.22)"; x.beginPath(); x.ellipse(r*.1,r*.2,r*.8,r*.6,0,0,Math.PI*2); x.fill(); }
    if (id === "r"){ x.fillStyle = "rgba(255,255,255,.12)"; circle(x,r*.3,r*.35,r*.45); x.fill(); }
    x.restore();
    x.strokeStyle = rgba(F.dark.startsWith("#")?F.dark:"#000000", .5); x.lineWidth = r*.05; circle(x,0,0,r*.975); x.stroke();
    // reflets brillants
    x.fillStyle = "rgba(255,255,255,.85)"; x.beginPath(); x.ellipse(-r*.4,-r*.46,r*.24,r*.13,-.65,0,Math.PI*2); x.fill();
    x.fillStyle = "rgba(255,255,255,.9)"; circle(x,-r*.12,-r*.62,r*.05); x.fill();
    // couronnes, feuilles, queues
    if (id === "f"){
      for (const a of [-1.1,-.55,0,.55,1.1]){ x.save(); x.translate(0,-r*.86); x.rotate(a);
        const lg = x.createLinearGradient(0,0,0,-r*.42); lg.addColorStop(0,"#2f9e4f"); lg.addColorStop(1,"#6fdc7f");
        x.fillStyle = lg; x.beginPath(); x.ellipse(0,-r*.17,r*.1,r*.24,0,0,Math.PI*2); x.fill(); x.restore(); }
      x.fillStyle = "#3a8f4a"; rrect(x,-r*.04,-r*1.22,r*.08,r*.26,r*.04); x.fill();
    }
    if (id === "o" || id === "c"){
      x.fillStyle = "#7a5a2a"; circle(x, id === "c" ? -r*.98 : 0, id === "c" ? 0 : -r*.95, r*.07); x.fill();
    }
    if (id === "o" || id === "r"){
      x.save(); x.translate(r*.08,-r*.98); x.rotate(.7);
      const lg = x.createLinearGradient(0,-r*.2,r*.5,0); lg.addColorStop(0,"#5ccf6a"); lg.addColorStop(1,"#2f9e4f");
      x.fillStyle = lg; x.beginPath(); x.ellipse(r*.25,0,r*.26,r*.12,0,0,Math.PI*2); x.fill();
      x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = r*.025; x.beginPath(); x.moveTo(r*.03,0); x.lineTo(r*.45,0); x.stroke(); x.restore();
    }
    if (id === "c"){ x.fillStyle = F.dark; x.beginPath(); x.ellipse(r*1.0,0,r*.09,r*.07,0,0,Math.PI*2); x.fill(); }
    if (id === "m"){ x.fillStyle = F.dark; x.beginPath(); for (let a=0;a<10;a++){ const t=a/10*Math.PI*2-Math.PI/2, d=a%2? r*.08 : r*.19; x.lineTo(Math.cos(t)*d, -r*.76+Math.sin(t)*d*.55); } x.fill();
      x.fillStyle = "#2a2a80"; circle(x,0,-r*.76,r*.05); x.fill(); }
    if (id === "r"){ x.strokeStyle = "#6b7a3a"; x.lineWidth = r*.09; x.lineCap = "round"; x.beginPath(); x.moveTo(0,-r*.88); x.quadraticCurveTo(-r*.05,-r*1.2,-r*.25,-r*1.25); x.stroke(); }
  }
  x.restore();
  // petit visage
  const ey = id === "k" ? -r*.04 : r*.06, ex = r*.27;
  x.fillStyle = "#3b2235"; for (const s of [-1,1]){ x.beginPath(); x.ellipse(s*ex, ey, r*.085, r*.11, 0, 0, Math.PI*2); x.fill(); }
  x.fillStyle = "#fff"; for (const s of [-1,1]){ circle(x, s*ex - r*.03, ey - r*.045, r*.035); x.fill(); }
  x.strokeStyle = "#3b2235"; x.lineWidth = Math.max(1, r*.065); x.lineCap = "round";
  x.beginPath(); x.arc(0, ey + r*.1, r*.12, .18*Math.PI, .82*Math.PI); x.stroke();
  x.fillStyle = "rgba(255,110,150,.45)"; for (const s of [-1,1]){ x.beginPath(); x.ellipse(s*r*.47, ey+r*.17, r*.11, r*.065, 0, 0, Math.PI*2); x.fill(); }
}
// dessine un fruit + son ombre portée ; sx/sy = écrasement pour les animations
export function drawFruit(id, x, y, r, sx = 1, sy = 1, shadow = true){
  if (shadow){ ctx.fillStyle = "rgba(90,40,80,.16)"; ctx.beginPath(); ctx.ellipse(x + r*.08, y + r*.95, r*.72*sx, r*.16, 0, 0, Math.PI*2); ctx.fill(); }
  const sp = fruitSprite(id, r), k = r / sp.R, s = sp.S * k;
  ctx.save(); ctx.translate(x, y + r*(1-sy)); ctx.scale(sx, sy);
  ctx.drawImage(sp.c, -s/2, -s/2, s, s);
  ctx.restore();
}

/* =====================================================================
   TISSU VICHY (motif à carreaux, par couleur)
   ===================================================================== */
export const ginghamCache = {};
export function gingham(color, cell){
  const key = color + cell + "_" + DPR;
  if (ginghamCache[key]) return ginghamCache[key];
  const [c, x] = offscreen(cell*2, cell*2);
  x.fillStyle = "#fffafc"; x.fillRect(0,0,cell*2,cell*2);
  x.fillStyle = rgba(color.startsWith("#")?color:"#ff9ebb", .45); x.fillRect(0,0,cell,cell*2); x.fillRect(0,0,cell*2,cell);
  x.fillStyle = rgba(color.startsWith("#")?color:"#ff9ebb", .45); x.fillRect(0,0,cell,cell);
  const p = ctx.createPattern(c, "repeat"); p.setTransform(new DOMMatrix().scale(1/DPR));
  return ginghamCache[key] = p;
}

// petite icône "confiture de n'importe quel fruit"
export function drawJamIcon(x, y, r){
  ctx.fillStyle = "#ffffff"; rrect(ctx, x-r*.8, y-r*.7, r*1.6, r*1.7, r*.35); ctx.fill();
  ctx.fillStyle = CONFIG.fruits.f.jam; rrect(ctx, x-r*.7, y-r*.2, r*1.4, r*1.1, r*.3); ctx.fill();
  ctx.fillStyle = CONFIG.colors.lidCloth; rrect(ctx, x-r*.95, y-r*1.05, r*1.9, r*.45, r*.15); ctx.fill();
}
