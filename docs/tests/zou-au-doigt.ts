// Zou joué au doigt en 844 x 390 (écran tactile simulé) : la vérification « Fini quand » des missions web de Zou,
// en une commande, sans rien installer :
//   node docs/tests/zou-au-doigt.ts [dossier des captures]
// Le script lance Vite lui-même (portail local, ?debug=1), lit la partie et les places à toucher par
// window.__usine.partie (scene.ts, placesPourTests), et dit OK ou FAUX ligne par ligne.
// Playwright n'est pas une dépendance du dépôt : il est déjà installé dans les sessions Claude Code
// (sinon : PLAYWRIGHT=<chemin de playwright/index.mjs>).
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const depot = fileURLToPath(new URL("../../", import.meta.url));
const captures = process.argv[2] ?? join(depot, "dist", "captures-zou");
mkdirSync(captures, { recursive: true });
const cheminPlaywright = process.env.PLAYWRIGHT ?? join(execSync("npm root -g").toString().trim(), "playwright", "index.mjs");
const { chromium } = await import(cheminPlaywright);

process.env.JEU = "zou";
const vite = await createServer({ root: join(depot, "jeux/zou/web"), configFile: join(depot, "vite.config.ts"), server: { port: 0 }, logLevel: "error" });
await vite.listen();
const adresse = `${vite.resolvedUrls!.local[0]}?debug=1`;
// Le même jeu en mode itch.io (pilote itch, sans pubs, sans panneau de test).
const viteItch = await createServer({ root: join(depot, "jeux/zou/web"), configFile: join(depot, "vite.config.ts"), mode: "itch", server: { port: 0 }, logLevel: "error" });
await viteItch.listen();
const adresseItch = viteItch.resolvedUrls!.local[0]!;
const navigateur = await chromium.launch();
const eq = JSON.parse(readFileSync(join(depot, "jeux/zou/equilibrage.json"), "utf8"));
const poussePomme: number = eq.jardin.plantes.find((p: any) => p.id === "pomme").pousseSecondes;

// Les places du jeu (1280 x 720) sur l'écran du téléphone : le jeu est mis à l'échelle de la hauteur, centré.
const echelle = 390 / 720;
const decalage = (844 - 1280 * echelle) / 2;
const lignes: string[] = [];
let fautes = 0;
const ok = (nom: string, vrai: boolean, detail = ""): void => {
  if (!vrai) fautes++;
  lignes.push(`${vrai ? "OK  " : "FAUX"} ${nom}${detail ? ` : ${detail}` : ""}`);
};

type Page = any;
// Une partie posée avant le chargement (une seule fois : un rechargement garde la partie du jeu).
async function ouvrir(donnees?: object, url = adresse, avecGuide = false): Promise<{ page: Page; erreurs: string[]; fermer: () => Promise<void> }> {
  const contexte = await navigateur.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, locale: "fr-FR" });
  const page = await contexte.newPage();
  const erreurs: string[] = [];
  page.on("console", (m: any) => { if (m.type() === "error") erreurs.push(m.text()); });
  page.on("pageerror", (e: Error) => erreurs.push(e.message));
  if (donnees) {
    await page.addInitScript((s: string) => {
      if (sessionStorage.getItem("posee")) return;
      localStorage.setItem("usine.zou", s);
      localStorage.setItem("usine.zou.premieres", "album,defis");
      sessionStorage.setItem("posee", "1");
    }, JSON.stringify({ version: 1, donnees: { version: 1, ...donnees, instant: Date.now() / 1000 } }));
  }
  // Le guide (mode obligatoire) est vérifié à part (0.) : ailleurs, il est déjà fini.
  if (!avecGuide) await page.addInitScript(() => localStorage.setItem("usine.zou.guide", JSON.stringify({ etape: 0, vus: [], fini: true, rejoue: false })));
  await page.goto(url);
  if (url === adresse) await pret(page);
  return { page, erreurs, fermer: () => contexte.close() };
}
const pret = async (page: Page): Promise<void> => {
  await page.waitForFunction(() => (window as any).__usine?.relie === true, null, { timeout: 20000 });
  await page.waitForTimeout(400);
};
const partie = (page: Page): Promise<any> => page.evaluate(() => (window as any).__usine.partie);
const ecran = async (page: Page): Promise<any> => (await partie(page)).ecran;
const argent = (e: any): number => e.etat.stock.pieces ?? 0;
const vide = { plante: "", pousse: 0, recoltes: 0, mutations: [], eclair: false };
async function toucher(page: Page, place: number[] | undefined, attente = 300): Promise<void> {
  if (!place) return;
  await page.touchscreen.tap(decalage + place[0]! * echelle, place[1]! * echelle);
  await page.waitForTimeout(attente);
}
const vitesse = (page: Page, facteur: number): Promise<void> =>
  page.evaluate((f: number) => (document.querySelector(`[data-vitesse="${f}"]`) as HTMLButtonElement).click(), facteur);
const attendre = (page: Page, test: string, maxMs = 10000): Promise<boolean> =>
  page.waitForFunction(test, null, { timeout: maxMs }).then(() => true, () => false);
// Glisser d'un doigt (vrais événements tactiles du protocole Chrome), de droite à gauche.
async function glisser(page: Page, de: number[], a: number[]): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  const point = (x: number, y: number): object => ({ x: decalage + x * echelle, y: y * echelle, id: 1 });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point(de[0]!, de[1]!)] });
  for (let i = 1; i <= 8; i++) {
    const x = de[0]! + ((a[0]! - de[0]!) * i) / 8;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [point(x, de[1]!)] });
    await page.waitForTimeout(30);
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(300);
}

try {
  // 0. Le guide d'une partie neuve : « Suite », puis seule la graine montrée répond (la boutique ne s'ouvre pas).
  {
    const { page, erreurs, fermer } = await ouvrir(undefined, adresse, true);
    const etape = async (): Promise<number> => JSON.parse((await page.evaluate(() => localStorage.getItem("usine.zou.guide"))) ?? "{}").etape ?? -1;
    await toucher(page, [968, 647], 600);
    ok("guide : « Suite » passe à l'étape de la graine", (await etape()) === 1);
    await toucher(page, (await partie(page)).ecran.actions.boutique, 400);
    ok("guide : hors de la cible, rien ne répond (boutique fermée)", (await ecran(page)).fenetre === "" && (await etape()) === 1);
    await page.screenshot({ path: join(captures, "0-guide.png") });
    await toucher(page, [60, 668], 600);
    ok("guide : la graine touchée, étape suivante (planter)", (await etape()) === 2);
    ok("guide : zéro erreur dans la console", erreurs.length === 0, erreurs.join(" | "));
    await fermer();
  }
  // 1. Partie neuve : on joue dès le premier toucher. Planter, attendre, récolter, vendre.
  {
    const { page, erreurs, fermer } = await ouvrir();
    let e = await partie(page);
    ok("partie neuve : 3 carottes et 1 tomate en poche, aucun écran titre", e.poche.carotte === 3 && e.poche.tomate === 1);
    await toucher(page, e.ecran.parcelles[0]);
    await toucher(page, e.ecran.parcelles[1]);
    e = await partie(page);
    ok("planter : deux carottes en terre", e.parcelles[0].plante === "carotte" && e.parcelles[1].plante === "carotte" && e.poche.carotte === 1);
    await toucher(page, e.ecran.parcelles[0], 100);
    ok("récolter trop tôt : la raison s'affiche", (await ecran(page)).message !== "", (await ecran(page)).message);
    await page.screenshot({ path: join(captures, "1-planter.png") });
    await vitesse(page, 60);
    await attendre(page, "window.__usine.partie.parcelles[1].pousse >= 20");
    await vitesse(page, 1);
    await page.screenshot({ path: join(captures, "2-mures.png") });
    await toucher(page, e.ecran.parcelles[0]);
    await toucher(page, e.ecran.parcelles[1]);
    e = await partie(page);
    ok("récolter : 2 carottes dans le panier, parcelles libres", e.panier.length === 2 && e.parcelles[0].recoltes === 0, `panier ${e.panier.length}`);
    await toucher(page, e.ecran.actions.vendre, 100);
    const vendu = await attendre(page, "window.__usine.partie.panier.length === 0 && window.__usine.partie.etat.stock.pieces >= 10");
    await page.screenshot({ path: join(captures, "3-vendre.png") });
    e = await partie(page);
    ok("vendre : Zou vole à l'étal, 2 × 5 pièces (ou × 2 si graine du jour)", vendu && argent(e) >= 10, `${Math.floor(argent(e))} pièces`);
    // La boutique : acheter une carotte, puis fermer.
    await toucher(page, e.ecran.actions.boutique, 400);
    let ec = await ecran(page);
    await page.screenshot({ path: join(captures, "4-boutique.png") });
    ok("boutique ouverte, avec son compte à rebours", ec.fenetre === "boutique" && ec.boutonsFenetre.length >= 1);
    const carottes = (await partie(page)).poche.carotte ?? 0;
    await toucher(page, ec.boutonsFenetre[0]);
    ok("boutique : une graine achetée", ((await partie(page)).poche.carotte ?? 0) === carottes + 1);
    await toucher(page, ec.fermer);
    ok("boutique fermée d'un toucher", (await ecran(page)).fenetre === "");
    ok("partie neuve : zéro erreur dans la console", erreurs.length === 0, erreurs.join(" | "));
    await fermer();
  }
  // 2. Une partie avancée : ouvrir le Verger, glisser vers lui, réglages, effacer.
  {
    const { page, erreurs, fermer } = await ouvrir({ pieces: 400, poche: { carotte: 5, tomate: 2 }, tempsJeu: 100 });
    let e = await partie(page);
    await toucher(page, e.ecran.actions.jardins, 400);
    let ec = await ecran(page);
    ok("fenêtre des jardins", ec.fenetre === "jardins" && ec.boutonsFenetre.length === 1);
    await toucher(page, ec.boutonsFenetre[0], 900);
    e = await partie(page);
    ok("le Verger est ouvert (300 pièces)", e.etat.zones.includes("verger") && argent(e) < 101, e.etat.zones.join(", "));
    await glisser(page, [700, 400], [100, 400]);
    await page.screenshot({ path: join(captures, "5-verger.png") });
    ok("glisser fait défiler les jardins", (await ecran(page)).scrollX > 200, String((await ecran(page)).scrollX));
    await toucher(page, (await ecran(page)).parcelles[13]);
    ok("planter dans le Verger", (await partie(page)).parcelles[13].plante !== "");
    await toucher(page, (await ecran(page)).reglages, 400);
    ec = await ecran(page);
    await page.screenshot({ path: join(captures, "6-reglages.png") });
    ok("réglages ouverts (son, musique, langue, tutoriel, effacer)", ec.fenetre === "reglages" && ec.boutonsFenetre.length === 5);
    await toucher(page, ec.boutonsFenetre[0]);
    ok("réglages : son coupé", await page.evaluate(() => localStorage.getItem("usine.son")) === "coupe");
    await toucher(page, ec.boutonsFenetre[4]);
    ok("effacer : demande une confirmation", (await partie(page)).etat.zones.length === 2);
    await toucher(page, ec.boutonsFenetre[4], 500);
    e = await partie(page);
    ok("effacer confirmé : partie neuve", e.etat.zones.length === 1 && argent(e) === 0 && e.poche.carotte === 3);
    ok("partie avancée : zéro erreur dans la console", erreurs.length === 0, erreurs.join(" | "));
    await fermer();
  }
  // 3. Le retour hors ligne : une sauvegarde vieillie de 2 h (bouton « absence » du panneau Test), rechargée.
  {
    const { page, erreurs, fermer } = await ouvrir({ pieces: 50, niveaux: { herisson: 2 }, parcelles: [{ ...vide, plante: "pomme", recoltes: 5 }, ...Array.from({ length: 59 }, () => vide)] });
    await page.evaluate(() => (document.querySelector("[data-absence-heures='2']") as HTMLButtonElement).click());
    await page.waitForLoadState("load");
    await pret(page);
    const e = await partie(page);
    await page.screenshot({ path: join(captures, "7-retour.png") });
    ok("retour : la fenêtre « Te revoilà »", e.ecran.fenetre === "info");
    ok("retour : le hérisson a gagné pendant l'absence (plafonné)", argent(e) > 500 && argent(e) < 50 + 3600, String(Math.floor(argent(e))));
    ok("retour : la pomme a poussé pendant l'absence", e.parcelles[0].pousse >= poussePomme, String(e.parcelles[0].pousse));
    await toucher(page, e.ecran.fermer);
    await toucher(page, e.ecran.parcelles[0]);
    ok("retour : la pomme se récolte", (await partie(page)).panier.length === 1);
    ok("retour : zéro erreur dans la console", erreurs.length === 0, erreurs.join(" | "));
    await fermer();
  }
  // 5. La vie du jardin : la première pluie (script de la première partie, vers 3 min), un hybride né de deux voisines
  // mûres, une récolte mutée, l'album et les défis.
  {
    const mure = (plante: string, mutations: string[] = []): object => ({ ...vide, plante, pousse: 999, recoltes: 3, mutations });
    const parcelles = [mure("carotte"), mure("tomate"), mure("tomate", ["doree"]), ...Array.from({ length: 57 }, () => vide)];
    const { page, erreurs, fermer } = await ouvrir({ pieces: 100, poche: { carotte: 3 }, tempsJeu: 170, parcelles });
    await vitesse(page, 60);
    const pluie = await attendre(page, "window.__usine.partie.meteo.temps === 'pluie'");
    await vitesse(page, 1);
    await page.waitForTimeout(700);
    await page.screenshot({ path: join(captures, "8-pluie.png") });
    ok("météo : la première pluie tombe", pluie);
    ok("pluie : sa bulle « première fois » est montrée une fois", (await page.evaluate(() => localStorage.getItem("usine.zou.premieres") ?? "")).includes("pluie"));
    await vitesse(page, 60);
    const ne = await attendre(page, "window.__usine.partie.recettes.length > 0", 15000);
    await vitesse(page, 1);
    await page.waitForTimeout(900);
    await page.screenshot({ path: join(captures, "9-hybride.png") });
    let e = await partie(page);
    ok("croisement : Zou a fait naître un hybride (graine en poche)", ne && (e.poche.tomarotte ?? 0) > 0, e.recettes.join(", "));
    await page.waitForTimeout(6000); // la file des fêtes se vide
    await toucher(page, e.ecran.parcelles[2], 500);
    e = await partie(page);
    const doree = e.panier.find((r: any) => r.mutations.includes("doree"));
    ok("mutation : la tomate dorée va au panier, sa pastille s'allume dans l'album", doree !== undefined && (e.album.marques.tomate ?? []).includes("doree"));
    await page.screenshot({ path: join(captures, "10-mutation.png") });
    await toucher(page, e.ecran.album, 500);
    let ec = await ecran(page);
    await page.screenshot({ path: join(captures, "11-album.png") });
    ok("album ouvert d'un toucher", ec.fenetre === "album");
    await toucher(page, ec.fermer);
    await toucher(page, ec.defis, 500);
    ec = await ecran(page);
    await page.screenshot({ path: join(captures, "12-defis.png") });
    ok("défis du jour : 3 défis et le coffre doré", ec.fenetre === "defis" && ec.boutonsFenetre.length === 4);
    await toucher(page, ec.fermer);
    ok("vie du jardin : zéro erreur dans la console", erreurs.length === 0, erreurs.join(" | "));
    await fermer();
  }
  // 6. Une pub récompensée sur le portail local : « Vente × 2 » au-dessus de l'étal, le panier à moitié plein.
  {
    const panier = Array.from({ length: 8 }, () => ({ plante: "carotte", mutations: [] }));
    const { page, erreurs, fermer } = await ouvrir({ pieces: 20, tempsJeu: 100, panier });
    const ec = await ecran(page);
    ok("pub : la proposition « Vente × 2 » est là", ec.pub.genre === "vente", ec.pub.genre);
    await toucher(page, ec.pub.place, 200);
    const vue = await attendre(page, "window.__usine.partie.venteDouble === true", 8000);
    await page.screenshot({ path: join(captures, "13-pub.png") });
    ok("pub vue jusqu'au bout : la prochaine vente compte double", vue);
    ok("pub : zéro erreur dans la console", erreurs.length === 0, erreurs.join(" | "));
    await fermer();
  }
  // 7. itch.io : aucun bouton de pub, même panier plein et boutique ouverte.
  {
    const panier = Array.from({ length: 8 }, () => ({ plante: "carotte", mutations: [] }));
    const { page, erreurs, fermer } = await ouvrir({ pieces: 20, tempsJeu: 100, panier }, adresseItch);
    await attendre(page, "document.body.dataset.pubsProposees !== undefined", 20000);
    await page.waitForTimeout(800);
    await toucher(page, [1190, 244], 600); // la boutique
    await page.screenshot({ path: join(captures, "14-itch.png") });
    ok("itch.io : aucun bouton de pub proposé", await page.evaluate(() => document.body.dataset.pubsProposees) === "0");
    ok("itch.io : zéro erreur dans la console", erreurs.length === 0, erreurs.join(" | "));
    await fermer();
  }
  // 4. Le téléphone tenu en hauteur.
  {
    const contexte = await navigateur.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: "fr-FR" });
    const page = await contexte.newPage();
    await page.goto(adresse);
    await pret(page);
    const affiche = (): Promise<string> => page.evaluate(() => getComputedStyle(document.getElementById("tourner")!).display);
    ok("portrait : « Tourne ton téléphone »", (await affiche()) === "flex");
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(300);
    ok("paysage : l'écran s'en va", (await affiche()) === "none");
    await contexte.close();
  }
} finally {
  await navigateur.close();
  await vite.close();
  await viteItch.close();
}
console.log(lignes.join("\n"));
console.log(`\n${fautes === 0 ? "Tout est OK" : `${fautes} FAUX`} ; captures dans ${captures}`);
process.exit(fautes === 0 ? 0 : 1);
