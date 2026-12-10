// Les images de Zou pour les portails, en une commande (environ 1 minute) :
//   node jeux/zou/promo/images.ts
// 4 captures 1688 x 780 (téléphone 844 x 390, × 2) en partie réelle, une vidéo de 15 s en 1920 x 1080 (ffmpeg) du
// « moment à filmer » de la fiche (la variante : la pluie, puis Zou butine deux voisines et un hybride naît),
// et les 5 couvertures (la planche 9, et le titre en Fredoka ; seul texte : le titre).
// Captures et couvertures vont dans jeux/zou/promo/images/ ; la vidéo dans dist/zou-promo/ (trop lourde pour le dépôt).
// Playwright et ffmpeg sont déjà installés dans les sessions Claude Code (sinon : PLAYWRIGHT=<chemin de index.mjs>).
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import en from "../textes.en.json" with { type: "json" };

const depot = fileURLToPath(new URL("../../../", import.meta.url));
const sortie = join(depot, "jeux/zou/promo/images");
const dossierVideo = join(depot, "dist/zou-promo");
rmSync(dossierVideo, { recursive: true, force: true });
mkdirSync(dossierVideo, { recursive: true });
const cheminPlaywright = process.env.PLAYWRIGHT ?? join(execSync("npm root -g").toString().trim(), "playwright", "index.mjs");
const { chromium } = await import(cheminPlaywright);

process.env.JEU = "zou";
const vite = await createServer({ root: join(depot, "jeux/zou/web"), configFile: join(depot, "vite.config.ts"), server: { port: 0 }, logLevel: "error" });
await vite.listen();
const adresse = `${vite.resolvedUrls!.local[0]}?debug=1`;
const navigateur = await chromium.launch();

type Page = any;
const vide = { plante: "", pousse: 0, recoltes: 0, mutations: [], eclair: false };
const mure = (plante: string, mutations: string[] = []): object => ({ ...vide, plante, pousse: 999, recoltes: 3, mutations });
const pousse = (plante: string, secondes: number): object => ({ ...vide, plante, pousse: secondes, recoltes: 3 });
// Un potager bien rempli : deux voisines mûres (carotte, tomate) pour l'hybride, une tomate dorée, un piment électrique.
const potager = [mure("carotte"), mure("tomate"), mure("tomate", ["doree"]), pousse("fraise", 30), mure("piment", ["electrique"]),
  pousse("pomme", 40), mure("fraise", ["mouillee"]), pousse("myrtille", 20), mure("courge"), pousse("carotte", 8), mure("myrtille"), pousse("tomate", 15)];
const partie = { pieces: 2400, poche: { carotte: 4, tomate: 2, fraise: 1 }, tempsJeu: 172, parcelles: [...potager, ...Array.from({ length: 48 }, () => vide)] };

// Une partie posée avant le chargement (une seule fois), bulles du tutoriel déjà vues, panneau Test caché sur l'image.
async function ouvrir(largeur: number, hauteur: number, echelle: number, video?: string): Promise<{ page: Page; fermer: () => Promise<void> }> {
  const contexte = await navigateur.newContext({
    viewport: { width: largeur, height: hauteur }, deviceScaleFactor: echelle, hasTouch: true, isMobile: video === undefined, locale: "en-US",
    recordVideo: video ? { dir: video, size: { width: largeur, height: hauteur } } : undefined,
  });
  const page = await contexte.newPage();
  await page.addInitScript((s: string) => {
    if (sessionStorage.getItem("posee")) return;
    localStorage.setItem("usine.zou", s);
    localStorage.setItem("usine.zou.tutoriel", "9");
    localStorage.setItem("usine.zou.premieres", "album,defis,pluie,croisement,mutation");
    sessionStorage.setItem("posee", "1");
  }, JSON.stringify({ version: 1, donnees: { version: 1, ...partie, instant: Date.now() / 1000 } }));
  await page.goto(adresse);
  await page.waitForFunction(() => (window as any).__usine?.relie === true, null, { timeout: 20000 });
  await page.addStyleTag({ content: "#panneau-test { visibility: hidden !important; }" });
  await page.waitForTimeout(600);
  return { page, fermer: () => contexte.close() };
}

const etat = (page: Page): Promise<any> => page.evaluate(() => (window as any).__usine.partie);
const vitesse = (page: Page, f: number): Promise<void> =>
  page.evaluate((x: number) => (document.querySelector(`[data-vitesse="${x}"]`) as HTMLButtonElement).click(), f);
const attendre = (page: Page, test: string, maxMs: number): Promise<boolean> =>
  page.waitForFunction(test, null, { timeout: maxMs }).then(() => true, () => false);
// Toucher une place du jeu (1280 x 720), sur un écran de la taille donnée.
async function toucher(page: Page, place: number[] | undefined, largeur: number, hauteur: number, attente = 500): Promise<void> {
  if (!place) return;
  // Vrai plein écran (#118) : la hauteur du jeu reste 720, sa largeur suit l'écran (jusqu'à 2,4:1).
  const k = Math.min(hauteur / 720, largeur / 1280);
  const largeurJeu = Math.min(largeur / k, 720 * 2.4);
  await page.touchscreen.tap((largeur - largeurJeu * k) / 2 + place[0]! * k, place[1]! * k);
  await page.waitForTimeout(attente);
}

// ---- Les 4 captures (844 x 390, × 2) ----
{
  const [L, H] = [844, 390];
  const { page, fermer } = await ouvrir(L, H, 2);
  let e = await etat(page);
  await page.screenshot({ path: join(sortie, "capture-1-jardin.png") });
  await vitesse(page, 60);
  await attendre(page, "window.__usine.partie.meteo.temps === 'pluie'", 15000);
  await vitesse(page, 1);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: join(sortie, "capture-2-pluie.png") });
  await vitesse(page, 60);
  await attendre(page, "window.__usine.partie.recettes.length > 0", 15000);
  await vitesse(page, 1);
  await page.waitForTimeout(1000);
  await page.screenshot({ path: join(sortie, "capture-3-hybride.png") });
  await page.waitForTimeout(5000);
  e = await etat(page);
  await toucher(page, e.ecran.actions.boutique, L, H, 700);
  await page.screenshot({ path: join(sortie, "capture-4-boutique.png") });
  await fermer();
}

// ---- La vidéo de 15 s (1920 x 1080) ----
{
  const [L, H] = [1920, 1080];
  const { page, fermer } = await ouvrir(L, H, 1, dossierVideo);
  let e = await etat(page);
  await toucher(page, e.ecran.parcelles[2], L, H, 1200); // la tomate dorée : son prix s'affiche
  await toucher(page, e.ecran.parcelles[4], L, H, 1200); // le piment électrique
  await vitesse(page, 60);
  await attendre(page, "window.__usine.partie.meteo.temps === 'pluie'", 15000);
  await vitesse(page, 1);
  await page.waitForTimeout(2500);
  await vitesse(page, 60);
  await attendre(page, "window.__usine.partie.recettes.length > 0", 15000);
  await vitesse(page, 1);
  await page.waitForTimeout(4000); // Zou butine, « ? + ? » se retourne : nouvel hybride
  e = await etat(page);
  await toucher(page, e.ecran.actions.vendre, L, H, 3000); // Zou porte le panier à l'étal, pluie de pièces
  await fermer();
  const film = readdirSync(dossierVideo).find((f) => f.endsWith(".webm"));
  if (film) {
    execSync(`ffmpeg -y -loglevel error -ss 1.5 -i "${join(dossierVideo, film)}" -t 15 -an -c:v libx264 -pix_fmt yuv420p -crf 26 -preset slow -movflags +faststart "${join(dossierVideo, "zou-video-15s-1920x1080.mp4")}"`);
  }
}

// ---- Les couvertures : la planche 9 remplit le cadre, centrée sur Zou ; le titre, seul texte, en bas ----
const fredoka = readFileSync(join(depot, "jeux/tatou/web/public/polices/fredoka-600.woff2")).toString("base64");
const planche9 = readFileSync(join(sortie, "recues/9-couverture.png")).toString("base64");
function couverture(L: number, H: number, titre: string[], taille: number): string {
  const [LI, HI] = [1536, 1024];
  const k = Math.max(L / LI, H / HI);
  const [w, h] = [LI * k, HI * k];
  const x = Math.min(0, Math.max(L - w, L / 2 - 0.5 * w));
  const y = Math.min(0, Math.max(H - h, -(h - H) * 0.3));
  const hauteurLigne = taille * 1.02;
  const bas = H - taille * 0.55 - (titre.length - 1) * hauteurLigne;
  let corps = `<image href="data:image/png;base64,${planche9}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  titre.forEach((ligne, i) => {
    const yl = bas + i * hauteurLigne;
    corps += `<text x="${L / 2}" y="${yl + taille * 0.07}" class="t" fill="#3a2410" stroke="#3a2410" stroke-width="${taille * 0.16}">${ligne}</text>`;
    corps += `<text x="${L / 2}" y="${yl}" class="t" fill="#fff6dc" stroke="#5a3410" stroke-width="${taille * 0.11}" paint-order="stroke">${ligne}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${H}" viewBox="0 0 ${L} ${H}">` +
    `<style>@font-face{font-family:F;src:url(data:font/woff2;base64,${fredoka})}.t{font-family:F;font-size:${taille}px;text-anchor:middle;stroke-linejoin:round}</style>${corps}</svg>`;
}
const titre = en.titre.replace("'", "’");
const deuxLignes = ["Zou’s Wild", "Garden"];
const couvertures: Array<[string, number, number, string[], number]> = [
  ["crazygames-paysage-1920x1080.png", 1920, 1080, [titre], 150],
  ["crazygames-portrait-800x1200.png", 800, 1200, deuxLignes, 120],
  ["playgama-portrait-1080x1920.png", 1080, 1920, deuxLignes, 150],
  ["crazygames-carre-800x800.png", 800, 800, deuxLignes, 100],
  ["itchio-couverture-630x500.png", 630, 500, deuxLignes, 72],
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
console.log(`Captures et couvertures dans ${sortie} ; vidéo : ${join(dossierVideo, "zou-video-15s-1920x1080.mp4")}`);
