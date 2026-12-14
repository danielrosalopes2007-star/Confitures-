// Tests des niveaux (src/systems/niveaux.js)
import { describe, it, expect } from "vitest";
import { CONFIG } from "../src/config.js";
import { movesOf, isHard, solveLevel, checkLevel, goalText, missingText } from "../src/systems/niveaux.js";
import { CAP } from "../src/systems/regles.js";

describe("chaque niveau est faisable", () => {
  CONFIG.levels.forEach((L, i) => {
    it(`niveau ${i + 1} : faisable avec les ${movesOf(i)} coups donnés`, () => {
      const { min, feasible } = checkLevel(i);
      expect(min, "le solveur ne trouve pas de solution").toBeGreaterThan(0);
      expect(feasible).toBe(true);
      // la marge prévue dans CONFIG (moves) doit couvrir le minimum
      expect(min).toBeLessThanOrEqual(L.moves);
    });
  });
});

describe("niveaux bien formés", () => {
  CONFIG.levels.forEach((L, i) => {
    it(`niveau ${i + 1} : bocaux et objectif valides`, () => {
      for (const s of L.jars) {
        expect(s.length).toBeLessThanOrEqual(CAP);
        for (const ch of s) expect(CONFIG.fruits[ch], `fruit inconnu « ${ch} »`).toBeDefined();
      }
      for (const [f, n] of L.goal) {
        expect(f === "*" || CONFIG.fruits[f]).toBeTruthy();
        expect(n).toBeGreaterThan(0);
      }
    });
  });
});

describe("solveur et réglages", () => {
  it("trouve le minimum de coups", () => {
    expect(solveLevel(["ffff"], [["f", 1]], 5)).toBe(0);
    expect(solveLevel(["fff", "f"], [["f", 1]], 5)).toBe(1);
    expect(solveLevel(["fm", "mf"], [["f", 1]], 10)).toBe(-1);  // pas assez de fraises
  });

  it("coups donnés = moves × multiplicateur, arrondi au-dessus", () => {
    expect(movesOf(0)).toBe(Math.ceil(CONFIG.levels[0].moves * CONFIG.difficulty.movesMultiplier));
  });

  it("niveaux difficiles : à partir de hardLevelFrom, sauf les niveaux repos", () => {
    expect(isHard(0)).toBe(false);
    expect(isHard(5)).toBe(true);    // niveau 6
    expect(isHard(7)).toBe(false);   // niveau 8 = repos
  });
});

describe("textes d'objectif", () => {
  it("décrit l'objectif", () => {
    expect(goalText([["f", 1]])).toBe("Fais 1 confiture de fraises");
    expect(goalText([["o", 2]])).toBe("Fais 2 confitures d'oranges");
    expect(goalText([["f", 1], ["m", 1]])).toBe("Fais 1 confiture de fraises et 1 de myrtilles");
    expect(goalText([["*", 2]])).toBe("Fais 2 confitures de n'importe quel fruit");
  });
  it("dit ce qui manque", () => {
    expect(missingText(["ffff", "m"], [["f", 1], ["m", 2]])).toBe("2 confitures de myrtilles");
  });
});
