// Brosso joué au doigt en 844 x 390 (écran tactile simulé) : la vérification « Fini quand » des missions web de Brosso,
// en une commande, sans rien installer :
//   node docs/tests/brosso-au-doigt.ts [dossier des captures]
// Le script lance Vite lui-même (portail local, ?debug=1), lit la partie et les places à toucher par
// window.__usine.partie (scene.ts, placesPourTests), et dit OK ou FAUX ligne par ligne.
// Playwright n'est pas une dépendance du dépôt : il est déjà installé dans les sessions Claude Code
// (sinon : PLAYWRIGHT=<chemin de playwright/index.mjs>).
import { execSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const depot = fileURLToPath(new URL("../../", import.meta.url));
const captures = process.argv[2] ?? join(depot, "dist", "captures-brosso");
mkdirSync(captures, { recursive: true });
const cheminPlaywright = process.env.PLAYWRIGHT ?? join(execSync("npm root -g").toString().trim(), "playwright", "index.mjs");
const { chromium } = await import(cheminPlaywright);

process.env.JEU = "brosso";
const vite = await createServer({ root: join(depot, "jeux/brosso/web"), configFile: join(depot, "vite.config.ts"), server: { port: 0 }, logLevel: "error" });
await vite.listen();
const adresse = `${vite.resolvedUrls!.local[0]}?debug=1`;
const navigateur = await chromium.launch();

// Les places du jeu (720 de haut) sur l'écran du téléphone : le jeu est mis à l'échelle de la hauteur, centré.
const echelle = 390 / 720;
const largeurJeu = Math.max(1280, Math.round(720 * Math.min(2.4, 844 / 390)));
const decalage = (844 - largeurJeu * echelle) / 2;
const lignes: string[] = [];
let fautes = 0;
const ok = (nom: string, vrai: boolean, detail = ""): void => {
  if (!vrai) fautes++;
  lignes.push(`${vrai ? "OK  " : "FAUX"} ${nom}${detail ? ` : ${detail}` : ""}`);
};

type Page = any;
// Une sauvegarde posée avant le chargement (une seule fois : un rechargement garde la partie du jeu).
async function ouvrir(sauvegarde?: string, vieillie = 0, tutoriel = "9"): Promise<{ page: Page; erreurs: string[]; fermer: () => Promise<void> }> {
  const contexte = await navigateur.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, locale: "fr-FR" });
  const page = await contexte.newPage();
  const erreurs: string[] = [];
  page.on("console", (m: any) => { if (m.type() === "error") erreurs.push(m.text()); });
  page.on("pageerror", (e: Error) => erreurs.push(e.message));
  await page.addInitScript(([s, age, tuto]: [string, number, string]) => {
    if (sessionStorage.getItem("posee")) return;
    if (s) {
      const lu = JSON.parse(s);
      lu.donnees.instant -= age;
      localStorage.setItem("usine.brosso", JSON.stringify(lu));
    }
    localStorage.setItem("usine.brosso.tutoriel", tuto);
    sessionStorage.setItem("posee", "1");
  }, [sauvegarde ?? "", vieillie, tutoriel]);
  await page.goto(adresse);
  await page.waitForFunction(() => (window as any).__usine?.relie === true, null, { timeout: 20000 });
  await page.waitForTimeout(400);
  return { page, erreurs, fermer: () => contexte.close() };
}
const partie = (page: Page): Promise<any> => page.evaluate(() => (window as any).__usine.partie);
const ecran = async (page: Page): Promise<any> => (await partie(page)).ecran;
async function toucher(page: Page, place: number[] | undefined, attente = 300): Promise<void> {
  if (!place || place.length < 2) return;
  await page.touchscreen.tap(decalage + place[0]! * echelle, place[1]! * echelle);
  await page.waitForTimeout(attente);
}
// Un glissé au doigt (événements tactiles), d'une place du jeu à une autre.
async function glisser(page: Page, de: number[], vers: number[]): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  const point = (p: number[]): { x: number; y: number } => ({ x: decalage + p[0]! * echelle, y: p[1]! * echelle });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point(de)] });
  for (let i = 1; i <= 8; i++) {
    const p = [de[0]! + ((vers[0]! - de[0]!) * i) / 8, de[1]! + ((vers[1]! - de[1]!) * i) / 8];
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [point(p)] });
    await page.waitForTimeout(30);
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(300);
}
const attendre = (page: Page, test: string, maxMs = 45000): Promise<boolean> =>
  page.waitForFunction(test, null, { timeout: maxMs, polling: 20 }).then(() => true, () => false);
// Un essai du panneau de test (scene.ts, brancherDebug).
const essai = (page: Page, nom: string): Promise<void> =>
  page.evaluate((nom: string) => {
    if (!document.querySelector(`[data-essai="${nom}"]`)) {
      const ouvrir = document.querySelector("#panneau-test > button") as HTMLButtonElement;
      ouvrir.click();
      ouvrir.click();
    }
    (document.querySelector(`[data-essai="${nom}"]`) as HTMLButtonElement).click();
  }, nom);
const P = "window.__usine.partie";
const panier = (e: any): number => e.panier.reduce((s: number, l: any) => s + l.n, 0);

let sauvegarde = "";
try {
  // 1. Le jour : on joue dès le premier toucher. Cueillir, glisser, vendre, boutique.
  {
    const { page, erreurs, fermer } = await ouvrir(undefined, 0, "0");
    let e = await partie(page);
    ok("partie neuve : 0 pièce, le Verger, 2 plants, aucun écran titre", e.pieces === 0 && e.champ === "verger" && e.champs[0].plants.length === 2 && e.ecran.fenetre === "");
    await essai(page, "rapide");
    await attendre(page, `${P}.champs[0].plants[0].murs >= 2 && ${P}.champs[0].plants[1].murs >= 1`);
    await essai(page, "normal");
    await toucher(page, e.ecran.plants[0]);
    e = await partie(page);
    ok("toucher un pommier : une pomme au panier", panier(e) === 1, `${panier(e)}`);
    await page.screenshot({ path: join(captures, "1-jour.png") });
    await glisser(page, [e.ecran.plants[0][0] - 60, e.ecran.plants[0][1]], [e.ecran.plants[1][0] + 60, e.ecran.plants[1][1]]);
    e = await partie(page);
    ok("glisser sur les pommiers : un fruit par plant", panier(e) === 3, `${panier(e)}`);
    await toucher(page, e.ecran.vendre, 500);
    e = await partie(page);
    ok("Vendre : panier vide, des pièces", panier(e) === 0 && e.pieces > 0, `${e.pieces} pièces`);
    ok("le tutoriel avance (cueillir, vendre)", Number(await page.evaluate(() => localStorage.getItem("usine.brosso.tutoriel"))) >= 2);
    await toucher(page, e.ecran.vendre, 300);
    ok("Vendre un panier vide : la raison en une ligne", (await ecran(page)).message !== "", (await ecran(page)).message);
    await essai(page, "riche");
    await toucher(page, e.ecran.actions.boutique, 400);
    let ec = await ecran(page);
    ok("boutique : plant, 5 améliorations, champ suivant", ec.fenetre === "boutique" && ec.boutonsFenetre.length === 7, `${ec.boutonsFenetre.length} boutons`);
    await page.screenshot({ path: join(captures, "2-boutique.png") });
    await toucher(page, ec.boutonsFenetre[0], 300);
    await toucher(page, ec.boutonsFenetre[1], 300);
    e = await partie(page);
    ok("acheter un pommier et améliorer le panier", e.champs[0].plants.length === 3 && e.niveaux.panier === 1, `${e.champs[0].plants.length} plants`);
    const tempsAvant = e.tempsDansJour;
    await page.waitForTimeout(800);
    ok("fenêtre ouverte : le temps du jeu s'arrête", (await partie(page)).tempsDansJour === tempsAvant);
    await toucher(page, ec.boutonsFenetre[6], 500);
    e = await partie(page);
    ok("ouvrir le Champ de maïs", e.champs.length === 2 && e.champ === "mais", e.champ);
    ec = await ecran(page);
    await toucher(page, ec.nav.gauche, 400);
    ok("flèche : retour au Verger", (await partie(page)).champ === "verger");
    await glisser(page, [700, 620], [300, 620]);
    ok("glisser : le champ suivant", (await partie(page)).champ === "mais");
    // 2. Le soir et la nuit : poser la lanterne, éclairer les Grignotes, l'aube.
    await essai(page, "soir");
    ok("le crépuscule arrive", await attendre(page, `${P}.moment.phase === "crepuscule"`, 5000));
    await page.waitForTimeout(500);
    ec = await ecran(page);
    await toucher(page, ec.emplacements[2], 400);
    ec = await ecran(page);
    ok("toucher une place du chemin : le choix des lanternes", ec.fenetre === "lanternes" && ec.boutonsFenetre.length === 5, ec.fenetre);
    await page.screenshot({ path: join(captures, "3-lanternes.png") });
    await toucher(page, ec.boutonsFenetre[0], 400);
    e = await partie(page);
    ok("poser une Lanterne", e.lanternes.length === 1 && e.lanternes[0].place === 2 && (await ecran(page)).fenetre === "", JSON.stringify(e.lanternes));
    await page.screenshot({ path: join(captures, "4-crepuscule.png") });
    ok("la nuit tombe", await attendre(page, `${P}.moment.phase === "nuit"`, 30000));
    await essai(page, "lent");
    let touchees = 0;
    for (let i = 0; i < 80 && touchees < 3; i++) {
      await attendre(page, `${P}.ecran.grignotes.some((g) => g.visible)`, 8000);
      ec = await ecran(page);
      const g = ec.grignotes.find((x: any) => x.visible);
      if (!g) break;
      await toucher(page, [g.x, g.y], 60);
      touchees = (await partie(page)).nuit?.chassees ?? touchees;
    }
    await page.screenshot({ path: join(captures, "5-nuit.png") });
    e = await partie(page);
    ok("toucher les Grignotes : chassées, des lucioles", (e.nuit?.chassees ?? 0) >= 1 && e.lucioles > 0, `${e.nuit?.chassees} chassées`);
    await essai(page, "rapide");
    ok("l'aube et son bilan", await attendre(page, `${P}.ecran.fenetre === "bilan"`, 60000));
    await essai(page, "normal");
    await page.screenshot({ path: join(captures, "6-aube.png") });
    await toucher(page, (await ecran(page)).fermer, 400);
    ok("le jour revient", await attendre(page, `${P}.moment.phase === "jour"`, 10000));
    // 3. Réglages.
    await toucher(page, (await ecran(page)).reglages, 400);
    ec = await ecran(page);
    ok("réglages : son, musique, langue, effacer", ec.fenetre === "reglages" && ec.boutonsFenetre.length === 4);
    await toucher(page, ec.boutonsFenetre[0], 300);
    ok("couper le son", await page.evaluate(() => localStorage.getItem("usine.son")) === "coupe");
    await toucher(page, ec.boutonsFenetre[0], 300);
    await toucher(page, ec.fermer, 300);
    await page.waitForTimeout(10500);
    sauvegarde = await page.evaluate(() => localStorage.getItem("usine.brosso")) ?? "";
    ok("N4 : zéro erreur dans la console", erreurs.length === 0, erreurs.join(" | "));
    await fermer();
  }
  // N7. La pleine lune et le Roi, « Tout récupérer », le carnet, les défis, la renaissance.
  {
    const { page, erreurs, fermer } = await ouvrir(sauvegarde);
    if ((await ecran(page)).fenetre !== "") await toucher(page, (await ecran(page)).fermer, 300);
    await essai(page, "riche");
    await toucher(page, (await ecran(page)).actions.carnet, 400);
    let ec = await ecran(page);
    ok("carnet : 9 Grignotes et les fruits d'or", ec.fenetre === "carnet" && ec.points.carnet === false, ec.fenetre);
    await page.screenshot({ path: join(captures, "8-carnet.png") });
    await toucher(page, ec.fermer, 300);
    await toucher(page, (await ecran(page)).actions.defis, 400);
    ec = await ecran(page);
    ok("défis du jour : 3 défis et le coffre doré", ec.fenetre === "defis" && ec.boutonsFenetre.length === 4, `${ec.boutonsFenetre.length} boutons`);
    await toucher(page, ec.fermer, 300);
    await essai(page, "pleineLune");
    await essai(page, "remplir");
    await essai(page, "soir");
    ok("pleine lune annoncée au crépuscule", await attendre(page, `${P}.moment.phase === "crepuscule" && ${P}.moment.pleineLune`, 8000));
    ok("pas de pub la nuit (aucune proposition)", await attendre(page, `${P}.moment.phase === "nuit" && ${P}.ecran.pubs.place.length === 0`, 30000));
    await essai(page, "rapide");
    ok("le Roi Grignote sort de la forêt", await attendre(page, `${P}.vues.some((g) => g.sorte === "roiGrignote")`, 60000));
    await page.screenshot({ path: join(captures, "9-roi.png") });
    ok("l'aube : des fruits grignotés", await attendre(page, `${P}.ecran.fenetre === "bilan"`, 90000));
    await essai(page, "normal");
    let e = await partie(page);
    const manges = e.bilan.manges.reduce((s: number, l: any) => s + l.n, 0);
    const avant = e.panier.reduce((s: number, l: any) => s + l.n, 0);
    ok("bilan : « Tout récupérer » (pub) et sa version en lucioles", manges > 0 && e.ecran.boutonsFenetre.length === 2, `${manges} mangés, ${e.ecran.boutonsFenetre.length} boutons`);
    await page.screenshot({ path: join(captures, "10-recuperer.png") });
    await toucher(page, e.ecran.boutonsFenetre[0], 300);
    ok("pub vue jusqu'au bout : les fruits reviennent au panier", await attendre(page, `${P}.bilan.recupere === true`, 10000));
    e = await partie(page);
    ok("panier rempli des fruits rendus", e.panier.reduce((s: number, l: any) => s + l.n, 0) > avant);
    await toucher(page, e.ecran.fermer, 400);
    await essai(page, "fin");
    await page.waitForTimeout(400);
    ec = await ecran(page);
    ok("la fin : le bouton Renaissance", ec.renaissance.length === 2);
    await toucher(page, ec.renaissance, 400);
    ec = await ecran(page);
    ok("fenêtre de la renaissance : renaître et 4 boosts", ec.fenetre === "renaissance" && ec.boutonsFenetre.length === 5, `${ec.boutonsFenetre.length}`);
    await toucher(page, ec.boutonsFenetre[0], 300);
    await toucher(page, ec.boutonsFenetre[0], 600);
    e = await partie(page);
    ok("renaître : ferme neuve, gemmes gagnées, carnet gardé", e.renaissance.nombre === 1 && e.champs.length === 1 && e.renaissance.gemmes > 0 && Object.keys(e.carnet).length > 0, `${e.renaissance.gemmes} gemmes`);
    ok("N7 : zéro erreur dans la console", erreurs.length === 0, erreurs.join(" | "));
    await fermer();
  }
  // 4. Le retour hors ligne : une sauvegarde vieillie de 2 h.
  {
    const { page, erreurs, fermer } = await ouvrir(sauvegarde, 7200);
    const e = await partie(page);
    ok("retour après 2 h : la fenêtre « Bon retour ! », des pièces et « Ferme × 2 »", e.ecran.fenetre === "retour" && e.retour > 0 && e.ecran.boutonsFenetre.length === 1, `${Math.round(e.retour)} pièces`);
    await page.screenshot({ path: join(captures, "7-retour.png") });
    ok("retour : zéro erreur dans la console", erreurs.length === 0, erreurs.join(" | "));
    await fermer();
  }
  // 5. Le téléphone tenu en hauteur.
  {
    const contexte = await navigateur.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: "fr-FR" });
    const page = await contexte.newPage();
    await page.goto(adresse);
    await page.waitForFunction(() => (window as any).__usine?.relie === true, null, { timeout: 20000 });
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
}
console.log(lignes.join("\n"));
console.log(`\n${fautes === 0 ? "Tout est OK" : `${fautes} FAUX`} ; captures dans ${captures}`);
process.exit(fautes === 0 ? 0 : 1);
