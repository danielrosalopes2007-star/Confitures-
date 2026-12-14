/* =====================================================================
   BASE COMMUNE DES SCÈNES
   Chaque scène dessine tout l'écran dans une seule grande image
   (la texture "ecran"), exactement comme le prototype dessinait
   dans son canvas. Phaser s'occupe des écrans, du temps et du toucher.
   ===================================================================== */
import Phaser from "phaser";
import { ctx, W, H, DPR, now, buttons, setButtons, setNow, setContext } from "../dessin/ecran.js";
import { confetti, drawConfetti } from "../dessin/interface.js";

let last = 0;   // temps de l'image précédente (partagé entre les scènes)

export class EcranScene extends Phaser.Scene {
  create(){
    // la grande image partagée par toutes les scènes (créée une seule fois)
    if (!this.textures.exists("ecran")) setContext(this.textures.createCanvas("ecran", Math.round(W*DPR), Math.round(H*DPR)).getContext());
    this.add.image(0, 0, "ecran").setOrigin(0, 0);
    this.input.on("pointerdown", p => this.toucher(p.x / DPR, p.y / DPR));
    this.demarrer();
  }
  // à remplacer dans chaque scène
  demarrer(){}
  dessiner(){}
  apresDessin(){}
  toucheAilleurs(){}

  update(time){
    setNow(time / 1000); const dt = Math.min(0.05, now - (last || now)); last = now;
    ctx.setTransform(DPR,0,0,DPR,0,0);
    setButtons([]);
    this.dessiner();
    this.apresDessin();
    if (confetti.length) drawConfetti(dt);
    this.textures.get("ecran").refresh();
  }

  // toucher : le dernier bouton dessiné est au-dessus des autres
  toucher(x, y){
    for (let k = buttons.length - 1; k >= 0; k--){ const b = buttons[k]; if (x >= b.x && x <= b.x+b.w && y >= b.y && y <= b.y+b.h){ b.onTap(); return; } }
    this.toucheAilleurs();
  }
}
