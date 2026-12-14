// Tests des pièces et de la confiturerie (src/systems/pieces.js)
import { describe, it, expect } from "vitest";
import { CONFIG } from "../src/config.js";
import { freshSave } from "../src/systems/sauvegarde.js";
import { perks, winReward, applyWin, dailyReady, claimDaily, buildItem, owns, styleOf, pickStyle } from "../src/systems/pieces.js";

describe("gains d'un niveau", () => {
  it("pièces = base + niveau × perLevel + coups restants × perMoveLeft", () => {
    const r = winReward({ idx: 0, movesLeft: 7, movesStart: 9, optimum: 2 });
    expect(r.base).toBe(20);
    expect(r.bonus).toBe(35);
    expect(r.gain).toBe(55);
    expect(r.shop).toBe(0);
  });

  it("étoiles : 1 si plus aucun coup, 3 si assez de coups en trop, sinon 2", () => {
    const base = { idx: 0, movesStart: 9, optimum: 2 };  // marge = 7
    expect(winReward({ ...base, movesLeft: 0 }).stars).toBe(1);
    expect(winReward({ ...base, movesLeft: 3 }).stars).toBe(2);
    expect(winReward({ ...base, movesLeft: 4 }).stars).toBe(3);
  });

  it("le bonus de la confiturerie s'ajoute", () => {
    const r = winReward({ idx: 2, movesLeft: 0, movesStart: 12, optimum: 0, coinBonus: 0.2 });
    expect(r.base + r.bonus).toBe(30);
    expect(r.gain).toBe(36);
    expect(r.shop).toBe(6);
  });

  it("une victoire débloque le niveau suivant et garde la meilleure note", () => {
    const s = freshSave();
    applyWin(s, 0, { gain: 50, stars: 3 });
    applyWin(s, 0, { gain: 10, stars: 1 });
    expect(s.coins).toBe(60);
    expect(s.stars[0]).toBe(3);
    expect(s.unlocked).toBe(2);
    applyWin(s, CONFIG.levels.length - 1, { gain: 0, stars: 1 });
    expect(s.unlocked).toBe(CONFIG.levels.length);   // jamais plus loin que le dernier
  });
});

describe("construire la confiturerie", () => {
  it("dans l'ordre, et seulement avec assez de pièces", () => {
    const s = freshSave();
    s.coins = 1000;
    expect(buildItem(s, 1).ok).toBe(false);          // l'étagère avant le comptoir : non
    expect(buildItem(s, 1).message).toBe("Construis d'abord le comptoir.");
    expect(buildItem(s, 0).ok).toBe(true);
    expect(s.coins).toBe(900);
    s.coins = 10;
    const r = buildItem(s, 1);
    expect(r.ok).toBe(false);
    expect(r.message).toContain("Il te manque 110 pièces");
  });

  it("les bonus s'additionnent", () => {
    const s = freshSave();
    s.built = CONFIG.shop.items.map(it => it.id);
    expect(perks(s)).toEqual({ coinBonus: 0.2, extraMoves: 2, daily: 60, extraJar: 1 });
    expect(perks(freshSave())).toEqual({ coinBonus: 0, extraMoves: 0, daily: 0, extraJar: 0 });
  });

  it("bonus du jour : une seule fois par jour", () => {
    const s = freshSave();
    expect(dailyReady(s, "2026-1-1")).toBe(false);   // pas d'enseigne
    s.built = ["comptoir", "etagere", "marmite", "enseigne"];
    expect(claimDaily(s, "2026-1-1")).toBe(60);
    expect(claimDaily(s, "2026-1-1")).toBe(0);
    expect(claimDaily(s, "2026-1-2")).toBe(60);
    expect(s.coins).toBe(120);
  });
});

describe("styles", () => {
  it("le premier style est gratuit et choisi par défaut", () => {
    const s = freshSave();
    expect(styleOf(s, "comptoir")).toBe("bois");
    expect(owns(s, "comptoir", "bois")).toBe(true);
    expect(owns(s, "comptoir", "marbre")).toBe(false);
  });

  it("acheter un style coûte des pièces, le réutiliser est gratuit", () => {
    const s = freshSave();
    s.coins = 60;
    expect(pickStyle(s, "comptoir", 2).ok).toBe(false);   // rose = 80
    const r = pickStyle(s, "comptoir", 1);                // marbre = 50
    expect(r).toMatchObject({ ok: true, bought: true });
    expect(s.coins).toBe(10);
    expect(styleOf(s, "comptoir")).toBe("marbre");
    pickStyle(s, "comptoir", 0);
    expect(pickStyle(s, "comptoir", 1)).toMatchObject({ ok: true, bought: false });
    expect(s.coins).toBe(10);
  });
});
