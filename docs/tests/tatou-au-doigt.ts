// Tatou joué au doigt en 844 x 390 (écran tactile simulé), sur le vrai cœur : Tatou se pilote au joystick (un pouce posé
// et tenu à gauche, vrais événements tactiles envoyés par le protocole Chrome), les boutons se touchent à droite : la vérification « Fini quand »
// d'une mission web de Tatou, en une commande, sans rien installer :
//   node docs/tests/tatou-au-doigt.ts [dossier des captures]
// Le script lance Vite lui-même (portail local, ?debug=1), lit l'état par window.__usine, et dit OK ou FAUX ligne
// par ligne. Playwright n'est pas une dépendance du dépôt : il est déjà installé dans les sessions Claude Code
// (sinon : PLAYWRIGHT=<chemin de playwright/index.mjs>).
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const depot = fileURLToPath(new URL("../../", import.meta.url));
const captures = process.argv[2] ?? join(depot, "dist", "captures-tatou");
mkdirSync(captures, { recursive: true });
const cheminPlaywright = process.env.PLAYWRIGHT ?? join(execSync("npm root -g").toString().trim(), "playwright", "index.mjs");
const { chromium } = await import(cheminPlaywright);

process.env.JEU = "tatou";
const vite = await createServer({ root: join(depot, "jeux/tatou/web"), configFile: join(depot, "vite.config.ts"), server: { port: 0 }, logLevel: "error" });
await vite.listen();
const adresse = `${vite.resolvedUrls!.local[0]}?debug=1`;
const navigateur = await chromium.launch();
const ancienne = readFileSync(join(depot, "docs/tests/audit-2/ancienne-sauvegarde.json"), "utf8");

// Les places du jeu (720 de haut) sur l'écran du téléphone : le jeu est mis à l'échelle de la hauteur, centré.
const echelle = 390 / 720;
// Vrai plein écran : la largeur du jeu suit la forme de l'écran (commun/web/lancer.ts, largeurPourEcran).
const largeurJeu = Math.max(1280, Math.round(720 * Math.min(2.4, 844 / 390)));
const decalage = (844 - largeurJeu * echelle) / 2;
// Au fond : une colonne à droite ; chez le marchand : une rangée en bas (voir ecran.ts, pubs.ts, boutique.ts).
// Places notées pour 1280 de large : les boutons collés à droite glissent de tout le surplus, la boutique (centrée) de la moitié.
const D = largeurJeu - 1280;
const BOUTONS = { dynamite: [1150 + D, 654], remonter: [1150 + D, 548], dalle: [1150 + D, 442], redescendre: [1180 + D, 662], boutique: [998 + D, 662], vendre: [816 + D, 662], pubVente: [634 + D, 662], fermer: [640 + D / 2, 646], griffes: [925 + D / 2, 148] };
const lignes: string[] = [];
let fautes = 0;
const ok = (nom: string, vrai: boolean, detail = ""): void => {
  if (!vrai) fautes++;
  lignes.push(`${vrai ? "OK  " : "FAUX"} ${nom}${detail ? ` : ${detail}` : ""}`);
};

type Page = any;
async function ouvrir(sauvegarde?: string): Promise<{ page: Page; erreurs: string[]; fermer: () => Promise<void> }> {
  const contexte = await navigateur.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const page = await contexte.newPage();
  const erreurs: string[] = [];
  page.on("console", (m: any) => { if (m.type() === "error") erreurs.push(m.text()); });
  page.on("pageerror", (e: Error) => erreurs.push(e.message));
  if (sauvegarde) {
    await page.addInitScript((s: string) => {
      if (sessionStorage.getItem("posee")) return;
      localStorage.setItem("usine.tatou", s);
      localStorage.setItem("usine.tatou.tutoriel", "9");
      sessionStorage.setItem("posee", "1");
    }, sauvegarde);
  }
  await page.goto(adresse);
  await page.waitForFunction(() => (window as any).__usine?.relie === true, null, { timeout: 20000 });
  await page.waitForTimeout(400);
  // L'écran titre « Toucher pour jouer » : capturé, puis fermé d'un toucher au milieu.
  await page.screenshot({ path: join(captures, "0-titre.png") });
  await page.touchscreen.tap(422, 195);
  await page.waitForTimeout(300);
  return { page, erreurs, fermer: () => contexte.close() };
}
const partie = (page: Page): Promise<any> => page.evaluate(() => (window as any).__usine.partie);
async function toucher(page: Page, gx: number, gy: number, attente = 260): Promise<void> {
  await page.touchscreen.tap(decalage + gx * echelle, gy * echelle);
  await page.waitForTimeout(attente);
}
const bouton = (page: Page, nom: keyof typeof BOUTONS, attente?: number): Promise<void> => toucher(page, BOUTONS[nom][0]!, BOUTONS[nom][1]!, attente);
// Le joystick : un pouce posé à gauche (sous la barre du haut, loin des boutons) et glissé dans la direction voulue,
// tenu jusqu'à ce que `jusque` (une condition lue dans la page) soit vraie ou que `maxMs` passe, puis levé.
const POUCE = { x: 150, y: 250 };
const DECALAGE_POUCE = { haut: [0, -60], bas: [0, 60], gauche: [-60, 0], droite: [60, 0] } as const;
const sessions = new WeakMap<object, any>();
async function tenir(page: Page, direction: keyof typeof DECALAGE_POUCE, jusque: string, maxMs = 8000): Promise<boolean> {
  let cdp = sessions.get(page);
  if (!cdp) {
    cdp = await page.context().newCDPSession(page);
    sessions.set(page, cdp);
  }
  const point = (x: number, y: number): object => ({ x, y, id: 1 });
  const [dx, dy] = DECALAGE_POUCE[direction];
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point(POUCE.x, POUCE.y)] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [point(POUCE.x + dx, POUCE.y + dy)] });
  const atteint = await page.waitForFunction(jusque, null, { timeout: maxMs }).then(() => true, () => false);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(250);
  return atteint;
}
const attendre = (page: Page, test: string): Promise<void> => page.waitForFunction(test, null, { timeout: 8000 }).catch(() => undefined);


try {
  // 1. Partie neuve : creuser vers le bas, sur les côtés.
  {
    const { page, erreurs, fermer } = await ouvrir();
    await tenir(page, "bas", "window.__usine.partie.y > 3");
    await tenir(page, "gauche", "window.__usine.partie.x < 3", 2500);
    const e = await partie(page);
    ok("partie neuve : Tatou creuse et descend", e.y > 1, `profondeur ${e.y + 1} m`);
    await page.screenshot({ path: join(captures, "1-creuser.png") });
    ok("partie neuve : zéro erreur dans la console", erreurs.length === 0, erreurs.join(" | "));
    await fermer();
  }
  // 2. L'ancienne sauvegarde du web (forme de provisoire.ts) : une partie neuve, sans plantage.
  {
    const { page, erreurs, fermer } = await ouvrir(ancienne);
    const e = await partie(page);
    ok("ancienne sauvegarde : partie neuve", e.y === -1 && e.record === -1, `y ${e.y}`);
    await tenir(page, "bas", "window.__usine.partie.y >= 1");
    ok("ancienne sauvegarde : on creuse", (await partie(page)).y >= 0);
    ok("ancienne sauvegarde : zéro erreur", erreurs.length === 0, erreurs.join(" | "));
    await fermer();
  }
  // 3. Une partie avancée : pub « vente × 2 », vendre, boutique (acheter, fermer d'un toucher), redescendre,
  //    briser la dalle de l'Argile, dynamite.
  {
    const donnees = {
      version: 2, pieces: 900, sac: { galet: 3, cuivre: 2 }, niveaux: { griffes: 3, sac: 1, lampe: 0, dynamite: 1, robot: 0 },
      couches: ["prairie"], x: 5, y: 27, record: 27, charges: 1, trous: {}, graine: 42, dernierJourCoffre: -1, serie: 0,
      recharge: 0, venteDouble: false, attentePubVente: 0, instant: Date.now() / 1000 - 600,
    };
    const { page, erreurs, fermer } = await ouvrir(JSON.stringify({ version: 2, donnees }));
    let e = await partie(page);
    ok("reprise en haut du puits, libre d'aller au marchand", e.lieu === "fond" && e.y === -1, `${e.lieu}, y ${e.y}`);
    // Pousser vers l'échoppe (au joystick) : Tatou y entre tout seul.
    const versLaDroite = "window.__usine.partie.lieu === 'surface'";
    if (!(await tenir(page, "droite", versLaDroite, 5000))) await tenir(page, "gauche", versLaDroite, 9000);
    e = await partie(page);
    ok("reprise chez le marchand", e.lieu === "surface", e.lieu);
    await page.screenshot({ path: join(captures, "2-surface.png") });
    // « Vente × 2 » vend tout de suite le sac doublé (fiche, « Les pubs sur les portails »).
    const avant = (await partie(page)).etat.stock.pieces;
    await bouton(page, "pubVente", 200);
    await attendre(page, `window.__usine.partie.etat.stock.pieces > ${avant}`);
    e = await partie(page);
    ok("pub vue : le sac est vendu tout de suite, et vide", Object.values(e.sac).every((n) => n === 0), JSON.stringify(e.sac));
    // Le prix normal du sac (galet, cuivre, filon du jour × 2 compris), puis × 2 pour la pub.
    const eqT = JSON.parse(readFileSync(join(depot, "jeux/tatou/equilibrage.json"), "utf8"));
    const { filonDuJour } = await import(join(depot, "jeux/tatou/coeur/index.ts"));
    const filon = filonDuJour({ etat: { zones: ["prairie"] } }, eqT, Math.floor(Date.now() / 86400000));
    const prix = (id: string): number => eqT.ressources.find((r: { id: string }) => r.id === id).prixVente * (filon === id ? eqT.creusage.quotidien.multiplicateurFilon : 1);
    const attendu = 2 * (3 * prix("galet") + 2 * prix("cuivre"));
    ok(`vente × 2 : (3 galets + 2 cuivres) × 2 = ${attendu} pièces`, e.etat.stock.pieces - avant === attendu, String(e.etat.stock.pieces - avant));
    await bouton(page, "boutique", 400);
    await page.screenshot({ path: join(captures, "3-boutique.png") });
    const griffes = e.ameliorations.griffes;
    await bouton(page, "griffes", 300);
    ok("boutique : griffes achetées", (await partie(page)).ameliorations.griffes === griffes + 1);
    await bouton(page, "fermer", 300);
    await bouton(page, "redescendre", 200);
    await attendre(page, "window.__usine.partie.lieu === 'fond'");
    e = await partie(page);
    ok("boutique fermée d'un toucher, puis redescendre", e.lieu === "fond" && e.y === 27, `${e.lieu}, profondeur ${e.y + 1} m`);
    await tenir(page, "bas", "window.__usine.partie.y >= 29", 12000);
    await page.screenshot({ path: join(captures, "4-dalle.png") });
    await bouton(page, "dalle", 1600);
    e = await partie(page);
    ok("dalle de l'Argile brisée", e.etat.zones.includes("argile"), e.etat.zones.join(", "));
    await tenir(page, "bas", "window.__usine.partie.y >= 32", 6000);
    const charges = (await partie(page)).charges;
    await bouton(page, "dynamite", 800);
    ok("dynamite : une charge utilisée", (await partie(page)).charges === charges - 1);
    await page.screenshot({ path: join(captures, "5-argile.png") });
    ok("partie avancée : zéro erreur dans la console", erreurs.length === 0, erreurs.join(" | "));
    await fermer();
  }
  // 4. Le téléphone tenu en hauteur.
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
