/* =====================================================================
   CAPTURE DU JEU (vérification visuelle)
   - prépare le jeu (vite build) et l'ouvre dans un navigateur invisible
   - écran de téléphone : 390 × 844
   - visite le menu, la carte, joue le niveau 1, ouvre la confiturerie
   - enregistre les images dans captures/
   - ÉCHOUE s'il y a la moindre erreur dans la console
   Lancer avec : npm run capture
   ===================================================================== */
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { build, preview } from "vite";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

await build({ logLevel: "warn" });
const server = await preview({ preview: { port: 4173, strictPort: false }, logLevel: "warn" });
const url = server.resolvedUrls.local[0];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const erreurs = [];
page.on("console", m => { if (m.type() === "error" || m.type() === "warning") erreurs.push(`[console ${m.type()}] ${m.text()}`); });
page.on("pageerror", e => erreurs.push(`[erreur JS] ${e.message}`));
page.on("requestfailed", r => erreurs.push(`[fichier non chargé] ${r.url()}`));

mkdirSync("captures", { recursive: true });
const attendre = ms => page.waitForTimeout(ms);
const photo = async nom => { await page.screenshot({ path: `captures/${nom}.png` }); console.log("  capture : captures/" + nom + ".png"); };
const toucher = async id => { if (!await page.evaluate(id => window.__tap(id), id)) throw new Error("bouton introuvable : " + id); await attendre(500); };
const scene = () => page.evaluate(() => window.__scene());

try {
  await page.goto(url);
  await page.waitForFunction(() => window.__scene && window.__scene() === "Menu");
  await attendre(1200);
  await photo("1-menu");

  await toucher("jouer");
  if (await scene() !== "Carte") throw new Error("la carte ne s'ouvre pas");
  await attendre(800);
  await photo("2-carte");
  await toucher("page-suivante");
  await photo("2b-carte-page-2");
  await toucher("page-precedente");

  await toucher("niveau-1");
  if (await scene() !== "Niveau") throw new Error("le niveau 1 ne s'ouvre pas");
  // vrais touchers à l'écran : bocal 4 → bocal 1, puis bocal 3 → bocal 1
  const jars = await page.evaluate(() => window.__jarCenters());
  const tape = async k => { await page.mouse.click(jars[k][0], jars[k][1]); await attendre(250); };
  await tape(3); await photo("3-niveau-selection");
  await tape(0); await attendre(400);
  await tape(2); await tape(0); await attendre(2500);
  await photo("4-niveau-gagne");
  const son = await page.evaluate(() => window.__son());
  if (son !== "running") throw new Error("le son n'a pas démarré après les touchers (état : " + son + ")");
  const prets = await page.evaluate(() => window.__sonsPrets());
  if (prets < 11) throw new Error("seulement " + prets + " sons chargés sur 11");
  console.log("  son : actif, " + prets + " sons chargés");

  await toucher("confiturerie").catch(async () => { await page.evaluate(() => window.__game.scene.getScene("Niveau").scene.start("Carte")); await attendre(400); await toucher("confiturerie"); });
  if (await scene() !== "Confiturerie") throw new Error("la confiturerie ne s'ouvre pas");
  await attendre(600);
  await photo("5-confiturerie");
  await toucher("style-mur"); await attendre(400);
  await photo("6-styles-murs");
  await toucher("menu-close");
} finally {
  await browser.close();
  await server.close();
}

if (erreurs.length){
  console.error("\n❌ Erreurs dans la console :\n" + erreurs.join("\n"));
  process.exit(1);
}
console.log("\n✅ Aucune erreur dans la console.");
