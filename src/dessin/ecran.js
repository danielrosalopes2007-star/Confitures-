/* =====================================================================
   ÉCRAN : taille, temps, zones touchables, petits outils de dessin
   Toutes les scènes dessinent dans le même canvas (ctx), en pixels CSS.
   ===================================================================== */
export let ctx = null, W = 0, H = 0, DPR = 1, now = 0;
export let buttons = [];          // zones touchables reconstruites à chaque image
export let bgCache = {};          // décors déjà dessinés
export function setContext(c){ ctx = c; }
export function setSize(w, h, dpr){ W = w; H = h; DPR = dpr; bgCache = {}; }
export function setNow(t){ now = t; }
export function setButtons(list){ buttons = list; }
export function clearBgCache(){ bgCache = {}; }

export const U = () => Math.min(W / 420, H / 760, 1.9);   // unité d'échelle pour textes et boutons

export function circle(c,x,y,r){ c.beginPath(); c.arc(x,y,r,0,Math.PI*2); }
export function rrect(c,x,y,w,h,r){ c.beginPath(); c.roundRect(x,y,w,h,r); }
export function mix(hex, k, to = 255){
  const n = parseInt(hex.slice(1),16), r=n>>16, g=n>>8&255, b=n&255, f = v => Math.round(v+(to-v)*k);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
export const rgba = (hex, a) => { const n = parseInt(hex.slice(1),16); return `rgba(${n>>16},${n>>8&255},${n&255},${a})`; };
export const easeOut = t => 1 - (1-t)*(1-t);
export const easeInOut = t => t<.5 ? 2*t*t : 1 - Math.pow(-2*t+2,2)/2;
export function offscreen(w, h){ const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w*DPR)); c.height = Math.max(1, Math.ceil(h*DPR)); const x = c.getContext("2d"); x.scale(DPR, DPR); return [c, x]; }
