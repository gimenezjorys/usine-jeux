// Tournage de Zou pour les vidéos courtes : node outils/videos-courtes/filmer-zou.ts
// Le potager de jeux/zou/promo/images.ts (tomate dorée, piment électrique, voisines mûres) : toucher les plantes,
// la pluie, un nouvel hybride, vendre. Le temps file (× 60) seulement entre deux moments à montrer.
import { attendre, partie, toucher, tourner, vitesse } from "./commun.ts";

const vide = { plante: "", pousse: 0, recoltes: 0, mutations: [], eclair: false };
const mure = (plante: string, mutations: string[] = []): object => ({ ...vide, plante, pousse: 999, recoltes: 3, mutations });
const pousse = (plante: string, secondes: number): object => ({ ...vide, plante, pousse: secondes, recoltes: 3 });
const potager = [mure("carotte"), mure("tomate"), mure("tomate", ["doree"]), pousse("fraise", 30), mure("piment", ["electrique"]),
  pousse("pomme", 40), mure("fraise", ["mouillee"]), pousse("myrtille", 20), mure("courge"), pousse("carotte", 8), mure("myrtille"), pousse("tomate", 15)];
const donnees = { version: 1, pieces: 2400, poche: { carotte: 4, tomate: 2, fraise: 1 }, tempsJeu: 172, parcelles: [...potager, ...Array.from({ length: 48 }, () => vide)] };
const { page, marque, fin } = await tourner("zou", {
  "usine.zou": JSON.stringify({ version: 1, donnees: { ...donnees, instant: Date.now() / 1000 } }),
  "usine.zou.tutoriel": "9",
  "usine.zou.premieres": "album,defis,pluie,croisement,mutation",
});

let e = (await partie(page)).ecran;
for (const i of [2, 4, 0, 1, 8, 10]) await toucher(page, e.parcelles[i], 900); // cueillir : la tomate dorée, le piment électrique…
marque("cueillette");
await vitesse(page, 60);
await attendre(page, "window.__usine.partie.meteo.temps === 'pluie'", 15000);
await vitesse(page, 1);
marque("pluie");
await page.waitForTimeout(3000);
await vitesse(page, 60);
await attendre(page, "window.__usine.partie.recettes.length > 0", 15000);
await vitesse(page, 1);
marque("hybride");
await page.waitForTimeout(4500);
e = (await partie(page)).ecran;
await toucher(page, e.actions.vendre, 3500);
marque(`vendu (${Math.floor((await partie(page)).pieces)} pièces)`);
e = (await partie(page)).ecran;
await toucher(page, e.actions.boutique, 2500);
marque("boutique");
console.log(await fin("zou-brut.webm"));
