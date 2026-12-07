// Marlo joué au doigt en 844 x 390 (écran tactile simulé) : la vérification « Fini quand » des missions web de Marlo,
// en une commande, sans rien installer :
//   node docs/tests/marlo-au-doigt.ts [dossier des captures]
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
const captures = process.argv[2] ?? join(depot, "dist", "captures-marlo");
mkdirSync(captures, { recursive: true });
const cheminPlaywright = process.env.PLAYWRIGHT ?? join(execSync("npm root -g").toString().trim(), "playwright", "index.mjs");
const { chromium } = await import(cheminPlaywright);

process.env.JEU = "marlo";
const vite = await createServer({ root: join(depot, "jeux/marlo/web"), configFile: join(depot, "vite.config.ts"), server: { port: 0 }, logLevel: "error" });
await vite.listen();
const adresse = `${vite.resolvedUrls!.local[0]}?debug=1`;
const navigateur = await chromium.launch();

// Les places du jeu (720 de haut) sur l'écran du téléphone : le jeu est mis à l'échelle de la hauteur, centré.
const echelle = 390 / 720;
// Vrai plein écran : la largeur du jeu suit la forme de l'écran (commun/web/lancer.ts, largeurPourEcran).
const largeurJeu = Math.max(1280, Math.round(720 * Math.min(2.4, 844 / 390)));
const decalage = (844 - largeurJeu * echelle) / 2;
const lignes: string[] = [];
let fautes = 0;
const ok = (nom: string, vrai: boolean, detail = ""): void => {
  if (!vrai) fautes++;
  lignes.push(`${vrai ? "OK  " : "FAUX"} ${nom}${detail ? ` : ${detail}` : ""}`);
};

type Page = any;
const poisson = (id: string, prix: number): object => ({ poisson: id, taille: 20, variantes: [], prix, unSur: 3 });
// Une partie posée avant le chargement (une seule fois : un rechargement garde la partie du jeu).
async function ouvrir(donnees?: object, vieillie = 0): Promise<{ page: Page; erreurs: string[]; fermer: () => Promise<void> }> {
  const contexte = await navigateur.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, locale: "fr-FR" });
  const page = await contexte.newPage();
  const erreurs: string[] = [];
  page.on("console", (m: any) => { if (m.type() === "error") erreurs.push(m.text()); });
  page.on("pageerror", (e: Error) => erreurs.push(e.message));
  if (donnees) {
    await page.addInitScript(([s, age]: [string, number]) => {
      if (sessionStorage.getItem("posee")) return;
      const lu = JSON.parse(s);
      lu.donnees.instant = Date.now() / 1000 - age;
      localStorage.setItem("usine.marlo", JSON.stringify(lu));
      localStorage.setItem("usine.marlo.tutoriel", "9");
      sessionStorage.setItem("posee", "1");
    }, [JSON.stringify({ version: 1, donnees: { version: 1, ...donnees } }), vieillie]);
  }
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
// 45 s au plus : sur une machine sans carte graphique, le jeu tourne parfois 5 fois moins vite que l'heure réelle.
const attendre = (page: Page, test: string, maxMs = 45000): Promise<boolean> =>
  page.waitForFunction(test, null, { timeout: maxMs, polling: 10 }).then(() => true, () => false);
const EAU = [700, 450];
const phase = "window.__usine.partie.ligne.phase";
// Le combat au ralenti (essai « lent » de scene.ts) : un toucher simulé arrive avec un délai que l'aiguille ne doit pas fausser.
const ralenti = (page: Page, oui: boolean): Promise<void> => essai(page, oui ? "lent" : "normal");
// Un essai du panneau de test (scene.ts, brancherDebug) : lent, normal, pluie, nuit.
const essai = (page: Page, nom: string): Promise<void> =>
  page.evaluate((nom: string) => {
    if (!document.querySelector(`[data-essai="${nom}"]`)) {
      const ouvrir = document.querySelector("#panneau-test > button") as HTMLButtonElement;
      ouvrir.click(); // la liste des essais se remplit à l'ouverture du panneau
      ouvrir.click();
    }
    (document.querySelector(`[data-essai="${nom}"]`) as HTMLButtonElement).click();
  }, nom);
// L'aiguille au milieu de la zone verte (dedans) ou loin d'elle (dehors), puis un toucher.
async function tirer(page: Page, dedans: boolean): Promise<void> {
  const test = dedans
    ? "(() => { const l = window.__usine.partie.ligneEtat; const c = (l.zoneDebut + l.zoneFin) / 2; return l.phase !== 'combat' || Math.abs(l.aiguille - c) < (l.zoneFin - l.zoneDebut) / 5; })()"
    : "(() => { const l = window.__usine.partie.ligneEtat; return l.phase !== 'combat' || l.aiguille < l.zoneDebut - 0.08 || l.aiguille > l.zoneFin + 0.08; })()";
  await attendre(page, test, 4000);
  await toucher(page, EAU, 60);
}
// Lance, attend le « ! », ferre. Vrai si le combat a commencé.
async function ferrer(page: Page): Promise<boolean> {
  await toucher(page, EAU, 150);
  if (!(await attendre(page, `${phase} === "touche"`))) return false;
  await toucher(page, EAU, 100);
  return (await partie(page)).ligne.phase === "combat";
}

try {
  // 1. Partie neuve : on joue dès le premier toucher. Lancer, patience, ferrer, combat gagné, aquarium, combat perdu.
  {
    const { page, erreurs, fermer } = await ouvrir();
    let e = await partie(page);
    ok("partie neuve : 0 pièce, l'étang, des vers, aucun écran titre", e.pieces === 0 && e.eau === "etang" && e.appat === "ver");
    await toucher(page, EAU, 100);
    ok("toucher l'eau : Marlo lance, le flotteur attend", (await partie(page)).ligne.phase === "attente");
    await toucher(page, EAU, 100);
    ok("toucher trop tôt : « Patience ! », la ligne attend toujours", (await ecran(page)).message !== "" && (await partie(page)).ligne.phase === "attente", (await ecran(page)).message);
    await page.screenshot({ path: join(captures, "1-attente.png") });
    const ferre = (await attendre(page, `${phase} === "touche"`)) && (await toucher(page, EAU, 100), (await partie(page)).ligne.phase === "combat");
    ok("le « ! » puis ferrer : le combat commence", ferre);
    await page.screenshot({ path: join(captures, "2-combat.png") });
    await ralenti(page, true);
    for (let i = 0; i < 12 && (await partie(page)).ligne.phase === "combat"; i++) await tirer(page, true);
    await ralenti(page, false);
    e = await partie(page);
    ok("combat gagné : la carte de la prise s'affiche", e.ligne.phase === "prise" && e.ecran.carte !== undefined, e.ligne.phase);
    await page.screenshot({ path: join(captures, "3-prise.png") });
    await toucher(page, e.ecran.carte?.aquarium, 400);
    e = await partie(page);
    ok("la prise va dans l'aquarium", e.aquarium.length === 1 && e.prise === undefined);
    let perdu = false;
    for (let essai = 0; essai < 3 && !perdu; essai++) {
      if (!(await ferrer(page))) { await toucher(page, EAU, 1200); continue; }
      await ralenti(page, true);
      for (let i = 0; i < 3 && (await partie(page)).ligne.phase === "combat"; i++) await tirer(page, false);
      await ralenti(page, false);
      perdu = (await partie(page)).ligne.phase === "fuite";
    }
    ok("trois touchers à côté : le poisson s'échappe", perdu);
    ok("partie neuve : zéro erreur dans la console", erreurs.length === 0, erreurs.join(" | "));
    await fermer();
  }
  // 2. Une partie avancée : vendre le seau, boutique, ouvrir la Rivière, réglages.
  {
    const { page, erreurs, fermer } = await ouvrir({ pieces: 1000, seau: [poisson("gardon", 4), poisson("perchette", 6), poisson("carpeRonde", 15)], eaux: ["etang"], eau: "etang", tempsJeu: 100, coffre: { dernierJour: 1e9, serie: 1 } });
    let e = await partie(page);
    await toucher(page, e.ecran.actions.vendre, 900);
    e = await partie(page);
    ok("vendre : le seau se vide, les pièces montent", e.seau.length === 0 && e.pieces >= 1025, `${Math.floor(e.pieces)} pièces`);
    await page.screenshot({ path: join(captures, "4-vendre.png") });
    await toucher(page, e.ecran.actions.boutique, 400);
    let ec = await ecran(page);
    ok("boutique ouverte : améliorations et appâts", ec.fenetre === "boutique" && ec.boutonsFenetre.length === 7, `${ec.boutonsFenetre.length} boutons`);
    await page.screenshot({ path: join(captures, "5-boutique.png") });
    await toucher(page, ec.boutonsFenetre[0]);
    ok("boutique : la canne passe au niveau 1", (await partie(page)).niveaux.canne === 1);
    await toucher(page, ec.boutonsFenetre[5]);
    e = await partie(page);
    ok("boutique : 10 grillons achetés et choisis", e.poche.grillon === 10 && e.appat === "grillon");
    await toucher(page, ec.fermer);
    ok("boutique fermée d'un toucher", (await ecran(page)).fenetre === "");
    await toucher(page, (await ecran(page)).fleches.droite, 400);
    ec = await ecran(page);
    ok("flèche : l'eau suivante, fermée, montre « Ouvrir »", ec.eauVue === "" && ec.ouvrirEau.length === 2);
    await page.screenshot({ path: join(captures, "6-riviere-fermee.png") });
    await toucher(page, ec.ouvrirEau, 600);
    e = await partie(page);
    ok("la Rivière s'ouvre et devient l'eau regardée", e.eaux.includes("riviere") && e.eau === "riviere");
    await toucher(page, e.ecran.actions.carnet, 400);
    ok("le carnet s'ouvre sur l'eau regardée", (await ecran(page)).fenetre === "carnet");
    await page.screenshot({ path: join(captures, "7-carnet.png") });
    await toucher(page, (await ecran(page)).fermer);
    await toucher(page, (await ecran(page)).reglages, 400);
    ec = await ecran(page);
    ok("réglages : son, langue, effacer", ec.fenetre === "reglages" && ec.boutonsFenetre.length === 3);
    await toucher(page, ec.fermer);
    ok("partie avancée : zéro erreur dans la console", erreurs.length === 0, erreurs.join(" | "));
    await fermer();
  }
  // 3. Le retour après une heure : l'aquarium a rapporté (à moitié), une fenêtre le dit.
  {
    const { page, erreurs, fermer } = await ouvrir({ pieces: 10, aquarium: [poisson("moustachu", 600)], coffre: { dernierJour: 1e9, serie: 1 } }, 3600);
    const e = await partie(page);
    ok("retour : 1 800 pièces de l'aquarium, fenêtre du retour", e.pieces >= 1800 && e.ecran.fenetre === "info", `${Math.floor(e.pieces)} pièces`);
    await page.screenshot({ path: join(captures, "8-retour.png") });
    ok("retour : zéro erreur dans la console", erreurs.length === 0, erreurs.join(" | "));
    await fermer();
  }
  // 4. P7 : la pluie, le légendaire garanti de la 1re partie, « Le rattraper » (portail local), le carnet, la nuit, les défis.
  {
    const { page, erreurs, fermer } = await ouvrir({ coffre: { dernierJour: 1e9, serie: 1 } });
    await essai(page, "pluie");
    await page.waitForTimeout(600);
    let e = await partie(page);
    ok("pluie : le temps change et une bulle l'explique", e.temps.temps === "pluie" && e.ecran.bulle !== "", e.ecran.bulle);
    await page.screenshot({ path: join(captures, "9-pluie.png") });
    let legendaire = false;
    let perdu = false;
    for (let i = 0; i < 4 && !perdu; i++) {
      if (!(await ferrer(page))) { await toucher(page, EAU, 1200); continue; }
      legendaire = (await partie(page)).ligneEtat.rarete === "legendaire";
      await ralenti(page, true);
      for (let j = 0; j < 4 && (await partie(page)).ligne.phase === "combat"; j++) await tirer(page, false);
      await ralenti(page, false);
      perdu = (await partie(page)).ligne.phase === "fuite";
    }
    ok("sous la pluie, la 1re partie fait mordre la carpe koï légendaire", legendaire);
    await page.waitForTimeout(400);
    let ec = await ecran(page);
    ok("il s'échappe : « Le rattraper » s'affiche", perdu && ec.pubs.rattraper.length === 2);
    await page.screenshot({ path: join(captures, "10-rattraper.png") });
    await toucher(page, ec.pubs.rattraper, 200);
    const repris = await attendre(page, `${phase} === "combat"`, 6000);
    ok("après la pub (portail local), le combat reprend", repris);
    await ralenti(page, true);
    for (let i = 0; i < 14 && (await partie(page)).ligne.phase === "combat"; i++) await tirer(page, true);
    await ralenti(page, false);
    e = await partie(page);
    ok("le légendaire est pris", e.ligne.phase === "prise" && e.prise?.poisson === "koiCouronnee", `${e.ligne.phase} ${e.prise?.poisson}`);
    await page.screenshot({ path: join(captures, "11-legendaire.png") });
    await toucher(page, e.ecran.carte?.seau, 400);
    ec = await ecran(page);
    ok("du nouveau : point rouge sur le carnet", ec.points.carnet === true);
    await toucher(page, ec.actions.carnet, 400);
    ec = await ecran(page);
    ok("le carnet s'ouvre, le point rouge s'en va", ec.fenetre === "carnet" && ec.points.carnet === false);
    await page.screenshot({ path: join(captures, "12-carnet.png") });
    await toucher(page, ec.fermer);
    await essai(page, "nuit");
    await page.waitForTimeout(800);
    e = await partie(page);
    const vues = await page.evaluate(() => localStorage.getItem("usine.marlo.premieres") ?? "");
    ok("la nuit tombe, sa première fois est expliquée", e.temps.nuit === true && vues.includes("nuit"), vues);
    await page.screenshot({ path: join(captures, "13-nuit.png") });
    await toucher(page, e.ecran.actions.defis, 400);
    ec = await ecran(page);
    ok("défis du jour : 3 défis et le coffre doré", ec.fenetre === "defis" && ec.boutonsFenetre.length === 4, `${ec.boutonsFenetre.length} boutons`);
    await page.screenshot({ path: join(captures, "14-defis.png") });
    await toucher(page, ec.fermer);
    ok("P7 : zéro erreur dans la console", erreurs.length === 0, erreurs.join(" | "));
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
