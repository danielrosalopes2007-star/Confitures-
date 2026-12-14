/* =====================================================================
   ÉCRAN : un niveau (les bocaux)
   ===================================================================== */
import { CONFIG } from "../config.js";
import { ctx, W, H, now, buttons, setButtons, U, rrect, easeOut, easeInOut } from "../dessin/ecran.js";
import { kitchenBg } from "../dessin/decor.js";
import { drawFruit, drawJamIcon } from "../dessin/fruits.js";
import { text, wrap, title, button, coin, coinPill, star, launchConfetti, clearConfetti } from "../dessin/interface.js";
import { jarLayout, slotPos, liftPos, drawJar } from "../dessin/bocaux.js";
import { isJam, jamCounts, goalMet, moveError, legalMoves, applyMove } from "../systems/regles.js";
import { movesOf, isHard, verified, goalText, missingText } from "../systems/niveaux.js";
import { perks, winReward, applyWin } from "../systems/pieces.js";
import { save, persist } from "../systems/sauvegarde.js";
import { EcranScene } from "./EcranScene.js";
import { jouer } from "../sons/sons.js";

let G = null;   // partie en cours (null hors d'un niveau)

export class Niveau extends EcranScene {
  constructor(){ super("Niveau"); }
  init(data){ startLevel(data.idx || 0); }
  demarrer(){ this.events.once("shutdown", () => { G = null; }); }
  dessiner(){ drawGame(this); }
  apresDessin(){ if (G && G.end){ if (now < G.endAt) setButtons([]); else setButtons(buttons.slice(-2)); } }  // fin : seuls ses 2 boutons
  toucheAilleurs(){ if (G && G.sel >= 0 && !G.end) G.sel = -1; }   // toucher ailleurs = annuler la sélection
}

// pour les tests automatiques : centre des bocaux à l'écran
export const jarCenters = () => G ? jarLayout(G.jars.length, G.minTop).map(J => [J.cx, (J.top + J.bottom)/2]) : [];

export function startLevel(idx){
  const L = CONFIG.levels[idx], P = perks(save);
  const jars = L.jars.slice();
  const extraJar = isHard(idx) ? P.extraJar : 0;
  for (let k = 0; k < extraJar; k++) jars.push("");
  const movesStart = movesOf(idx) + P.extraMoves;
  G = { idx, jars, movesStart, movesLeft: movesStart, sel: -1, selT: 0, minTop: 0,
        flight: null, bounce: null, shake: {}, jamAnim: {}, toast: null, end: null, endAt: 0, result: null };
  clearConfetti();
  const bonus = [];
  if (P.extraMoves) bonus.push(`+${P.extraMoves} coups`);
  if (extraJar) bonus.push(`+${extraJar} bocal vide`);
  if (bonus.length) toast("Bonus de ta confiturerie : " + bonus.join(" et ") + " !");
}

function drawGame(scene){
  const u = U(), C = CONFIG.colors, L = CONFIG.levels[G.idx];
  // mesure de la carte objectif pour placer les bocaux en dessous
  const cw = Math.min(W - 28, 560), cx = (W - cw)/2, cy = 84*u;
  const lines = wrap(goalText(L.goal), cw - 40, 22*u, 700);
  const ch = 30*u + lines.length*28*u + 52*u;
  const my = cy + ch + 44*u;
  G.minTop = my + 30*u;
  const JL = jarLayout(G.jars.length, G.minTop), bot = JL[0].bottom;
  ctx.drawImage(kitchenBg(bot), 0, 0, W, H);
  // barre du haut
  button("‹ Carte", 14, 22*u, 104*u, 44*u, () => scene.scene.start("Carte"), { bg: C.button2, fg: C.ink, size: 19*u });
  if (!G) return;
  title("Niveau " + (G.idx+1), W/2, 44*u, 28*u);
  if (L.rest){ ctx.fillStyle = C.rest; rrect(ctx, W/2 + 60*u, 32*u, 56*u, 22*u, 11*u); ctx.fill(); text("repos", W/2 + 88*u, 43*u+1, 13*u, "#fff", "center", 700); }
  coinPill(W - 14, 24*u, u*.9);
  // carte objectif
  ctx.fillStyle = "rgba(200,90,140,.18)"; rrect(ctx, cx, cy+6, cw, ch, 24*u); ctx.fill();
  ctx.fillStyle = C.card; rrect(ctx, cx, cy, cw, ch, 24*u); ctx.fill();
  ctx.strokeStyle = C.cardEdge; ctx.lineWidth = 3; ctx.setLineDash([8,6]); rrect(ctx, cx+7, cy+7, cw-14, ch-14, 18*u); ctx.stroke(); ctx.setLineDash([]);
  text("Objectif", cx + cw/2, cy + 18*u, 14*u, C.accent, "center", 700);
  lines.forEach((l,k) => text(l, cx + cw/2, cy + 42*u + k*28*u, 22*u, C.ink, "center", 700));
  const cnt = jamCounts(G.jars), py = cy + 42*u + lines.length*28*u + 14*u;
  const chipW = 92*u, tot = L.goal.length*chipW + (L.goal.length-1)*10*u;
  L.goal.forEach(([f,n],k) => {
    const x = cx + cw/2 - tot/2 + k*(chipW+10*u), done = (cnt[f]||0) >= n;
    ctx.fillStyle = done ? "#c9f4e2" : "#ffeef4"; rrect(ctx, x, py-15*u, chipW, 30*u, 15*u); ctx.fill();
    if (f === "*") drawJamIcon(x+18*u, py, 11*u); else drawFruit(f, x+18*u, py, 11*u, 1, 1, false);
    text(`${Math.min(cnt[f]||0,n)} / ${n}`, x + chipW*.62, py+1, 18*u, done ? "#2f8f68" : C.ink, "center", 700);
  });
  // coups restants
  const low = G.movesLeft <= 3;
  ctx.fillStyle = "rgba(200,90,140,.18)"; rrect(ctx, W/2 - 80*u, my - 26*u + 5, 160*u, 52*u, 26*u); ctx.fill();
  ctx.fillStyle = low ? C.accent : "#ffffff"; rrect(ctx, W/2 - 80*u, my - 26*u, 160*u, 52*u, 26*u); ctx.fill();
  text(String(G.movesLeft), W/2 - 30*u, my+2, 32*u, low ? "#fff" : C.ink, "center", 700);
  text(G.movesLeft > 1 ? "coups" : "coup", W/2 + 22*u, my+3, 20*u, low ? "#fff" : C.ink, "center", 600);
  // bocaux
  G.jars.forEach((s,i) => drawJar(G, JL[i], s, i));
  JL.forEach((J,i) => buttons.push({ x: J.x - J.w*CONFIG.jarGapRatio/2, y: J.top - J.r*3, w: J.w*(1+CONFIG.jarGapRatio), h: J.bottom - J.top + J.r*3 + 30, onTap: () => tapJar(i) }));
  // fruit en vol (arc rapide)
  if (G.flight){
    const f = G.flight, t = Math.min(1, (now - f.t0)/CONFIG.anim.flyTime), e = easeInOut(t);
    const mx = (f.a.x + f.b.x)/2, my2 = Math.min(f.a.y, f.b.y) - 40*u - Math.abs(f.a.x - f.b.x)*.18;
    const x = (1-e)*(1-e)*f.a.x + 2*(1-e)*e*mx + e*e*f.b.x, y = (1-e)*(1-e)*f.a.y + 2*(1-e)*e*my2 + e*e*f.b.y;
    const stretch = Math.sin(t*Math.PI)*.12;
    drawFruit(f.fruit, x, y, JL[0].r, 1-stretch, 1+stretch);
    if (t >= 1) land();
  }
  button("Recommencer", W/2 - 90*u, H - 78*u, 180*u, 50*u, () => startLevel(G.idx), { bg: C.button2, fg: C.ink, size: 20*u, shade: "rgba(60,120,90,.3)" });
  // message (toast)
  if (G.toast && now - G.toast.t < 1.8){
    const a = Math.min(1, (1.8 - (now - G.toast.t))*3);
    ctx.globalAlpha = a; const tw = Math.min(W-30, 460), ty = bot + 70*u;
    const tl = wrap(G.toast.text, tw - 30, 17*u);
    ctx.fillStyle = "rgba(90,61,92,.92)"; rrect(ctx, W/2-tw/2, ty, tw, 18*u + tl.length*22*u, 16*u); ctx.fill();
    tl.forEach((l,k) => text(l, W/2, ty + 20*u + k*22*u, 17*u, "#fff"));
    ctx.globalAlpha = 1;
  }
  if (G.end && now >= G.endAt) drawEnd(scene);
}

function tapJar(i){
  if (G.flight || G.end) return;
  const s = G.jars[i];
  if (G.sel < 0){
    if (!s.length){ jouer("refus"); return toast("Ce bocal est vide. Touche d'abord un bocal avec des fruits."); }
    if (isJam(s)){ jouer("refus"); return toast("Cette confiture est fermée, on n'y touche plus !"); }
    G.sel = i; G.selT = now; jouer("prendre"); return;
  }
  if (G.sel === i){ G.sel = -1; jouer("poser"); return; }
  const from = G.sel, err = moveError(G.jars, from, i);
  if (err){ G.shake[i] = now; toast(err); G.sel = -1; jouer("refus"); return; }
  const JL = jarLayout(G.jars.length, G.minTop);
  const fruit = G.jars[from].slice(-1);
  const liftT = easeOut(Math.min(1,(now-G.selT)/CONFIG.anim.liftTime));
  const P0 = slotPos(JL[from], G.jars[from].length-1), P1 = liftPos(JL[from]);
  const a = { x: P0.x, y: P0.y + (P1.y-P0.y)*liftT };
  G.jars = applyMove(G.jars, from, i);
  G.movesLeft--;
  G.flight = { fruit, to: i, a, b: slotPos(JL[i], G.jars[i].length-1), t0: now };
  G.sel = -1;
}
function land(){
  const i = G.flight.to; G.flight = null;
  const A = CONFIG.anim;
  let delay = 0;
  if (isJam(G.jars[i])){ G.jamAnim[i] = now; delay = A.jamTime + A.glowTime*0.25; jouer("pop", G.jars[i].length); jouer("confiture"); }
  else { G.bounce = { jar: i, t0: now }; jouer("pop", G.jars[i].length); }
  const L = CONFIG.levels[G.idx];
  if (goalMet(G.jars, L.goal)) return finish("win", delay);
  if (G.movesLeft <= 0) return finish("lose", delay,
    `Tu as utilisé tes ${G.movesStart} coups, mais il te manquait encore ${missingText(G.jars, L.goal)}.`);
  if (!legalMoves(G.jars).length) return finish("lose", delay,
    `Tu es bloqué : aucun fruit du dessus ne peut aller sur un fruit identique ni dans un bocal vide. Il manquait ${missingText(G.jars, L.goal)}.`);
}
function finish(kind, delay, reason){
  const L = CONFIG.levels[G.idx], total = G.movesStart;
  G.end = kind; G.endAt = now + delay + CONFIG.anim.endDelay; setButtons([]);
  if (kind === "win"){
    const reward = winReward({ idx: G.idx, movesLeft: G.movesLeft, movesStart: total, optimum: verified[G.idx], coinBonus: perks(save).coinBonus });
    applyWin(save, G.idx, reward);
    persist();
    G.result = { ...reward, confetti: false };
  } else {
    const opt = verified[G.idx];
    G.result = { reason, hint: opt > 0 ? `Astuce : ce niveau peut se finir en ${opt} coups.` : "" };
  }
}
function toast(t){ G.toast = { text: t, t: now }; }

function drawEnd(scene){
  const u = U(), C = CONFIG.colors, win = G.end === "win", R = G.result;
  if (win && !R.confetti){ R.confetti = true; launchConfetti(); jouer("gagne"); }
  if (!win && !R.son){ R.son = true; jouer("perdu"); }
  const a = Math.min(1, (now - G.endAt)/0.25);
  ctx.fillStyle = `rgba(90,50,90,${.45*a})`; ctx.fillRect(0,0,W,H);
  const pw = Math.min(W - 40, 440), px = (W-pw)/2;
  const lines = win ? [] : wrap(R.reason, pw - 50, 19*u, 600);
  const hint = !win && R.hint ? wrap(R.hint, pw - 50, 16*u, 600) : [];
  const detail = win ? wrap(R.left > 0 ? `${R.base} pour le niveau + ${R.bonus} pour ${R.left} coup${R.left>1?"s":""} en trop` : "Finis avec des coups en trop pour gagner plus", pw - 50, 15*u)
    .concat(R.shop > 0 ? [`+ ${R.shop} grâce à ta confiturerie`] : []) : [];
  const ph = win ? 320*u + detail.length*20*u : 140*u + (lines.length + hint.length)*25*u + 70*u;
  const pop = 0.85 + 0.15*easeOut(a);
  const py = H/2 - ph/2;
  ctx.save(); ctx.translate(W/2, H/2); ctx.scale(pop, pop); ctx.translate(-W/2, -H/2);
  ctx.globalAlpha = a;
  ctx.fillStyle = "rgba(120,40,90,.2)"; rrect(ctx, px, py+8, pw, ph, 30*u); ctx.fill();
  ctx.fillStyle = C.card; rrect(ctx, px, py, pw, ph, 30*u); ctx.fill();
  ctx.strokeStyle = C.cardEdge; ctx.lineWidth = 3; ctx.setLineDash([8,6]); rrect(ctx, px+8, py+8, pw-16, ph-16, 24*u); ctx.stroke(); ctx.setLineDash([]);
  const bw = (pw - 60)/2, by = py + ph - 82*u;
  if (win){
    title("Bravo !", W/2, py + 52*u, 42*u);
    for (let k=0;k<3;k++){ const sp = Math.min(1, Math.max(0, (now - G.endAt - .15 - k*.18)/.22)); const on = k < R.stars && sp > 0;
      star(W/2 + (k-1)*60*u, py + 116*u - (k===1?10*u:0), 25*u*(on ? 0.6 + sp*.4 + Math.sin(sp*Math.PI)*.25 : 1), on); }
    coin(W/2 - 72*u, py + 178*u, 18*u);
    text(`+${R.gain} pièces`, W/2 + 14*u, py + 179*u, 28*u, C.ink, "center", 700);
    detail.forEach((l,k) => text(l, W/2, py + 214*u + k*20*u, 15*u, k > 0 && R.shop > 0 && l.startsWith("+ ") ? "#2f8f68" : C.soft, "center", 600));
    const lastLvl = G.idx === CONFIG.levels.length - 1;
    button("Carte", px + 20, by, bw, 54*u, () => scene.scene.start("Carte"), { bg: C.button2, fg: C.ink, size: 20*u });
    button(lastLvl ? "Rejouer" : "Suivant", px + 40 + bw, by, bw, 54*u, () => startLevel(lastLvl ? G.idx : G.idx+1), { size: 22*u });
  } else {
    text("Perdu…", W/2, py + 50*u, 38*u, "#b04a78", "center", 700);
    lines.forEach((l,k) => text(l, W/2, py + 98*u + k*25*u, 19*u, C.ink, "center", 600));
    hint.forEach((l,k) => text(l, W/2, py + 108*u + (lines.length+k)*25*u, 16*u, C.soft, "center", 600));
    button("Carte", px + 20, by, bw, 54*u, () => scene.scene.start("Carte"), { bg: C.button2, fg: C.ink, size: 20*u });
    button("Rejouer", px + 40 + bw, by, bw, 54*u, () => startLevel(G.idx), { size: 22*u });
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}
