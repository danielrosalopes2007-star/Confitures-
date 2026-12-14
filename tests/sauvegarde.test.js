// Tests de la sauvegarde (src/systems/sauvegarde.js)
import { describe, it, expect } from "vitest";
import { CONFIG } from "../src/config.js";
import { freshSave, loadSave, writeSave } from "../src/systems/sauvegarde.js";

// un faux "localStorage" pour les tests
const fauxStockage = (depart = {}) => {
  const d = { ...depart };
  return { getItem: k => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = String(v); }, data: d };
};

describe("sauvegarde", () => {
  it("garde le même nom que le prototype (pour ne pas perdre la progression)", () => {
    expect(CONFIG.saveKey).toBe("confitures-save-v1");
  });

  it("démarre à zéro s'il n'y a rien", () => {
    expect(loadSave(fauxStockage())).toEqual(freshSave());
  });

  it("écrit puis relit la même chose", () => {
    const st = fauxStockage(), s = freshSave();
    s.coins = 42; s.unlocked = 3; s.stars = [3, 2]; s.built = ["comptoir"]; s.styles = { comptoir: "marbre" }; s.owned = { comptoir: ["marbre"] };
    writeSave(s, st);
    expect(loadSave(st)).toEqual(s);
  });

  it("ignore une sauvegarde abîmée", () => {
    expect(loadSave(fauxStockage({ [CONFIG.saveKey]: "{pas du json" }))).toEqual(freshSave());
    expect(loadSave(fauxStockage({ [CONFIG.saveKey]: '{"coins":"beaucoup"}' }))).toEqual(freshSave());
  });

  it("répare les morceaux manquants d'une ancienne sauvegarde", () => {
    const s = loadSave(fauxStockage({ [CONFIG.saveKey]: '{"coins":12,"unlocked":2,"built":null,"styles":5}' }));
    expect(s.coins).toBe(12);
    expect(s.built).toEqual([]);
    expect(s.styles).toEqual({});
    expect(s.owned).toEqual({});
  });

  it("son et musique : activés par défaut, même pour une ancienne sauvegarde", () => {
    expect(freshSave()).toMatchObject({ sound: true, music: true });
    const s = loadSave(fauxStockage({ [CONFIG.saveKey]: '{"coins":5}' }));
    expect(s).toMatchObject({ coins: 5, sound: true, music: true });
    const t = loadSave(fauxStockage({ [CONFIG.saveKey]: '{"coins":5,"sound":false,"music":"oui"}' }));
    expect(t).toMatchObject({ sound: false, music: true });
  });

  it("ne plante pas si le stockage est indisponible", () => {
    const casse = { getItem(){ throw new Error("non"); }, setItem(){ throw new Error("non"); } };
    expect(loadSave(casse)).toEqual(freshSave());
    expect(() => writeSave(freshSave(), casse)).not.toThrow();
  });
});
