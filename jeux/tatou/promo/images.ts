// Les images de Tatou pour les portails, refaites depuis la vraie partie (version itch : ni pub ni panneau de test).
//   node jeux/tatou/promo/images.ts
// Construit la version itch, la sert, la joue au doigt et rend dans jeux/tatou/promo/images/ :
// 4 captures 1688 x 780 (téléphone 844 x 390, × 2), une vidéo de 20 s en 1920 x 1080 (ffmpeg),
// et les 5 couvertures (les dessins SVG du jeu, textures.ts, et le titre en Fredoka ; seul texte : le titre).
// Playwright et ffmpeg sont déjà installés dans les sessions Claude Code (sinon : PLAYWRIGHT=<chemin de index.mjs>).
import { execSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import { catalogue } from "../web/textures.ts";
import apparence from "../web/apparence.json" with { type: "json" };
import en from "../textes.en.json" with { type: "json" };
import reglages from "../../../commun/web/reglages.json" with { type: "json" };

const depot = fileURLToPath(new URL("../../../", import.meta.url));
const sortie = join(depot, "jeux/tatou/promo/images");
const { chromium } = await import(process.env.PLAYWRIGHT ?? join(execSync("npm root -g").toString().trim(), "playwright", "index.mjs"));

// ---------- La version itch, servie comme sur un portail ----------

process.env.JEU = "tatou";
await build({ configFile: join(depot, "vite.config.ts"), mode: "itch", logLevel: "warn" });
const site = join(depot, "dist/tatou/itch");
const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".woff2": "font/woff2", ".css": "text/css", ".txt": "text/plain" };
const serveur = createServer((req, res) => {
  let chemin = join(site, decodeURIComponent((req.url ?? "/").split("?")[0]!));
  if (existsSync(chemin) && statSync(chemin).isDirectory()) chemin = join(chemin, "index.html");
  if (!chemin.startsWith(site) || !existsSync(chemin)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(chemin)] ?? "application/octet-stream" });
  res.end(readFileSync(chemin));
});
await new Promise<void>((pret) => serveur.listen(0, "127.0.0.1", () => pret()));
const adresse = `http://127.0.0.1:${(serveur.address() as { port: number }).port}/`;
const navigateur = await chromium.launch();

// Les cases déjà creusées au-dessus de Tatou (colonne 5, et un peu sur le côté), comme dans une vraie partie.
function puits(y: number): Record<string, number> {
  const trous: Record<string, number> = {};
  for (let r = y - 6; r <= y; r++) trous[`5:${r}`] = 999;
  trous[`4:${y - 2}`] = 999;
  trous[`6:${y - 4}`] = 999;
  return trous;
}

// Une partie posée dans le stockage avant le lancement (forme de sauvegarderPartie, enveloppe version 2).
function partie(couches: string[], y: number, pieces: number, griffes: number, sac: Record<string, number>): string {
  const donnees = {
    version: 2, pieces, sac, niveaux: { griffes, sac: 4, lampe: 2, dynamite: 2, robot: 6 }, couches, x: 5, y, record: y,
    charges: 2, trous: puits(y), graine: 7, dernierJourCoffre: Math.floor(Date.now() / 86400000), serie: 3,
    recharge: 0, venteDouble: false, attentePubVente: 0, instant: Date.now() / 1000,
  };
  return JSON.stringify({ version: 2, donnees });
}

type Page = any;
async function ouvrir(largeur: number, hauteur: number, sauvegarde: string, video?: string): Promise<{ page: Page; fermer: () => Promise<void> }> {
  const contexte = await navigateur.newContext({
    viewport: { width: largeur, height: hauteur }, deviceScaleFactor: video ? 1 : 2, hasTouch: true, isMobile: !video, locale: "en-US",
    recordVideo: video ? { dir: video, size: { width: largeur, height: hauteur } } : undefined,
  });
  const page = await contexte.newPage();
  await page.addInitScript((s: string) => {
    if (sessionStorage.getItem("posee")) return;
    localStorage.setItem("usine.tatou", s);
    localStorage.setItem("usine.tatou.tutoriel", "9");
    sessionStorage.setItem("posee", "1");
  }, sauvegarde);
  await page.goto(adresse);
  await page.waitForTimeout(1800);
  return { page, fermer: () => contexte.close() };
}

// Un toucher à une place du jeu prévu en 1280 x 720. Depuis le plein écran (#118), le jeu est plus large
// (720 de haut, largeur selon l'écran : largeurPourEcran) : les boutons de droite (x ≥ 900) restent collés
// au bord droit, le reste suit le milieu.
async function toucher(page: Page, gx: number, gy: number, attente: number): Promise<void> {
  const { width, height } = page.viewportSize();
  const largeur = Math.max(reglages.largeur, Math.round(reglages.hauteur * Math.min(reglages.rapportMax, width / height))); // comme largeurPourEcran (lancer.ts)
  const x = gx >= 900 ? largeur - (1280 - gx) : gx + (largeur - 1280) / 2;
  const k = Math.min(width / largeur, height / 720);
  await page.touchscreen.tap((width - largeur * k) / 2 + x * k, (height - 720 * k) / 2 + gy * k);
  await page.waitForTimeout(attente);
}
const DESSOUS: [number, number] = [640, 380]; // sous Tatou (colonne 5)
const B = { vendre: [1180, 150], boutique: [1180, 374], redescendre: [1180, 486], dynamite: [1180, 262], dalle: [1180, 374], fermer: [640, 646], griffes: [925, 148] } as const;
const appuyer = (page: Page, nom: keyof typeof B, attente: number): Promise<void> => toucher(page, B[nom][0], B[nom][1], attente);
// Les boutons de l'écran (web/ecran.ts) : au fond, la colonne de droite ; à la surface, la rangée du bas.
const REMONTER: [number, number] = [1150, 548];
const SURFACE = { vendre: [816, 662] as [number, number], redescendre: [1180, 662] as [number, number] };

// ---------- Les 4 captures ----------
// Depuis le plein écran (#118), Tatou repart toujours de la surface : on le fait creuser au clavier (flèche du bas
// tenue), puis on photographie. Les boutons de droite sont trouvés par toucher() (collés au bord droit).

async function creuser(page: Page, ms: number): Promise<void> {
  await page.keyboard.down("ArrowDown");
  await page.waitForTimeout(ms);
  await page.keyboard.up("ArrowDown");
  await page.waitForTimeout(250);
}

{
  const { page, fermer } = await ouvrir(844, 390, partie(["prairie", "argile"], 38, 640, 5, { ambre: 3, cuivre: 2 }));
  await creuser(page, 2600);
  await page.screenshot({ path: join(sortie, "capture-1-creuser.png") });
  await fermer();
}
{
  const { page, fermer } = await ouvrir(844, 390, partie(["prairie", "argile", "roche"], 115, 5200, 12, { quartz: 4 }));
  await creuser(page, 9000);
  await page.screenshot({ path: join(sortie, "capture-2-dalle.png") });
  await fermer();
}
{
  const { page, fermer } = await ouvrir(844, 390, partie(["prairie", "argile", "roche"], 90, 2300, 12, { quartz: 9, argent: 6, fossile: 1 }));
  await creuser(page, 3500);
  await toucher(page, 1149, 655, 350); // Dynamite : le carré de 3 x 3 saute
  await page.screenshot({ path: join(sortie, "capture-3-vente.png") });
  await fermer();
}
{
  const { page, fermer } = await ouvrir(844, 390, partie(["prairie", "argile", "roche"], 90, 2300, 12, { quartz: 9, argent: 6, fossile: 1 }));
  await creuser(page, 1500);
  await toucher(page, 903, 114, 900); // l'album des minerais
  await page.screenshot({ path: join(sortie, "capture-4-boutique.png") });
  await fermer();
}

// ---------- La vidéo : 20 s d'une vraie partie ----------

{
  const dossier = mkdtempSync(join(tmpdir(), "tatou-video-"));
  const { page, fermer } = await ouvrir(1920, 1080, partie(["prairie", "argile"], 60, 1500, 5, { ambre: 8, cuivre: 6, fossile: 1 }), dossier);
  // Depuis le plein écran (#118), Tatou repart de la surface et l'écran titre attend un toucher : les touchers
  // « sous Tatou » ne le faisaient plus creuser (il restait à la surface toute la vidéo). Il creuse donc au clavier,
  // comme pour les captures, et les boutons sont touchés à leur place (collés au bord droit).
  await toucher(page, 640, 640, 700); // « Toucher pour jouer »
  await creuser(page, 4200);
  await toucher(page, 1149, 655, 1100); // Dynamite
  await creuser(page, 3200);
  await toucher(page, ...REMONTER, 3600);
  await toucher(page, ...SURFACE.vendre, 1300);
  await toucher(page, ...SURFACE.redescendre, 600);
  await creuser(page, 4500);
  await fermer();
  const film = readdirSync(dossier).find((f) => f.endsWith(".webm"));
  if (film) {
    execSync(`ffmpeg -y -loglevel error -ss 2 -i "${join(dossier, film)}" -t 20 -an -c:v libx264 -pix_fmt yuv420p -crf 26 -preset slow -movflags +faststart "${join(sortie, "crazygames-video-20s-1920x1080.mp4")}"`);
  }
  rmSync(dossier, { recursive: true, force: true });
}

// ---------- Les couvertures : les dessins du jeu, en grand ----------

const dessins = new Map(catalogue().map(([cle, svg, l, h]) => [cle, { svg, l, h }]));
const image = (cle: string, x: number, y: number, l: number, h: number, extra = ""): string =>
  `<image href="data:image/svg+xml;base64,${btoa(dessins.get(cle)!.svg)}" x="${x}" y="${y}" width="${l}" height="${h}" ${extra}/>`;
const fredoka = readFileSync(join(depot, "jeux/tatou/web/public/polices/fredoka-600.woff2")).toString("base64");
const MINERAIS = [["galet", "cuivre"], ["cuivre", "ambre"], ["quartz", "argent"], ["amethyste", "jade"], ["obsidienne", "rubis"]];

// La couverture refaite (planche 8, Tatou qui brandit la pépite) : l'image remplit le cadre, centrée sur Tatou,
// et le titre, seul texte, est posé dans la bande de lave en bas.
const planche8 = join(sortie, "recues/8-couverture.png");
function couvertureImage(L: number, H: number, titre: string[], taille: number): string {
  const [LI, HI] = [1536, 1024];
  const k = Math.max(L / LI, H / HI);
  const [w, h] = [LI * k, HI * k];
  const x = Math.min(0, Math.max(L - w, L / 2 - 0.5 * w)); // Tatou est au milieu de la planche
  const y = Math.min(0, Math.max(H - h, -(h - H) * 0.3)); // on garde le haut (pépite, casque)
  const hauteurLigne = taille * 1.02;
  const bas = H - taille * 0.55 - (titre.length - 1) * hauteurLigne;
  let corps = `<image href="data:image/png;base64,${readFileSync(planche8).toString("base64")}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  titre.forEach((ligne, i) => {
    const yl = bas + i * hauteurLigne;
    corps += `<text x="${L / 2}" y="${yl + taille * 0.07}" class="t" fill="#3a2410" stroke="#3a2410" stroke-width="${taille * 0.16}">${ligne}</text>`;
    corps += `<text x="${L / 2}" y="${yl}" class="t" fill="#fff4e0" stroke="${apparence.contour}" stroke-width="${taille * 0.11}" paint-order="stroke">${ligne}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${H}" viewBox="0 0 ${L} ${H}">` +
    `<style>@font-face{font-family:F;src:url(data:font/woff2;base64,${fredoka})}.t{font-family:F;font-size:${taille}px;text-anchor:middle;stroke-linejoin:round}</style>${corps}</svg>`;
}

// L : largeur, H : hauteur, t : taille d'une case, ciel : hauteur du ciel, titre : lignes du titre.
function couverture(L: number, H: number, t: number, ciel: number, titre: string[], taille: number): string {
  const c = apparence.ciel;
  const colonnes = Math.ceil(L / t) + 1;
  const debut = (L - colonnes * t) / 2;
  const milieu = Math.floor(colonnes / 2);
  const rangees = Math.ceil((H - ciel) / t);
  const tunnel = Math.max(1, rangees - 2);
  let corps = `<defs><linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.haut}"/><stop offset="1" stop-color="${c.bas}"/></linearGradient>` +
    `<radialGradient id="eclat"><stop offset="0" stop-color="#fff6b0" stop-opacity="0.9"/><stop offset="1" stop-color="#fff6b0" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="${L}" height="${H}" fill="${apparence.fond}"/><rect width="${L}" height="${ciel}" fill="url(#ciel)"/>` +
    `<circle cx="${L * 0.84}" cy="${ciel * 0.3}" r="${t * 0.55}" fill="${c.soleil}"/>` +
    `<ellipse cx="${L * 0.2}" cy="${ciel}" rx="${L * 0.4}" ry="${t * 1.1}" fill="${c.collineLoin}"/><ellipse cx="${L * 0.85}" cy="${ciel}" rx="${L * 0.35}" ry="${t * 0.9}" fill="${c.colline}"/>`;
  for (let r = 0; r < rangees; r++) {
    const couche = Math.min(apparence.couches.length - 1, r === 0 ? 0 : r);
    for (let col = 0; col < colonnes; col++) {
      const x = debut + col * t;
      const y = ciel + r * t;
      if (col === milieu && r < tunnel) { corps += image(`tunnel-${couche}`, x, y, t, t); continue; }
      corps += image(`case-${couche}-${(col * 3 + r) % 4}${r === 0 ? "-herbe" : ""}`, x, y, t, t);
      if ((col * 5 + r * 3) % 4 === 0 && r > 0) {
        corps += image(`niche-${couche}`, x, y, t, t) + image(`minerai-${MINERAIS[couche]![(col + r) % 2]}`, x + t * 0.15, y + t * 0.15, t * 0.7, t * 0.7);
      }
    }
  }
  // Tatou creuse au fond du tunnel ; la pépite géante brille à côté.
  const tx = debut + milieu * t + t / 2;
  const ty = ciel + (tunnel - 1) * t + t / 2;
  const s = (t * 1.9) / 120;
  corps += `<circle cx="${tx + t * 1.05}" cy="${ty + t * 0.95}" r="${t * 0.9}" fill="url(#eclat)"/>`;
  corps += image("minerai-pepite", tx + t * 0.6, ty + t * 0.5, t * 0.9, t * 0.9);
  corps += image("tatou-creuse", tx - 60 * s, ty - 62 * s, 120 * s, 100 * s);
  // Le titre, seul texte de la couverture.
  const hauteurLigne = taille * 1.02;
  const y0 = ciel * 0.5 - ((titre.length - 1) * hauteurLigne) / 2 + taille * 0.34;
  titre.forEach((ligne, i) => {
    const y = y0 + i * hauteurLigne;
    corps += `<text x="${L / 2}" y="${y + taille * 0.07}" class="t" fill="#3a2410" stroke="#3a2410" stroke-width="${taille * 0.16}">${ligne}</text>`;
    corps += `<text x="${L / 2}" y="${y}" class="t" fill="#fff4e0" stroke="${apparence.contour}" stroke-width="${taille * 0.11}" paint-order="stroke">${ligne}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${H}" viewBox="0 0 ${L} ${H}">` +
    `<style>@font-face{font-family:F;src:url(data:font/woff2;base64,${fredoka})}.t{font-family:F;font-size:${taille}px;text-anchor:middle;stroke-linejoin:round}</style>${corps}</svg>`;
}

const titre = en.titre;
const [debutTitre, ...finTitre] = titre.split(" ");
const deuxLignes = [debutTitre!, finTitre.join(" ")];
const couvertures: Array<[string, number, number, number, number, string[], number]> = [
  ["crazygames-paysage-1920x1080.png", 1920, 1080, 150, 420, [titre], 150],
  ["crazygames-portrait-800x1200.png", 800, 1200, 120, 470, deuxLignes, 120],
  ["playgama-portrait-1080x1920.png", 1080, 1920, 160, 760, deuxLignes, 150],
  ["crazygames-carre-800x800.png", 800, 800, 110, 330, deuxLignes, 100],
  ["itchio-couverture-630x500.png", 630, 500, 80, 210, deuxLignes, 72],
];
const page = await navigateur.newPage();
for (const [nom, L, H, t, ciel, lignes, taille] of couvertures) {
  await page.setViewportSize({ width: L, height: H });
  await page.setContent(`<html><body style="margin:0">${existsSync(planche8) ? couvertureImage(L, H, lignes, taille) : couverture(L, H, t, ciel, lignes, taille)}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(sortie, nom) });
}

await navigateur.close();
serveur.close();
console.log(`Images refaites dans ${sortie}`);
