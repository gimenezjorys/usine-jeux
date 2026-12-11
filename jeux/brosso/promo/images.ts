// Les images de Brosso pour les portails, en une commande (environ 2 minutes) :
//   node jeux/brosso/promo/images.ts
// 4 captures 1688 x 780 (téléphone 844 x 390, × 2) en partie réelle, une vidéo de 15 s en 1920 x 1080 (ffmpeg) du
// « moment à filmer » de la fiche (pleine lune : le Roi Grignote, les lanternes, le doigt qui éclaire),
// et les 4 couvertures. PROVISOIRES tant que la planche 9 n'est pas arrivée (N8) : la couverture est une vraie image
// du jeu en formes simples (la nuit de pleine lune) et le titre en Fredoka ; seul texte : le titre.
// Captures et couvertures vont dans jeux/brosso/promo/images/ ; la vidéo dans dist/brosso-promo/ (trop lourde pour le dépôt).
// Playwright et ffmpeg sont déjà installés dans les sessions Claude Code (sinon : PLAYWRIGHT=<chemin de index.mjs>).
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import en from "../textes.en.json" with { type: "json" };

const depot = fileURLToPath(new URL("../../../", import.meta.url));
const sortie = join(depot, "jeux/brosso/promo/images");
const dossierVideo = join(depot, "dist/brosso-promo");
rmSync(dossierVideo, { recursive: true, force: true });
mkdirSync(dossierVideo, { recursive: true });
mkdirSync(sortie, { recursive: true });
const cheminPlaywright = process.env.PLAYWRIGHT ?? join(execSync("npm root -g").toString().trim(), "playwright", "index.mjs");
const { chromium } = await import(cheminPlaywright);

process.env.JEU = "brosso";
const vite = await createServer({ root: join(depot, "jeux/brosso/web"), configFile: join(depot, "vite.config.ts"), server: { port: 0 }, logLevel: "error" });
await vite.listen();
const adresse = `${vite.resolvedUrls!.local[0]}?debug=1`;
const navigateur = await chromium.launch();

type Page = any;
// Une ferme bien partie : 3 champs, un Verger plein de fruits (dont des fruits d'or), 5 lanternes, la nuit 7 (pleine lune).
const plant = (murs: number, ors = 0): object => ({ progres: 2, murs, ors });
const partie = {
  pieces: 8400, lucioles: 640, panier: [], champ: "verger", niveaux: { panier: 3, arrosoir: 2, lanterneBrosso: 4 },
  champs: [
    { id: "verger", plants: [plant(3), plant(3, 1), plant(2), plant(3), plant(3), plant(1), plant(3, 1), plant(2)] },
    { id: "mais", plants: [plant(3), plant(2), plant(3), plant(3)] },
    { id: "citrouilles", plants: [plant(1), plant(2)] },
  ],
  lanternes: [
    { place: 0, sorte: "lanterne", niveau: 4, eteinte: 0, eclair: 0 },
    { place: 1, sorte: "champignon", niveau: 1, eteinte: 0, eclair: 0 },
    { place: 2, sorte: "tournesol", niveau: 2, eteinte: 0, eclair: 0 },
    { place: 3, sorte: "lanterne", niveau: 2, eteinte: 0, eclair: 0 },
    { place: 4, sorte: "feu", niveau: 0, eteinte: 0, eclair: 0 },
  ],
  numeroNuit: 7, tempsDansJour: 0, premiere: { active: false }, tempsJeu: 1500,
};

// Une partie posée avant le chargement (une seule fois), aides déjà vues, panneau Test caché sur l'image.
async function ouvrir(largeur: number, hauteur: number, echelle: number, video?: string): Promise<{ page: Page; fermer: () => Promise<void> }> {
  const contexte = await navigateur.newContext({
    viewport: { width: largeur, height: hauteur }, deviceScaleFactor: echelle, hasTouch: true, isMobile: video === undefined, locale: "en-US",
    recordVideo: video ? { dir: video, size: { width: largeur, height: hauteur } } : undefined,
  });
  const page = await contexte.newPage();
  await page.addInitScript((s: string) => {
    if (sessionStorage.getItem("posee")) return;
    localStorage.setItem("usine.brosso", s);
    localStorage.setItem("usine.brosso.tutoriel", "9");
    localStorage.setItem("usine.brosso.premieres", "nuit,grenier,voletteur,pleineLune");
    sessionStorage.setItem("posee", "1");
  }, JSON.stringify({ version: 1, donnees: { version: 1, ...partie, instant: Date.now() / 1000 } }));
  await page.goto(adresse);
  await page.waitForFunction(() => (window as any).__usine?.relie === true, null, { timeout: 20000 });
  await page.addStyleTag({ content: "#panneau-test { visibility: hidden !important; }" });
  await page.waitForTimeout(600);
  return { page, fermer: () => contexte.close() };
}

const etat = (page: Page): Promise<any> => page.evaluate(() => (window as any).__usine.partie);
const essai = (page: Page, nom: string): Promise<void> =>
  page.evaluate((nom: string) => {
    if (!document.querySelector(`[data-essai="${nom}"]`)) {
      const b = document.querySelector("#panneau-test > button") as HTMLButtonElement;
      b.click();
      b.click();
    }
    (document.querySelector(`[data-essai="${nom}"]`) as HTMLButtonElement).click();
  }, nom);
const attendre = (page: Page, test: string, maxMs: number): Promise<boolean> =>
  page.waitForFunction(test, null, { timeout: maxMs }).then(() => true, () => false);
// Toucher une place du jeu (720 de haut, largeur suivant l'écran), sur un écran de la taille donnée.
async function toucher(page: Page, place: number[] | undefined, largeur: number, hauteur: number, attente = 400): Promise<void> {
  if (!place || place.length < 2) return;
  const k = hauteur / 720;
  const largeurJeu = Math.max(1280, Math.round(720 * Math.min(2.4, largeur / hauteur)));
  await page.touchscreen.tap((largeur - largeurJeu * k) / 2 + place[0]! * k, place[1]! * k);
  await page.waitForTimeout(attente);
}
// Éclairer la Grignote la plus proche du grenier pendant `ms` millisecondes.
async function chasser(page: Page, largeur: number, hauteur: number, ms: number): Promise<void> {
  const fin = Date.now() + ms;
  while (Date.now() < fin) {
    const g = (await etat(page)).ecran.grignotes.filter((x: any) => x.visible).sort((a: any, b: any) => a.x - b.x)[0];
    if (g) await toucher(page, [g.x, g.y], largeur, hauteur, 120);
    else await page.waitForTimeout(200);
  }
}

// ---- Les 4 captures (844 x 390, × 2) ----
{
  const [L, H] = [844, 390];
  const { page, fermer } = await ouvrir(L, H, 2);
  let e = await etat(page);
  if (e.ecran.fenetre) await toucher(page, e.ecran.fermer, L, H);
  await page.screenshot({ path: join(sortie, "capture-1-ferme.png") });
  e = await etat(page);
  await toucher(page, e.ecran.actions.boutique, L, H, 700);
  await page.screenshot({ path: join(sortie, "capture-4-boutique.png") });
  await toucher(page, (await etat(page)).ecran.fermer, L, H);
  await essai(page, "soir");
  await attendre(page, "window.__usine.partie.moment.phase === 'crepuscule'", 8000);
  await page.waitForTimeout(6000);
  await page.screenshot({ path: join(sortie, "capture-2-crepuscule.png") });
  await attendre(page, "window.__usine.partie.vues.some((g) => g.sorte === 'roiGrignote')", 90000);
  await chasser(page, L, H, 2500);
  await page.screenshot({ path: join(sortie, "capture-3-roi.png") });
  await fermer();
}

// ---- La vidéo de 15 s (1920 x 1080) et l'image de la couverture ----
const fond = join(dossierVideo, "fond-couverture.png");
{
  const [L, H] = [1920, 1080];
  const { page, fermer } = await ouvrir(L, H, 1, dossierVideo);
  const e = await etat(page);
  if (e.ecran.fenetre) await toucher(page, e.ecran.fermer, L, H);
  await essai(page, "soir");
  await essai(page, "rapide");
  await attendre(page, "window.__usine.partie.moment.phase === 'nuit'", 30000);
  await essai(page, "normal");
  await attendre(page, "window.__usine.partie.vues.length >= 3", 30000);
  await chasser(page, L, H, 5000);
  await attendre(page, "window.__usine.partie.vues.some((g) => g.sorte === 'roiGrignote')", 90000);
  await page.screenshot({ path: fond });
  await chasser(page, L, H, 9000);
  await fermer();
  const film = readdirSync(dossierVideo).find((f) => f.endsWith(".webm"));
  if (film) {
    const duree = Number(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${join(dossierVideo, film)}"`).toString().trim()) || 20;
    const debut = Math.max(0, duree - 15.5);
    execSync(`ffmpeg -y -loglevel error -ss ${debut} -i "${join(dossierVideo, film)}" -t 15 -an -c:v libx264 -pix_fmt yuv420p -crf 26 -preset slow -movflags +faststart "${join(dossierVideo, "brosso-video-15s-1920x1080.mp4")}"`);
  }
}

// ---- Les couvertures : la planche 9 remplit le cadre ; le titre, seul texte, en haut ----
const fredoka = readFileSync(join(depot, "jeux/brosso/web/public/polices/fredoka-600.woff2")).toString("base64");
// Fond : la planche 9 (couverture reçue, 1024 x 576), recadrée au centre selon le format.
const image = readFileSync(join(sortie, "recues/9-couverture.png")).toString("base64");
function couverture(L: number, H: number, titre: string[], taille: number): string {
  const [LI, HI] = [1024, 576];
  const k = Math.max(L / LI, H / HI);
  const [w, h] = [LI * k, HI * k];
  const x = (L - w) / 2;
  const y = (H - h) / 2;
  let corps = `<image href="data:image/png;base64,${image}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  titre.forEach((ligne, i) => {
    const yl = taille * 1.05 + i * taille * 1.02;
    corps += `<text x="${L / 2}" y="${yl}" class="t" fill="#fff27a" stroke="#2c2350" stroke-width="${taille * 0.14}" paint-order="stroke">${ligne}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${H}" viewBox="0 0 ${L} ${H}">` +
    `<style>@font-face{font-family:F;src:url(data:font/woff2;base64,${fredoka})}.t{font-family:F;font-size:${taille}px;text-anchor:middle;stroke-linejoin:round}</style>${corps}</svg>`;
}
const titre = en.titre.replace("'", "’");
const deuxLignes = ["Brosso’s", "Firefly Farm"];
const couvertures: Array<[string, number, number, string[], number]> = [
  ["crazygames-paysage-1920x1080.png", 1920, 1080, [titre], 130],
  ["crazygames-portrait-800x1200.png", 800, 1200, deuxLignes, 110],
  ["crazygames-carre-800x800.png", 800, 800, deuxLignes, 96],
  ["itchio-couverture-630x500.png", 630, 500, deuxLignes, 64],
];
const page = await navigateur.newPage();
for (const [nom, L, H, lignes, taille] of couvertures) {
  await page.setViewportSize({ width: L, height: H });
  await page.setContent(`<html><body style="margin:0">${couverture(L, H, lignes, taille)}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(sortie, nom) });
}

await navigateur.close();
await vite.close();
console.log(`Captures et couvertures dans ${sortie} ; vidéo : ${join(dossierVideo, "brosso-video-15s-1920x1080.mp4")}`);
