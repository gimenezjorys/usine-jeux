// Le contrôle CrazyGames de Tatou, en une commande (environ 40 s, hors de npm run verifier) :
//   node jeux/tatou/web/tests/crazygames.ts [jeu] [dossier des captures]
// Construit le zip CrazyGames, vérifie ses fichiers (taille, nombre, chemins relatifs, aucun lien vers l'extérieur),
// puis le joue depuis dist/ avec un faux SDK CrazyGames qui note chaque appel : 844 x 390 au doigt (mobile, France)
// et les 4 tailles du portail (ordinateur, États-Unis), sans erreur dans la console, une capture par taille (non commitée).
// La liste des règles : jeux/tatou/promo/crazygames-controle.md. Repris pour Zou : jeux/zou/web/tests/crazygames.ts.
import { execSync, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, statSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import reglages from "../../../../commun/portails/reglages.json" with { type: "json" };

const depot = fileURLToPath(new URL("../../../../", import.meta.url));
const jeu = process.argv[2] ?? "tatou";
const captures = process.argv[3] ?? join(depot, "dist", `captures-crazygames-${jeu}`);
mkdirSync(captures, { recursive: true });
const lignes: string[] = [];
let fautes = 0;
const ok = (nom: string, vrai: boolean, detail = ""): void => {
  if (!vrai) fautes++;
  lignes.push(`${vrai ? "OK  " : "FAUX"} ${nom}${detail ? ` : ${detail}` : ""}`);
};

// ---- 1. Le zip ----
const construit = spawnSync(process.execPath, [join(depot, "commun/web/zip.ts"), jeu], { cwd: depot, stdio: "inherit" });
ok("zip CrazyGames construit", construit.status === 0);
const dossier = join(depot, "dist", jeu, "crazygames");
const fichiers: string[] = [];
const parcourir = (d: string): void => {
  for (const nom of readdirSync(d)) {
    const chemin = join(d, nom);
    if (statSync(chemin).isDirectory()) parcourir(chemin);
    else fichiers.push(chemin);
  }
};
parcourir(dossier);
const octets = fichiers.reduce((t, f) => t + statSync(f).size, 0);
ok("taille du jeu (20 Mo au plus avant gameplayStart)", octets <= reglages.zip.maxOctets, `${(octets / 1048576).toFixed(2)} Mo`);
ok("nombre de fichiers (1 500 au plus)", fichiers.length <= reglages.zip.maxFichiers, `${fichiers.length}`);
const textes = fichiers.filter((f) => [".html", ".js", ".css", ".json"].includes(extname(f)));
const absolus = textes.filter((f) => /(?:src|href)="\/|url\(\/|(?:src|href)="file:/.test(readFileSync(f, "utf8")));
ok("chemins relatifs seulement", absolus.length === 0, absolus.map((f) => relative(dossier, f)).join(", "));
// Adresses permises : le SDK, les espaces de noms SVG/HTML, le nom de Phaser dans son code (jamais affiché).
const permises = ["sdk.crazygames.com", "www.w3.org", "phaser.io"];
const externes = new Set<string>();
for (const f of textes) {
  for (const [, hote] of readFileSync(f, "utf8").matchAll(/https?:\/\/([a-z0-9.-]+)/gi)) if (!permises.includes(hote)) externes.add(hote);
}
ok("aucun lien vers l'extérieur", externes.size === 0, [...externes].join(", "));
const code = textes.map((f) => readFileSync(f, "utf8")).join("\n");
ok("aucune ouverture de page (window.open, <a href>)", !/window\.open\(|<a\s+href/i.test(code));
ok("pas de debug ni de __usine dans le zip", !code.includes("__usine"));

// ---- 2. Le jeu, servi depuis dist/ ----
const types: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".ogg": "audio/ogg", ".mp3": "audio/mpeg", ".woff2": "font/woff2", ".txt": "text/plain" };
const serveur = createServer((req, rep) => {
  const chemin = join(dossier, decodeURIComponent((req.url ?? "/").split("?")[0]).replace(/\/$/, "/index.html"));
  try {
    rep.writeHead(200, { "content-type": types[extname(chemin)] ?? "application/octet-stream" }).end(readFileSync(chemin));
  } catch {
    rep.writeHead(404).end();
  }
});
await new Promise<void>((fini) => serveur.listen(0, "127.0.0.1", fini));
const adresse = `http://127.0.0.1:${(serveur.address() as AddressInfo).port}/`;

// Un faux SDK v3 : il note les appels dans window.__cg et garde les données à part (module Data).
const fauxSdk = (pays: string, appareil: string): string => `
window.__cg = { appels: [], donnees: {}, pleinEcran: 0 };
const noter = (n) => () => window.__cg.appels.push(n);
window.CrazyGames = { SDK: {
  environment: "local",
  init: async () => {},
  game: { loadingStart: noter("loadingStart"), loadingStop: noter("loadingStop"), gameplayStart: noter("gameplayStart"),
    gameplayStop: noter("gameplayStop"), happytime: noter("happytime"), settings: { muteAudio: false }, addSettingsChangeListener() {} },
  ad: { requestAd: (t, r) => { window.__cg.appels.push("pub " + t); r.adStarted(); setTimeout(r.adFinished, 50); }, hasAdblock: async () => false },
  data: { getItem: (c) => window.__cg.donnees[c] ?? null, setItem: (c, v) => { window.__cg.donnees[c] = String(v); } },
  user: { systemInfo: { countryCode: "${pays}", device: { type: "${appareil}" }, os: { name: "x" }, browser: { name: "Chrome" } } },
} };
Element.prototype.requestFullscreen = function () { window.__cg.pleinEcran++; return Promise.resolve(); };`;

const cheminPlaywright = process.env.PLAYWRIGHT ?? join(execSync("npm root -g").toString().trim(), "playwright", "index.mjs");
const { chromium } = await import(cheminPlaywright);
const navigateur = await chromium.launch();

// Ouvre le jeu, ferme l'écran titre d'un toucher (ou d'un clic), et rend la page et ses erreurs.
async function jouer(taille: { width: number; height: number }, tactile: boolean, pays: string) {
  const contexte = await navigateur.newContext({ viewport: taille, hasTouch: tactile, isMobile: tactile, deviceScaleFactor: 1 });
  const page = await contexte.newPage();
  const erreurs: string[] = [];
  page.on("console", (m: any) => { if (m.type() === "error") erreurs.push(m.text()); });
  page.on("pageerror", (e: Error) => erreurs.push(e.message));
  await page.route("https://sdk.crazygames.com/**", (r: any) =>
    r.fulfill({ contentType: "text/javascript", body: fauxSdk(pays, tactile ? "mobile" : "desktop") }));
  await page.goto(adresse);
  await page.waitForFunction(() => (window as any).__cg?.appels.includes("loadingStop"), null, { timeout: 20000 });
  await page.waitForTimeout(500);
  const { width: l, height: h } = taille;
  if (tactile) await page.touchscreen.tap(l / 2, h / 2);
  else await page.mouse.click(l / 2, h / 2);
  await page.waitForTimeout(800);
  return { page, erreurs, contexte };
}

const appels = (page: any): Promise<string[]> => page.evaluate(() => (window as any).__cg.appels);

// Au doigt, en 844 x 390, joueur en France sur téléphone.
{
  const { page, erreurs, contexte } = await jouer({ width: 844, height: 390 }, true, "FR");
  const a = await appels(page);
  ok("loadingStart puis loadingStop", a.indexOf("loadingStart") >= 0 && a.indexOf("loadingStart") < a.indexOf("loadingStop"));
  ok("gameplayStart après le premier toucher", a.includes("gameplayStart"), a.join(" "));
  ok("langue tirée de systemInfo (FR → fr)", (await page.evaluate(() => document.documentElement.lang)) === "fr");
  ok("user-select: none sur la page", (await page.evaluate(() => getComputedStyle(document.body).userSelect)) === "none");
  // Le coin en haut à droite, là où serait notre bouton plein écran : le bouton son y est, rien ne passe en plein écran.
  const echelle = Math.min(844 / 1280, 390 / 720);
  const x = (844 - 1280 * echelle) / 2 + (1280 - 44) * echelle;
  await page.touchscreen.tap(x, 44 * echelle);
  await page.waitForTimeout(300);
  ok("aucun bouton plein écran à nous", (await page.evaluate(() => (window as any).__cg.pleinEcran)) === 0);
  await page.screenshot({ path: join(captures, "844x390-doigt.png") });
  // Ce que le jeu garde (son, partie) doit aller au module Data, jamais dans le navigateur : on attend une sauvegarde.
  await page.waitForFunction(() => Object.keys((window as any).__cg.donnees).some((c) => c.startsWith("usine.")), null, { timeout: 15000 })
    .catch(() => page.evaluate(() => window.dispatchEvent(new Event("pagehide"))));
  const donnees = await page.evaluate(() => Object.keys((window as any).__cg.donnees));
  const locales = await page.evaluate(() => Object.keys(localStorage));
  ok("ce que le jeu garde va au module Data du SDK", donnees.some((c: string) => c.startsWith("usine.")) && !locales.some((c: string) => c.startsWith("usine.")), `Data : ${donnees.join(", ")}`);
  ok("844 x 390 : aucune erreur dans la console", erreurs.length === 0, erreurs.join(" | "));
  await contexte.close();
}

// Les 4 tailles du contrôle CrazyGames, à la souris, joueur aux États-Unis sur ordinateur.
for (const [l, h] of [[800, 450], [907, 510], [1216, 684], [1920, 1080]]) {
  const { page, erreurs, contexte } = await jouer({ width: l, height: h }, false, "US");
  if (l === 800) ok("langue de repli : anglais (US → en)", (await page.evaluate(() => document.documentElement.lang)) === "en");
  await page.screenshot({ path: join(captures, `${l}x${h}.png`) });
  ok(`${l} x ${h} : partie lancée sans erreur`, (await appels(page)).includes("gameplayStart") && erreurs.length === 0, erreurs.join(" | "));
  await contexte.close();
}

await navigateur.close();
serveur.close();
console.log(lignes.join("\n"));
console.log(fautes === 0 ? `Contrôle CrazyGames de ${jeu} : tout est bon (captures : ${captures}).` : `Contrôle CrazyGames de ${jeu} : ${fautes} faute(s).`);
process.exit(fautes === 0 ? 0 : 1);
