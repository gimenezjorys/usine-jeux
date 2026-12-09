// Vite construit un jeu de jeux/<nom>/web. Le jeu se choisit avec JEU (par défaut « exemple »),
// le portail avec le mode : vite build --mode crazygames  →  dist/<jeu>/crazygames/
// Sans mode (npm run build), c'est le portail local  →  dist/<jeu>/local/
import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => {
  const jeu = process.env.JEU ?? "exemple";
  return {
    root: resolve("jeux", jeu, "web"),
    base: "./", // les portails servent le jeu dans un sous-dossier
    publicDir: "public",
    // Le nom du jeu, pour le suivi « où partent les joueurs » (commun/web/suivi.ts).
    define: { "import.meta.env.JEU": JSON.stringify(jeu) },
    build: {
      outDir: resolve("dist", jeu, mode === "production" ? "local" : mode),
      emptyOutDir: true,
      assetsInlineLimit: 0,
      chunkSizeWarningLimit: 2000, // Phaser seul pèse environ 1,2 Mo
    },
  };
});
