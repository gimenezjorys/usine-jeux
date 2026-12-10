// Tournage de Marlo pour les vidéos courtes : node outils/videos-courtes/filmer-marlo.ts
// Une partie avec des pièces et la pluie (1re partie sous la pluie : la carpe koï légendaire mord). Les combats
// sont joués dans la page (toucher au bon moment de l'aiguille, à vitesse normale), le reste au doigt.
import { attendre, partie, toucher, tourner } from "./commun.ts";

const poisson = (id: string, prix: number): object => ({ poisson: id, taille: 20, variantes: [], prix, unSur: 3 });
const donnees = { version: 1, pieces: 180, seau: [poisson("gardon", 4), poisson("perchette", 6), poisson("carpeRonde", 15)], eaux: ["etang"], eau: "etang", tempsJeu: 100, coffre: { dernierJour: 1e9, serie: 1 } };
const { page, marque, fin } = await tourner("marlo", {
  "usine.marlo": JSON.stringify({ version: 1, donnees: { ...donnees, instant: Date.now() / 1000 } }),
  "usine.marlo.tutoriel": "9",
});
const EAU = [700, 450];

// Le pêcheur automatique : ferre au « ! » et tire quand l'aiguille est au milieu de la zone verte (touchers dans la page,
// sans le délai d'un toucher simulé). « rate » : tire à côté, pour montrer un poisson qui s'échappe.
await page.evaluate(([x, y]: number[]) => {
  const w = window as any;
  const toile = document.querySelector("canvas")!;
  let dernier = 0;
  w.__pecheur = { rate: false };
  const taper = (): void => {
    const t = new Touch({ identifier: Date.now(), target: toile, clientX: x, clientY: y });
    toile.dispatchEvent(new TouchEvent("touchstart", { touches: [t], targetTouches: [t], changedTouches: [t], bubbles: true, cancelable: true }));
    toile.dispatchEvent(new TouchEvent("touchend", { touches: [], targetTouches: [], changedTouches: [t], bubbles: true, cancelable: true }));
  };
  const boucle = (): void => {
    const p = w.__usine.partie;
    const l = p.ligneEtat;
    const maintenant = performance.now();
    if (maintenant - dernier > 280) {
      if (p.ligne.phase === "touche") { taper(); dernier = maintenant; }
      else if (l.phase === "combat") {
        const c = (l.zoneDebut + l.zoneFin) / 2;
        const dedans = Math.abs(l.aiguille - c) < (l.zoneFin - l.zoneDebut) / 6;
        const loin = l.aiguille < l.zoneDebut - 0.1 || l.aiguille > l.zoneFin + 0.1;
        if (w.__pecheur.rate ? loin : dedans) { taper(); dernier = maintenant; }
      }
    }
    requestAnimationFrame(boucle);
  };
  boucle();
}, [EAU[0]! * 1.5, EAU[1]! * 1.5]);

const phase = "window.__usine.partie.ligne.phase";
async function pecher(nom: string): Promise<void> {
  await toucher(page, EAU, 200);
  marque(`${nom} : lancer`);
  await attendre(page, `${phase} === "combat"`, 20000);
  marque(`${nom} : ferre (${(await partie(page)).ligneEtat.rarete})`);
  await attendre(page, `${phase} === "prise" || ${phase} === "fuite"`, 20000);
  marque(`${nom} : ${(await partie(page)).ligne.phase}`);
}

// 1. Deux prises à l'étang, la 2e va dans l'aquarium.
await pecher("prise 1");
await page.waitForTimeout(1600);
let e = await partie(page);
await toucher(page, e.ecran.carte?.seau, 500);
await pecher("prise 2");
await page.waitForTimeout(1600);
e = await partie(page);
await toucher(page, e.ecran.carte?.aquarium, 900);
marque("aquarium");
// 2. Vendre le seau, ouvrir la rivière.
e = await partie(page);
await toucher(page, e.ecran.actions.vendre, 1500);
marque("vendu");
await toucher(page, (await partie(page)).ecran.fleches.droite, 700);
e = await partie(page);
await toucher(page, e.ecran.ouvrirEau, 1500);
marque(`riviere ouverte (${(await partie(page)).eau})`);
// 3. La pluie : la carpe koï légendaire.
await page.evaluate(() => {
  const ouvrir = document.querySelector("#panneau-test > button") as HTMLButtonElement;
  ouvrir.click();
  ouvrir.click();
  (document.querySelector('[data-essai="pluie"]') as HTMLButtonElement).click();
});
await page.waitForTimeout(1500);
marque("pluie");
for (let i = 0; i < 3; i++) {
  await pecher(`pluie ${i + 1}`);
  await page.waitForTimeout(2200);
  e = await partie(page);
  if (e.ecran.carte) await toucher(page, e.ecran.carte.aquarium, 900);
  else await page.waitForTimeout(800);
}
marque("fin");
console.log(await fin("marlo-brut.webm"));
