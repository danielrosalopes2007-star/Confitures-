// Tests des règles du tri (src/systems/regles.js)
import { describe, it, expect } from "vitest";
import { CAP, isJam, jamCounts, goalMet, moveError, legalMoves, applyMove } from "../src/systems/regles.js";

describe("règles du tri", () => {
  it("un bocal a 4 places", () => expect(CAP).toBe(4));

  it("reconnaît une confiture (bocal plein d'un seul fruit)", () => {
    expect(isJam("ffff")).toBe(true);
    expect(isJam("fff")).toBe(false);   // pas plein
    expect(isJam("fffm")).toBe(false);  // mélangé
    expect(isJam("")).toBe(false);
  });

  it("compte les confitures par fruit", () => {
    expect(jamCounts(["ffff", "mmmm", "ffff", "fm"])).toEqual({ "*": 3, f: 2, m: 1 });
  });

  it("vérifie l'objectif", () => {
    expect(goalMet(["ffff", "m"], [["f", 1]])).toBe(true);
    expect(goalMet(["ffff", "m"], [["f", 1], ["m", 1]])).toBe(false);
    expect(goalMet(["ffff", "cccc"], [["*", 2]])).toBe(true);
  });

  it("refuse les coups interdits avec le bon message", () => {
    expect(moveError(["", "f"], 0, 1)).toBe("Ce bocal est vide.");
    expect(moveError(["ffff", ""], 0, 1)).toBe("Cette confiture est fermée !");
    expect(moveError(["f", "mmmm"], 0, 1)).toBe("Cette confiture est fermée !");
    expect(moveError(["f", "mfmf"], 0, 1)).toBe("Ce bocal est plein.");
    expect(moveError(["f", "m"], 0, 1)).toBe("Il faut le même fruit dessus, ou un bocal vide.");
  });

  it("accepte les coups permis", () => {
    expect(moveError(["f", ""], 0, 1)).toBeNull();     // vers un bocal vide
    expect(moveError(["mf", "cf"], 0, 1)).toBeNull();  // même fruit dessus
  });

  it("liste les coups possibles", () => {
    expect(legalMoves(["f", "", "m"])).toEqual([[0, 1], [2, 1]]);
  });

  it("déplace le fruit du dessus sans toucher aux bocaux de départ", () => {
    const avant = ["mf", "f"];
    expect(applyMove(avant, 0, 1)).toEqual(["m", "ff"]);
    expect(avant).toEqual(["mf", "f"]);
  });
});
