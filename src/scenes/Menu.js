/* =====================================================================
   ÉCRAN : menu d'accueil (titre + bouton Jouer)
   ===================================================================== */
import { CONFIG } from "../config.js";
import { ctx, W, H, now, buttons, U } from "../dessin/ecran.js";
import { orchardBg, clouds } from "../dessin/decor.js";
import { drawFruit } from "../dessin/fruits.js";
import { text, title, button, coinPill, soundButtons } from "../dessin/interface.js";
import { EcranScene } from "./EcranScene.js";

export class Menu extends EcranScene {
  constructor(){ super("Menu"); }
  dessiner(){
    const u = U(), C = CONFIG.colors;
    ctx.drawImage(orchardBg(), 0, 0, W, H);
    clouds();
    coinPill(W - 16, 16, u*.9);
    soundButtons(u);
    title("Confitures", W/2, H*.19, 60*u);
    text("Trie les fruits, remplis les bocaux", W/2, H*.19 + 56*u, 19*u, C.ink, "center", 600);
    // les fruits qui sautillent
    const ids = Object.keys(CONFIG.fruits), r = 22*u, step = Math.min(64*u, (W - 40) / ids.length);
    ids.forEach((id, k) => {
      const x = W/2 + (k - (ids.length-1)/2)*step, hop = Math.abs(Math.sin(now*3 + k*.7))*8*u;
      drawFruit(id, x, H*.5 - hop, r);
    });
    const bw = 220*u, bh = 64*u;
    button("Jouer", W/2 - bw/2, H*.64, bw, bh, () => this.scene.start("Carte"), { size: 30*u });
    buttons[buttons.length-1].id = "jouer";
  }
}
