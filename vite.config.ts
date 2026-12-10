// Vite construit un jeu de jeux/<nom>/web. Le jeu se choisit avec JEU (par défaut « exemple »),
// le portail avec le mode : vite build --mode crazygames  →  dist/<jeu>/crazygames/
// Sans mode (npm run build), c'est le portail local  →  dist/<jeu>/local/
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import type { Plugin } from "vite";
import reglagesPortails from "./commun/portails/reglages.json" with { type: "json" };

// Zip Playgama : le SDK Bridge en tout premier dans <head> (ni async, ni injecté par le code) et son
// fichier de réglages à côté d'index.html. Ce sont deux exigences du portail (docs/publication/README.md, partie 6).
function bridgePlaygama(): Plugin {
  return {
    name: "bridge-playgama",
    transformIndexHtml: () => [{ tag: "script", attrs: { src: reglagesPortails.adresseSdkPlaygama }, injectTo: "head-prepend" }],
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "playgama-bridge-config.json", source: readFileSync(resolve("commun/portails/playgama-bridge-config.json"), "utf8") });
    },
  };
}

// Zip Arkadium : son SDK dans <head>, et jamais l'écran « Tourne ton téléphone » : Arkadium interdit de bloquer
// l'orientation. Tenu en hauteur, le jeu reste en paysage, centré avec des bandes (docs/publication/README.md, partie 7 bis).
function sdkArkadium(): Plugin {
  return {
    name: "sdk-arkadium",
    transformIndexHtml: () => [
      { tag: "script", attrs: { src: reglagesPortails.adresseSdkArkadium }, injectTo: "head-prepend" },
      { tag: "style", children: "#tourner { display: none !important; }", injectTo: "head" },
    ],
  };
}

const extensionsDuPortail: Record<string, () => Plugin> = { playgama: bridgePlaygama, arkadium: sdkArkadium };

export default defineConfig(({ mode }) => {
  const jeu = process.env.JEU ?? "exemple";
  return {
    root: resolve("jeux", jeu, "web"),
    base: "./", // les portails servent le jeu dans un sous-dossier
    publicDir: "public",
    // Le nom du jeu, pour le suivi « où partent les joueurs » (commun/web/suivi.ts).
    define: { "import.meta.env.JEU": JSON.stringify(jeu) },
    plugins: extensionsDuPortail[mode] ? [extensionsDuPortail[mode]()] : [],
    build: {
      outDir: resolve("dist", jeu, mode === "production" ? "local" : mode),
      emptyOutDir: true,
      assetsInlineLimit: 0,
      chunkSizeWarningLimit: 2000, // Phaser seul pèse environ 1,2 Mo
    },
  };
});
