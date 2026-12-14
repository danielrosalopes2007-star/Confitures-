// Réglages de Vite (l'outil qui prépare le jeu pour le web)
import { defineConfig } from "vite";
export default defineConfig({
  base: "./",                       // chemins relatifs : marche sur GitHub Pages
  build: { chunkSizeWarningLimit: 2000 },
  test: { include: ["tests/**/*.test.js"] }
});
