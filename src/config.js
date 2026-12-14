/* =====================================================================
   CONFIG : toutes les valeurs réglables du jeu
   (copie exacte du CONFIG de prototype/prototype.html)
   ===================================================================== */
export const CONFIG = {
  capacity: 4,                   // fruits max par bocal
  difficulty: {
    movesMultiplier: 1.5,        // coups donnés = ceil(moves du niveau × ce nombre)
  },
  anim: {
    flyTime: 0.34,               // vol d'un fruit (secondes, < 0.5)
    liftTime: 0.10,              // soulever le fruit sélectionné
    bounceTime: 0.32,            // petit saut à l'arrivée
    bounceHeight: 0.45,          // hauteur du saut (× rayon du fruit)
    jamTime: 0.5,                // les fruits fondent en confiture
    glowTime: 1.3,               // le bocal brille quand il devient confiture
    endDelay: 0.6,               // pause avant l'écran gagné/perdu
    confettiCount: 140,          // confettis à la victoire
    confettiGravity: 900,        // px/s²
  },
  jarMaxWidth: 84,               // largeur max d'un bocal (px CSS)
  jarGapRatio: 0.34,             // espace entre bocaux (fraction de la largeur)
  font: "Fredoka, 'Avenir Next', 'Trebuchet MS', sans-serif",
  coins: { base: 20, perLevel: 5, perMoveLeft: 5 },  // pièces = base + niveau*perLevel + coups restants*perMoveLeft
  saveKey: "confitures-save-v1",
  levelsPerPage: 10,             // niveaux par page de la carte
  // Sons : vrais enregistrements CC0, rangés dans assets/sons/ (voir CREDITS.md)
  sound: {
    effects: 0.7,                // volume général des bruitages (0 à 1)
    reverb: 0.12,                // petit écho de pièce (0 = aucun)
    variation: 0.04,             // petite variation de hauteur à chaque son, pour ne pas lasser
    // volume de chaque son (1 = tel qu'enregistré), pour qu'ils soient tous aussi doux
    volumes: { clic: 0.35, prendre: 0.4, poser: 0.35, verre: 1.8, refus: 0.7, confiture: 1.2,
               piece: 0.7, construire: 1.2, gagne: 1.3, confettis: 1.4, perdu: 1.0 },
  },
  // Ma confiturerie : éléments à construire dans l'ordre, avec leurs prix et bonus
  shop: {
    hardLevelFrom: 6,            // "niveau difficile" = à partir de ce numéro, sauf niveaux repos
    items: [
      { id: "comptoir", name: "Le comptoir",            price: 100, bonus: "+10% de pièces gagnées par niveau",      effect: { coinBonus: 0.10 } },
      { id: "etagere",  name: "L'étagère à confitures", price: 120, bonus: "+2 coups au début de chaque niveau",     effect: { extraMoves: 2 } },
      { id: "marmite",  name: "La marmite en cuivre",   price: 150, bonus: "+10% de pièces en plus",                 effect: { coinBonus: 0.10 } },
      { id: "enseigne", name: "L'enseigne lumineuse",   price: 180, bonus: "Bonus du jour : +60 pièces, 1 fois par jour", effect: { daily: 60 } },
      { id: "terrasse", name: "La terrasse fleurie",    price: 210, bonus: "+1 bocal vide dans les niveaux difficiles", effect: { extraJar: 1 } }
    ],
    // 3 styles par élément (+ murs et sol) : le 1er est gratuit, purement visuel
    styles: {
      comptoir: [{ id: "bois", name: "Bois clair", price: 0 }, { id: "marbre", name: "Marbre blanc", price: 50 }, { id: "rose", name: "Pastel rose", price: 80 }],
      etagere:  [{ id: "rustique", name: "Bois rustique", price: 0 }, { id: "metal", name: "Métal noir", price: 50 }, { id: "fleurs", name: "Blanche à fleurs", price: 80 }],
      marmite:  [{ id: "cuivre", name: "Cuivre", price: 0 }, { id: "fonte", name: "Fonte noire", price: 60 }, { id: "bleue", name: "Émaillée bleue", price: 90 }],
      enseigne: [{ id: "neon", name: "Néon rose", price: 0 }, { id: "bois", name: "Bois peint", price: 70 }, { id: "ardoise", name: "Ardoise", price: 100 }],
      terrasse: [{ id: "rouges", name: "Fleurs rouges", price: 0 }, { id: "lavande", name: "Lavande", price: 70 }, { id: "guirlandes", name: "Guirlandes", price: 100 }],
      mur:      [{ id: "rose", name: "Rayures roses", price: 0 }, { id: "menthe", name: "Pois menthe", price: 50 }, { id: "lavande", name: "Fleurs lavande", price: 70 }],
      sol:      [{ id: "damier", name: "Damier menthe", price: 0 }, { id: "parquet", name: "Parquet", price: 50 }, { id: "roses", name: "Carreaux roses", price: 70 }]
    },
    buildAnimTime: 1.2,          // rebond + étincelles à la construction
    burstCount: 50,              // confettis lancés à la construction
  },
  colors: {
    wall: "#ffe3ec", wallFlower: "#ffffff", wallFlower2: "#ffc7d8", wallDot: "#cdeffd",
    buffet: "#a8e6cf", buffetDark: "#7ccfb2", buffetTop: "#c9f4e2", buffetEdge: "#5fb898", knob: "#ffd36b",
    ink: "#5a3d5c", soft: "#9a7a98", card: "#ffffff", cardEdge: "#ffc2d6",
    accent: "#ff6f9b", button: "#ff7aa2", buttonInk: "#ffffff", button2: "#fff0f5",
    coin: "#ffd36b", coinDark: "#e8a93a",
    lidCloth: "#ff9ebb", lidMetal: "#e9d8e6", glow: "#fff6c4",
    sky: "#cdeffd", sky2: "#fde6f0", hill: "#bdebd3", hill2: "#9fdcbf", path: "#fff6dc", rest: "#7fd6b5", locked: "#d8cbd6",
    confetti: ["#ff8fb1", "#ffd36b", "#8fd8ff", "#a8e6cf", "#c9a8ff", "#ffb38a"],
    shopWall: "#ffeef3", shopStripe: "#ffe0ea", floorA: "#d9f5ea", floorB: "#ffffff", awningA: "#ff8fb1", awningB: "#ffffff",
    wood: "#e7b98a", woodDark: "#c98f5e", copper: "#e2895a", copperDark: "#a9502a", enamel: "#fdf7f2"
  },
  // id d'une lettre : nom, pluriel, couleurs (couleur, ombre, confiture)
  fruits: {
    f: { name: "fraise",   plural: "fraises",   color: "#ff5c7c", dark: "#d8325a", jam: "#e8436b" },
    m: { name: "myrtille", plural: "myrtilles", color: "#6b7cff", dark: "#4048c8", jam: "#5a5ad6" },
    c: { name: "citron",   plural: "citrons",   color: "#ffe066", dark: "#e6b422", jam: "#ffd23f" },
    o: { name: "orange",   plural: "oranges",   color: "#ffa94d", dark: "#e9792a", jam: "#ff9330" },
    k: { name: "kiwi",     plural: "kiwis",     color: "#a8e063", dark: "#9a6b3f", jam: "#86c64a" },
    r: { name: "raisin",   plural: "raisins",   color: "#b98bff", dark: "#7f4fd8", jam: "#9a62f0" }
  },
  // Bocaux : fruits du bas vers le haut. goal : [fruit, nombre] ("*" = n'importe quel fruit).
  // moves = coups de base (minimum du solveur + marge) ; le jeu en donne moves × movesMultiplier.
  // rest: true = niveau "repos" plus facile (1 niveau sur 4).
  levels: [
    { jars: ["ff","","f","mmf"],               goal: [["f",1]],          moves: 6 },
    { jars: ["f","mff","mf","m"],              goal: [["f",1]],          moves: 7 },
    { jars: ["fm","fmf","mmf",""],             goal: [["m",1]],          moves: 8 },
    { jars: ["ccfm","fm","cc","ff"],           goal: [["c",1]],          moves: 8,  rest: true },
    { jars: ["ccfc","mfm","","fmfm"],          goal: [["m",1]],          moves: 10 },
    { jars: ["ofoc","m","ccm","mffc","mf"],    goal: [["*",2]],          moves: 12 },
    { jars: ["m","rrfc","cffc","cmmm","rf"],   goal: [["f",1],["c",1]],  moves: 14 },
    { jars: ["oc","oko","","cck","co"],        goal: [["o",1]],          moves: 9,  rest: true },
    { jars: ["momf","m","ommo","mfm","mf"],    goal: [["m",2]],          moves: 15 },
    { jars: ["fomm","fcoc","kcfo","mm","kf"],  goal: [["f",1],["m",1]],  moves: 15 },
    // niveaux 11 à 50 : fabriqués par outils/generer-niveaux.mjs (graine 2026), tous vérifiés par le solveur
    { jars: ["ofc","ofc","comc","moom","cf"],          goal: [["*",2]],         moves: 14 },   // 11 (minimum 12)
    { jars: ["c","fc","c","cffm","fm"],                goal: [["f",1]],         moves: 11, rest: true },   // 12 (minimum 7)
    { jars: ["mm","mcof","mfmm","mfmo","cm"],          goal: [["m",2]],         moves: 15 },   // 13 (minimum 13)
    { jars: ["omfm","ofcc","of","ofm","fo"],           goal: [["o",1]],         moves: 15 },   // 14 (minimum 13)
    { jars: ["ofco","ofmf","fcfm","cfoc",""],          goal: [["*",2]],         moves: 15 },   // 15 (minimum 13)
    { jars: ["cfcm","c","mfcm","cf","cf"],             goal: [["c",1]],         moves: 10, rest: true },   // 16 (minimum 6)
    { jars: ["mf","offm","cfff","fcof","fm"],          goal: [["f",2]],         moves: 16 },   // 17 (minimum 14)
    { jars: ["ocff","co","mo","omfm","ofmf"],          goal: [["o",1]],         moves: 16 },   // 18 (minimum 14)
    { jars: ["oco","fcm","mcfm","of","cfoo"],          goal: [["*",2]],         moves: 16 },   // 19 (minimum 14)
    { jars: ["cfc","f","cmc","mcm","m"],               goal: [["c",1]],         moves: 10, rest: true },   // 20 (minimum 6)
    { jars: ["fmff","ff","cf","cofo","fmfo"],          goal: [["f",2]],         moves: 17 },   // 21 (minimum 15)
    { jars: ["f","fomo","fco","mcoc","fmfm"],          goal: [["f",1]],         moves: 17 },   // 22 (minimum 15)
    { jars: ["ofmf","moom","cc","ccfo","om"],          goal: [["m",1],["o",1]], moves: 17 },   // 23 (minimum 15)
    { jars: ["","mcfm","mmcc","mfc","ff"],             goal: [["m",1]],         moves: 10, rest: true },   // 24 (minimum 6)
    { jars: ["o","occ","cfco","moff","mokk"],          goal: [["c",1],["o",1]], moves: 17 },   // 25 (minimum 15)
    { jars: ["mkk","ooff","mm","mcmc","kfmo","koc"],   goal: [["k",1]],         moves: 19 },   // 26 (minimum 17)
    { jars: ["fcfc","fk","fcm","ofc","mkkc","foko"],   goal: [["c",1],["f",1]], moves: 18 },   // 27 (minimum 16)
    { jars: ["mcf","f","ff","cmf","mmff"],             goal: [["m",1]],         moves: 11, rest: true },   // 28 (minimum 7)
    { jars: ["cfo","ofok","cfc","mcf","ock","mcom"],   goal: [["*",3]],         moves: 19 },   // 29 (minimum 17)
    { jars: ["fkkm","ommc","","mfoo","mcfk","fcoo"],   goal: [["f",1]],         moves: 18 },   // 30 (minimum 17)
    { jars: ["ofm","mff","kmco","ok","kocm","kmok"],   goal: [["o",1],["m",1]], moves: 19 },   // 31 (minimum 18)
    { jars: ["fcc","fm","m","ooc","mcf"],              goal: [["c",1]],         moves: 10, rest: true },   // 32 (minimum 6)
    { jars: ["ock","m","mkoo","cmof","ccmf","k"],      goal: [["*",3]],         moves: 21 },   // 33 (minimum 20)
    { jars: ["fcf","omc","fof","momm","omkf","k"],     goal: [["o",1]],         moves: 21 },   // 34 (minimum 20)
    { jars: ["kkof","com","coff","f","ckc","kcmo"],    goal: [["k",1],["o",1]], moves: 19 },   // 35 (minimum 18)
    { jars: ["cm","ffmo","o","cm","om"],               goal: [["m",1]],         moves: 11, rest: true },   // 36 (minimum 7)
    { jars: ["fc","mcoc","cmf","fomm","ckok","fko"],   goal: [["*",3]],         moves: 20 },   // 37 (minimum 19)
    { jars: ["frrf","cfoo","crm","rmk","rok","fk"],    goal: [["*",2]],         moves: 20 },   // 38 (minimum 19)
    { jars: ["rkf","kf","kocm","frco","fkm","mmof"],   goal: [["k",1],["f",1]], moves: 21 },   // 39 (minimum 20)
    { jars: ["mf","o","of","cff","fcm"],               goal: [["f",1]],         moves: 10, rest: true },   // 40 (minimum 6)
    { jars: ["fcko","","fkr","rmck","ooro","kmrm"],    goal: [["*",3]],         moves: 21 },   // 41 (minimum 20)
    { jars: ["kmoc","cor","cmo","kmr","mcmf","ff"],    goal: [["c",1],["m",1]], moves: 19 },   // 42 (minimum 18)
    { jars: ["rmrm","mckc","fmk","rfo","crcr","rom"],  goal: [["*",3]],         moves: 21 },   // 43 (minimum 20)
    { jars: ["f","om","ccmo","cmc","fmf"],             goal: [["m",1]],         moves: 13, rest: true },   // 44 (minimum 9)
    { jars: ["ro","rcfc","mkf","omck","ofmk","kfo"],   goal: [["*",3]],         moves: 23 },   // 45 (minimum 22)
    { jars: ["fkf","cr","rmkk","om","ofcc","rkfm"],    goal: [["f",1],["k",1]], moves: 17 },   // 46 (minimum 16)
    { jars: ["rfor","rmk","coko","okr","km","ckfm"],   goal: [["*",3]],         moves: 23 },   // 47 (minimum 22)
    { jars: ["f","cof","cm","mmfm","foc"],             goal: [["f",1]],         moves: 12, rest: true },   // 48 (minimum 8)
    { jars: ["kro","cmk","cfm","kfmr","rmr","oofo"],   goal: [["*",3]],         moves: 21 },   // 49 (minimum 20)
    { jars: ["cmrf","crm","mfr","ookc","cfk","mrc"],   goal: [["c",1],["m",1]], moves: 19 },   // 50 (minimum 18)
  ]
};
