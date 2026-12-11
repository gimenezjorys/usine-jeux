// Les miniatures de Marlo pour les portails, composées avec les images du jeu (même style que l'écran) :
//   node jeux/marlo/promo/couverture.ts
// Rend jeux/marlo/promo/images/miniature-16x9.jpg (1280 x 720) et miniature-carree.jpg (800 x 800).
// Et itchio/itchio-couverture-630x500.png.
// Seul texte : le titre, en Fredoka, sur le ruban jaune des fenêtres du jeu.
// Playwright est déjà installé dans les sessions Claude Code (sinon : PLAYWRIGHT=<chemin de index.mjs>).
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import en from "../textes.en.json" with { type: "json" };

const depot = fileURLToPath(new URL("../../../", import.meta.url));
const web = join(depot, "jeux/marlo/web/public");
const sortie = join(depot, "jeux/marlo/promo/images");
const { chromium } = await import(process.env.PLAYWRIGHT ?? join(execSync("npm root -g").toString().trim(), "playwright", "index.mjs"));

const url = (chemin: string, type: string): string => `data:${type};base64,${readFileSync(join(web, chemin)).toString("base64")}`;
const img = (nom: string): string => url(`images/${nom}.webp`, "image/webp");
const titre = (en as { titre?: string }).titre ?? "Marlo's Lucky Catch";

// Une scène : le fond de l'Étang, Marlo et son poisson doré, trois prises rares avec leur halo, l'arc-en-ciel, le titre.
function page(l: number, h: number): string {
  const carre = l / h < 1.5; // carrée ou presque (couverture itch.io 630 x 500 : page 800 x 635 réduite)
  const poisson = (nom: string, halo: string, x: number, y: number, t: number, r: number): string => `
    <div class="p" style="left:${x}px;top:${y}px;width:${t}px;height:${t}px;transform:rotate(${r}deg)">
      <img src="${img(halo)}" style="width:100%;height:100%"><img class="f" src="${img(nom)}"></div>`;
  return `<!doctype html><html><head><style>
    @font-face { font-family: Fredoka; src: url(${url("polices/fredoka-600.woff2", "font/woff2")}); font-weight: 600; }
    body { margin: 0; width: ${l}px; height: ${h}px; overflow: hidden; position: relative; font-family: Fredoka; }
    .fond { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: ${carre ? "38%" : "50%"} 50%; }
    .p { position: absolute; } .p img { position: absolute; inset: 0; } .p .f { inset: 18%; width: 64%; height: 64%; object-fit: contain; filter: drop-shadow(0 6px 0 rgba(0,0,0,.25)); }
    .marlo { position: absolute; filter: drop-shadow(0 10px 0 rgba(0,0,0,.25)); }
    .ruban { position: absolute; left: 50%; transform: translateX(-50%); bottom: ${carre ? 40 : 34}px; background: #ffd23f;
      border: 7px solid #2b1d12; border-radius: 30px; box-shadow: 0 10px 0 #c99a12, 0 14px 0 #2b1d12; padding: ${carre ? "6px 34px 12px" : "4px 48px 10px"};
      text-align: center; white-space: ${carre ? "normal" : "nowrap"}; width: ${carre ? "620px" : "auto"}; }
    .ruban span { font-size: ${carre ? 84 : 92}px; line-height: 1.05; color: #fff; -webkit-text-stroke: 14px #2b1d12; paint-order: stroke fill; }
  </style></head><body>
    <img class="fond" src="${img("fond-etang")}">
    <img src="${img("meteo-arcEnCiel")}" style="position:absolute;width:${carre ? 200 : 230}px;left:${carre ? 560 : 1010}px;top:24px;transform:rotate(8deg)">
    ${carre
      ? poisson("poisson-koiCouronnee", "halo-arcEnCiel", 470, 210, 300, -12) + poisson("poisson-hippocampeOr", "halo-dore", 30, 40, 190, -8)
      : poisson("poisson-koiCouronnee", "halo-arcEnCiel", 760, 150, 330, -12) + poisson("poisson-hippocampeOr", "halo-dore", 1050, 230, 200, 8)
        + poisson("poisson-poissonCristal", "halo-fantome", 560, 70, 190, -6)}
    <img class="marlo" src="${img("marlo-5")}" style="${carre ? "left:150px;top:150px;height:440px" : "left:250px;top:110px;height:420px"}">
    <div class="ruban"><span>${carre ? titre.replace(" ", "<br>") : titre}</span></div>
  </body></html>`;
}

const navigateur = await chromium.launch();
for (const [nom, l, h, echelle] of [["miniature-16x9", 1280, 720, 1], ["miniature-carree", 800, 800, 1], ["itchio-couverture-630x500", 800, 635, 630 / 800]] as const) {
  const p = await navigateur.newPage({ viewport: { width: Math.round(l * echelle), height: Math.round(h * echelle) } });
  await p.setContent(page(l, h));
  if (echelle !== 1) await p.evaluate((z: number) => { (document.body.style as any).zoom = String(z); }, echelle);
  await p.evaluate(() => document.fonts.ready);
  await (nom.startsWith("itchio") ? p.screenshot({ path: join(sortie, "itchio", `${nom}.png`) }) : p.screenshot({ path: join(sortie, `${nom}.jpg`), type: "jpeg", quality: 90 }));
  await p.close();
}
await navigateur.close();
console.log(`miniatures rendues dans ${sortie}`);
