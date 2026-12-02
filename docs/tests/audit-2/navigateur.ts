// Preuve A2 : Tatou joué dans un vrai navigateur, au doigt, en 844 x 390 (écran tactile simulé), et ses pubs.
// Lancer depuis la racine, après les constructions :
//   JEU=tatou npx vite build && npm run zip -- tatou
//   PLAYWRIGHT=<chemin du module playwright> node docs/tests/audit-2/navigateur.ts <scénario> [dossier des captures]
// Scénarios : partie (10 minutes de jeu, portail local), pubs (CrazyGames avec un faux SDK : absent, refus, accord,
// bloqué, désactivé, son coupé), pause (la pub de pause à la dalle), itch (aucune pub), mesures (chargement, poids,
// images par seconde, portrait).
// Playwright n'est pas une dépendance du dépôt : dans les sessions Claude Code, il est déjà installé
// (PLAYWRIGHT=/opt/npm-tools/node_modules/playwright/index.mjs). Une capture par écran vérifié, à deviceScaleFactor 1.
import { createServer } from "node:http";
import type { Server } from "node:http";
import { readFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as P from "../../../jeux/tatou/web/provisoire.ts";

const { chromium } = await import(process.env.PLAYWRIGHT ?? "playwright");
const depot = fileURLToPath(new URL("../../../", import.meta.url));
const eq = JSON.parse(readFileSync(join(depot, "jeux/tatou/equilibrage.json"), "utf8"));
const scenario = process.argv[2] ?? "mesures";
const captures = process.argv[3] ?? join(depot, "docs/tests/audit-2/captures");
mkdirSync(captures, { recursive: true });
const journal: string[] = [];
const dire = (ligne: string): void => { journal.push(ligne); console.log(ligne); };

// ---------- Un petit serveur pour dist/tatou/<portail> ----------

const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".png": "image/png" };
function servir(dossier: string): Promise<{ serveur: Server; adresse: string }> {
  const serveur = createServer((req, res) => {
    const chemin = join(dossier, decodeURIComponent((req.url ?? "/").split("?")[0]!).replace(/\/$/, "/index.html"));
    if (!chemin.startsWith(dossier) || !existsSync(chemin) || statSync(chemin).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "content-type": TYPES[extname(chemin)] ?? "application/octet-stream" });
    res.end(readFileSync(chemin));
  });
  return new Promise((fini) => serveur.listen(0, "127.0.0.1", () => {
    const a = serveur.address();
    fini({ serveur, adresse: `http://127.0.0.1:${typeof a === "object" && a ? a.port : 0}/` });
  }));
}

// ---------- Ce que la page enregistre pour nous (sauvegardes, son, pubs) ----------

// Les sauvegardes (localStorage), le bouton « muet » général de Phaser (le premier gain créé : masterMuteNode),
// et un faux SDK CrazyGames réglable. Rien dans le jeu n'est modifié.
function espion(sdk?: { mode: "ok" | "erreur" | "bloque"; environnement: string; muet: boolean; dureePub: number; donnees: Record<string, string> }): string {
  return `(() => {
    const audit = { sauvegardes: [], son: [], pubs: [], evenements: [] };
    window.__audit = audit;
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { if (k === "usine.tatou") audit.sauvegardes.push({ t: performance.now(), v }); return setItem.call(this, k, v); };
    const createGain = AudioContext.prototype.createGain;
    let premier = true;
    AudioContext.prototype.createGain = function () {
      const g = createGain.call(this);
      if (premier) {
        premier = false;
        const regler = g.gain.setValueAtTime.bind(g.gain);
        g.gain.setValueAtTime = (v, t) => { audit.son.push({ t: performance.now(), v }); return regler(v, t); };
      }
      return g;
    };
    ${sdk ? `
    const reglage = ${JSON.stringify(sdk)};
    const store = reglage.donnees;
    const evenement = (nom) => () => audit.evenements.push({ t: performance.now(), nom });
    window.CrazyGames = { SDK: {
      init: async () => {}, environment: reglage.environnement,
      game: { loadingStart: evenement("loadingStart"), loadingStop: evenement("loadingStop"), gameplayStart: evenement("gameplayStart"),
              gameplayStop: evenement("gameplayStop"), happytime: evenement("happytime"),
              settings: { muteAudio: reglage.muet }, addSettingsChangeListener: () => {} },
      ad: { requestAd: (type, rappels) => {
        audit.pubs.push({ t: performance.now(), type });
        if (reglage.mode === "erreur") return setTimeout(() => rappels.adError("no-fill"), 200);
        setTimeout(() => rappels.adStarted(), 100);
        if (reglage.mode === "ok") setTimeout(() => rappels.adFinished(), 100 + reglage.dureePub * 1000);
      } },
      data: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; if (k === "usine.tatou") audit.sauvegardes.push({ t: performance.now(), v }); } },
    } };` : ""}
  })();`;
}

interface Page {
  goto(url: string): Promise<unknown>; reload(): Promise<unknown>; evaluate<T>(f: string | (() => T)): Promise<T>; waitForTimeout(ms: number): Promise<void>;
  touchscreen: { tap(x: number, y: number): Promise<void> }; screenshot(o: object): Promise<Buffer>; on(e: string, f: (x: any) => void): void;
  addInitScript(s: string): Promise<void>; route(u: string, f: (r: any) => void): Promise<void>; title(): Promise<string>; locator(s: string): any;
  waitForFunction(f: string, a?: unknown, o?: object): Promise<unknown>; setViewportSize(v: object): Promise<void>; close(): Promise<void>;
}

async function ouvrir(navigateur: any, options: { locale?: string; largeur?: number; hauteur?: number; init?: string } = {}): Promise<{ page: Page; erreurs: string[]; consoles: { t: number; texte: string }[]; octets: () => number; contexte: any }> {
  const contexte = await navigateur.newContext({
    viewport: { width: options.largeur ?? 844, height: options.hauteur ?? 390 }, deviceScaleFactor: 1,
    isMobile: true, hasTouch: true, locale: options.locale ?? "fr-FR",
  });
  const page: Page = await contexte.newPage();
  const erreurs: string[] = [];
  const consoles: { t: number; texte: string }[] = [];
  let octets = 0;
  const t0 = Date.now();
  page.on("console", (m: any) => {
    consoles.push({ t: Date.now() - t0, texte: `${m.type()} ${m.text()}` });
    // Les « GPU stall due to ReadPixels » viennent des captures de l'audit (rendu logiciel), pas du jeu.
    if ((m.type() === "error" || m.type() === "warning") && !m.text().includes("due to ReadPixels")) erreurs.push(`console.${m.type()} : ${m.text()}`);
  });
  page.on("pageerror", (e: Error) => erreurs.push(`exception : ${e.message}`));
  page.on("requestfailed", (r: any) => erreurs.push(`requête échouée : ${r.url()} (${r.failure()?.errorText})`));
  page.on("requestfinished", async (r: any) => { try { const s = await r.sizes(); octets += s.responseBodySize + s.responseHeadersSize; } catch { /* rien */ } });
  if (options.init) await page.addInitScript(options.init);
  return { page, erreurs, consoles, octets: () => octets, contexte };
}

// Coordonnées du jeu (1280 x 720) vers l'écran.
async function toucher(page: Page, gx: number, gy: number): Promise<void> {
  const r = await page.evaluate(() => { const c = document.querySelector("canvas")!.getBoundingClientRect(); return { x: c.x, y: c.y, l: c.width, h: c.height }; });
  await page.touchscreen.tap(r.x + (gx * r.l) / 1280, r.y + (gy * r.h) / 720);
}
const MARGE = (1280 - 11 * 64) / 2;
const colonne = (x: number): number => MARGE + x * 64 + 32;
const BOUTON = { droite: 1280 - MARGE / 2, haut: 190, milieu: 300, bas: 410, dessous: 520, coffre: 630 };
const LIGNES_BOUTIQUE = ["griffes", "sac", "lampe", "dynamite", "robot"];

async function sauvegarde(page: Page): Promise<any> {
  return page.evaluate(() => { const audit = (window as any).__audit; const s = audit.sauvegardes[audit.sauvegardes.length - 1]; return s ? { t: s.t, ...JSON.parse(s.v) } : undefined; });
}
async function tutoriel(page: Page): Promise<number> {
  return page.evaluate(() => Number(localStorage.getItem("usine.tatou.tutoriel") ?? 0));
}
// La boutique est-elle à l'écran ? Son panneau (#14181f, de 240 à 1040 en x et de 40 à 680 en y) couvre ce coin
// sans texte ; sans elle, on y voit la terre derrière le panneau de gauche (vert ou brun, bien plus clair).
async function boutiqueOuverte(page: Page): Promise<boolean> {
  const r = await page.evaluate(() => { const c = document.querySelector("canvas")!.getBoundingClientRect(); return { x: c.x, y: c.y, l: c.width, h: c.height }; });
  const png = await page.screenshot({ clip: { x: r.x + (250 * r.l) / 1280, y: r.y + (590 * r.h) / 720, width: 6, height: 6 } });
  const pixels = await couleurMoyenne(png);
  return pixels[0] < 40 && pixels[1] < 40 && pixels[2] < 50;
}
async function couleurMoyenne(png: Buffer): Promise<number[]> {
  const { createRequire } = await import("node:module");
  const exiger = createRequire(process.env.SHARP ?? "/opt/npm-tools/node_modules/");
  const sharp = exiger("sharp");
  const s = await sharp(png).stats();
  return s.channels.slice(0, 3).map((c: { mean: number }) => Math.round(c.mean));
}

// ---------- Scénario « partie » : 10 minutes de jeu, portail local ----------

// Le joueur suit la stratégie de Paulin : il creuse en serpentin, remonte sac plein, n'achète que ce qui est bon marché
// (il garde de quoi payer la dalle suivante), brise la dalle dès qu'il peut, prend la pub « Vente × 2 » quand elle est là.
// L'état est relu dans la sauvegarde (localStorage), écrite par le jeu à chaque vente, achat et remontée.
async function etat(page: Page): Promise<any> {
  return (await page.evaluate(() => JSON.parse(localStorage.getItem("usine.tatou") ?? "null")))?.donnees;
}
const finDeCouche = (couches: number): number => eq.creusage.couches.slice(0, couches).reduce((s: number, c: any) => s + c.rangees, 0);

async function partie(navigateur: any): Promise<void> {
  const { serveur, adresse } = await servir(join(depot, "dist/tatou/local"));
  const { page, erreurs, consoles, octets } = await ouvrir(navigateur, { init: espion() });
  const t0 = Date.now();
  await page.goto(adresse);
  await page.waitForFunction("[...document.querySelectorAll('canvas')].length > 0", undefined, { timeout: 30000 });
  await page.waitForTimeout(500);
  const chargement = consoles.find((c) => c.texte.includes("chargementFin"));
  dire(`- Chargement (portail local, fichiers servis sans compression) : ${chargement ? chargement.t : Date.now() - t0} ms jusqu'à « chargementFin », ${(octets() / 1024).toFixed(0)} Kio téléchargés ; titre « ${await page.title()} »`);
  await page.screenshot({ path: join(captures, "1-depart.png") });

  const debut = Date.now();
  const minute = (): string => ((Date.now() - debut) / 60000).toFixed(1);
  const DUREE = 600_000;
  let tours = 0;
  let premiereBoutique = true;
  const vus: string[] = [];
  let pubsVente = 0;
  let couchesAvant = 1;
  while (Date.now() - debut < DUREE) {
    tours += 1;
    // Creuser : 5 fois à gauche, une fois dessous, 5 fois à droite, une fois dessous (4 touchers par seconde), 14 s.
    const finCreuser = Date.now() + 14000;
    let k = 0;
    while (Date.now() < finCreuser) {
      const motif = k % 12;
      if (motif < 5) await toucher(page, colonne(0), 200);
      else if (motif === 5 || motif === 11) await toucher(page, colonne(5), 420);
      else await toucher(page, colonne(10), 200);
      k += 1;
      await page.waitForTimeout(250);
    }
    // Au fond : la dalle (si elle est là et payée), et une dynamite un tour sur trois.
    let p = await etat(page);
    if (p && p.pieces >= (P.prixDalle(p, eq) ?? Infinity)) {
      await toucher(page, BOUTON.droite, BOUTON.bas);
      await page.waitForTimeout(2500); // la dalle se brise (1,2 s), puis la pub de pause éventuelle
      if ((await page.evaluate(() => document.body.innerText)).includes("PUB")) { vus.push(`pub de pause à ${minute()} min`); await page.waitForTimeout(2500); }
    }
    if (tours % 3 === 0) { await toucher(page, BOUTON.droite, BOUTON.milieu); await page.waitForTimeout(400); }
    // Remonter, coffre, pub « Vente × 2 » si elle est proposée, vendre.
    await toucher(page, BOUTON.droite, BOUTON.haut);
    await page.waitForTimeout(2600);
    await toucher(page, BOUTON.droite, BOUTON.coffre);
    await page.waitForTimeout(300);
    await toucher(page, BOUTON.droite, BOUTON.milieu);
    await page.waitForTimeout(300);
    if ((await page.evaluate(() => document.body.innerText)).includes("PUB")) { pubsVente += 1; vus.push(`pub « Vente × 2 » à ${minute()} min`); await page.waitForTimeout(2500); }
    await toucher(page, BOUTON.droite, BOUTON.haut);
    await page.waitForTimeout(400);
    // Boutique : n'acheter que ce qui est bon marché, en gardant de quoi payer la dalle suivante.
    p = await etat(page);
    await toucher(page, BOUTON.droite, BOUTON.bas);
    await page.waitForTimeout(300);
    for (let achat = 0; achat < 6 && p; achat++) {
      const cible = P.prixDalle(p, eq) ?? 0;
      const auFond = p.record >= finDeCouche(p.couches) - 2;
      let choix = -1, prix = Infinity;
      LIGNES_BOUTIQUE.forEach((id, i) => { const c = P.coutTatou(p, eq, id as P.IdAmelioration); if (c < prix && p.niveaux[id] < P.niveauMax(eq, id as P.IdAmelioration)) { prix = c; choix = i; } });
      if (choix < 0 || !((!auFond && prix <= cible * 0.12) || p.pieces - prix >= cible) || p.pieces < prix) break;
      await toucher(page, 900, 160 + choix * 94);
      await page.waitForTimeout(200);
      p = await etat(page);
    }
    const tutoAvant = await tutoriel(page);
    let fermetures = 0;
    while ((await boutiqueOuverte(page)) && fermetures < 8) {
      await toucher(page, 640, 638); fermetures += 1;
      await page.waitForTimeout(250);
      if (premiereBoutique && fermetures === 1 && (await boutiqueOuverte(page))) await page.screenshot({ path: join(captures, "2-boutique-pas-fermee.png") });
    }
    if (premiereBoutique) {
      dire(`- Première boutique (${minute()} min) : ${fermetures} touchers sur « Fermer » pour la fermer ; l'étape du tutoriel passe de ${tutoAvant} à ${await tutoriel(page)} (le premier toucher tombe sur la bulle)`);
      premiereBoutique = false;
    }
    p = await etat(page);
    if (p && p.couches > couchesAvant) { vus.push(`couche n° ${p.couches} ouverte vers ${minute()} min`); couchesAvant = p.couches; }
    await toucher(page, BOUTON.droite, BOUTON.dessous); // redescendre
    await page.waitForTimeout(1000);
  }
  const p = await etat(page);
  await page.screenshot({ path: join(captures, "4-apres-10-minutes.png") });
  dire(`- Après 10 minutes (${tours} tours, ${pubsVente} pubs « Vente × 2 ») : ${Math.floor(p.pieces)} pièces, record ${p.record} m, couches ouvertes ${p.couches}, niveaux ${JSON.stringify(p.niveaux)}, tutoriel ${await tutoriel(page)}/5`);
  dire(`- Ce qui s'est passé : ${vus.join(" ; ") || "rien de notable"}`);
  const pubs = consoles.filter((c) => c.texte.includes("[portail local] pub"));
  dire(`- Pubs vues par le portail local : ${pubs.map((c) => `${c.texte.replace("info [portail local] ", "")} à ${(c.t / 60000).toFixed(1)} min`).join(", ") || "aucune"}`);
  const son = await page.evaluate(() => (window as any).__audit.son);
  dire(`- Son coupé (0) et remis (1) par Phaser : ${son.map((s: any) => `${s.v} à ${(s.t / 60000).toFixed(2)} min`).join(", ") || "jamais"}`);
  dire(`- Console pendant les 10 minutes : ${erreurs.length} erreurs ou avertissements${erreurs.length ? ` : ${erreurs.slice(0, 5).join(" | ")}` : ""}`);
  // Recharger la page : la partie revient-elle ?
  await page.reload();
  await page.waitForTimeout(4000);
  const q = await etat(page);
  dire(`- Page rechargée : ${Math.floor(q.pieces)} pièces (avant ${Math.floor(p.pieces)}), record ${q.record} (avant ${p.record}), couches ${q.couches} (avant ${p.couches}), mêmes niveaux : ${JSON.stringify(q.niveaux) === JSON.stringify(p.niveaux)}`);
  // La langue : le bouton à gauche, à la surface.
  await toucher(page, BOUTON.droite, BOUTON.haut);
  await page.waitForTimeout(2600);
  await toucher(page, MARGE / 2, 650);
  await page.waitForTimeout(3500);
  const r = await etat(page);
  dire(`- Bouton de langue : titre « ${await page.title()} », langue gardée « ${await page.evaluate(() => localStorage.getItem("usine.langue"))} », partie après la relance : ${Math.floor(r.pieces)} pièces, record ${r.record}`);
  await page.screenshot({ path: join(captures, "3-anglais.png") });
  dire(`- Console au total : ${erreurs.length} erreurs ou avertissements`);
  await page.close();
  serveur.close();
}

// ---------- Scénario « pubs » : le zip CrazyGames, avec un faux SDK ----------

// Une partie prête : à la surface, sac plein, robot niveau 20 (10 pièces par seconde), tutoriel fini.
function partiePrete(): string {
  const p = P.creerPartie(eq, 9) as any;
  p.pieces = 500; p.sac = ["galet", "cuivre", "galet", "cuivre", "galet", "galet"]; p.niveaux.robot = 20;
  p.fond = { x: 5, y: 2 }; p.record = 3; p.derniereSauvegarde = Date.now() / 1000;
  return JSON.stringify({ version: 1, donnees: p });
}

async function pubs(navigateur: any): Promise<void> {
  const { serveur, adresse } = await servir(join(depot, "dist/tatou/crazygames"));
  const cas: { nom: string; sdk?: Parameters<typeof espion>[0]; bloquerSdk?: boolean }[] = [
    { nom: "SDK absent (adresse bloquée)", bloquerSdk: true },
    { nom: "SDK qui refuse chaque pub (adError)", sdk: { mode: "erreur", environnement: "crazygames", muet: false, dureePub: 0, donnees: {} } },
    { nom: "SDK qui accepte (pub de 8 s)", sdk: { mode: "ok", environnement: "crazygames", muet: false, dureePub: 8, donnees: {} } },
    { nom: "SDK qui commence une pub et ne la finit jamais", sdk: { mode: "bloque", environnement: "crazygames", muet: false, dureePub: 0, donnees: {} } },
    { nom: "SDK désactivé (environment « disabled »)", sdk: { mode: "ok", environnement: "disabled", muet: false, dureePub: 1, donnees: {} } },
    { nom: "Le portail coupe le son (muteAudio)", sdk: { mode: "ok", environnement: "crazygames", muet: true, dureePub: 1, donnees: {} } },
  ];
  for (const c of cas) {
    const pret = partiePrete();
    if (c.sdk) c.sdk.donnees = { "usine.tatou": pret, "usine.tatou.tutoriel": "5" };
    const init = espion(c.sdk) + (c.sdk ? "" : `;localStorage.setItem("usine.tatou", ${JSON.stringify(pret)});localStorage.setItem("usine.tatou.tutoriel","5");`);
    const { page, erreurs } = await ouvrir(navigateur, { init });
    if (c.bloquerSdk) await page.route("**/crazygames-sdk-v3.js", (r: any) => r.abort());
    await page.goto(adresse);
    await page.waitForFunction("document.querySelector('canvas')", undefined, { timeout: 30000 });
    await page.waitForTimeout(1500);
    await toucher(page, 144, 450); // un premier toucher sur le panneau de gauche, sans bouton : le son se débloque
    await page.waitForTimeout(500);
    // Laisser deux sauvegardes automatiques (toutes les 10 s de jeu), puis la pub « Vente × 2 », touchée deux fois.
    await page.waitForTimeout(25000);
    const tPub = await page.evaluate(() => performance.now());
    await toucher(page, BOUTON.droite, BOUTON.milieu);
    await page.waitForTimeout(150);
    await toucher(page, BOUTON.droite, BOUTON.milieu);
    await page.waitForTimeout(10000);
    await toucher(page, BOUTON.droite, BOUTON.haut); // vendre
    await page.waitForTimeout(16000);
    const audit = await page.evaluate(() => (window as any).__audit);
    const saves = audit.sauvegardes.map((s: any) => ({ t: s.t, p: JSON.parse(s.v).donnees }));
    // Le robot (10 pièces/s) pendant chaque intervalle entre deux sauvegardes : la pub doit le mettre en pause.
    const intervalles: string[] = [];
    for (let i = 1; i < saves.length; i++) {
      const dt = (saves[i].t - saves[i - 1].t) / 1000;
      const dp = saves[i].p.pieces - saves[i - 1].p.pieces;
      const contientPub = saves[i - 1].t <= tPub && tPub < saves[i].t;
      intervalles.push(`${dt.toFixed(1)} s → +${dp.toFixed(0)}${contientPub ? " (pub)" : ""}`);
    }
    const vente = saves.find((s: any, i: number) => i > 0 && s.p.sac.length === 0 && saves[i - 1].p.sac.length > 0);
    const venteDoublee = vente ? vente.p.pieces : undefined;
    const doubles = saves.filter((s: any) => s.p.venteDouble).length;
    dire(`\n### ${c.nom}`);
    dire(`- Demandes de pub au SDK : ${audit.pubs.map((x: any) => x.type).join(", ") || "aucune"} ; événements : ${[...new Set(audit.evenements.map((e: any) => e.nom))].join(", ") || "aucun (pas de SDK)"}`);
    dire(`- Son (0 = coupé, 1 = remis) : ${audit.son.map((s: any) => `${s.v} à ${(s.t / 1000).toFixed(1)} s`).join(", ") || "jamais touché"} ; pub touchée à ${(tPub / 1000).toFixed(1)} s`);
    dire(`- Sauvegardes successives (durée réelle → pièces gagnées) : ${intervalles.join(" ; ")}`);
    dire(`- Vente × 2 gagnée : ${doubles > 0 ? "oui" : "non"} ; pièces après la vente : ${venteDoublee !== undefined ? Math.floor(venteDoublee) : "pas de vente vue"}`);
    const fin = await page.evaluate(() => { const w = window as any; const v = w.CrazyGames ? w.CrazyGames.SDK.data.getItem("usine.tatou") : localStorage.getItem("usine.tatou"); const d = v ? JSON.parse(v).donnees : undefined; return d ? `${Math.floor(d.pieces)} pièces, sac ${d.sac.length}` : "rien"; });
    dire(`- ${saves.length} sauvegardes vues ; la dernière : ${fin}`);
    dire(`- Console : ${erreurs.length ? erreurs.slice(0, 3).join(" | ") : "rien"}`);
    if (c.nom.startsWith("SDK qui accepte")) await page.screenshot({ path: join(captures, "5-crazygames-faux-sdk.png") });
    await page.close();
  }
  serveur.close();
}

// ---------- Scénario « pause » : la pub de pause, à la dalle, avec le faux SDK ----------

// Tatou juste au-dessus de la dalle de la Prairie, 500 pièces : on attend 3 minutes (l'intervalle entre deux pubs),
// on brise la dalle, puis on touche le puits toutes les 100 ms : la pub de pause doit venir après la dalle, une fois.
async function pause(navigateur: any): Promise<void> {
  const { serveur, adresse } = await servir(join(depot, "dist/tatou/crazygames"));
  const p = P.creerPartie(eq, 9) as any;
  p.pieces = 500; p.y = 28; p.fond = { x: 5, y: 28 }; p.x = 5; p.record = 28; p.derniereSauvegarde = Date.now() / 1000;
  const sdk = { mode: "ok" as const, environnement: "crazygames", muet: false, dureePub: 3, donnees: { "usine.tatou": JSON.stringify({ version: 1, donnees: p }), "usine.tatou.tutoriel": "5" } };
  const { page, erreurs } = await ouvrir(navigateur, { init: espion(sdk) });
  await page.goto(adresse);
  await page.waitForFunction("document.querySelector('canvas')", undefined, { timeout: 30000 });
  await page.waitForTimeout(1500);
  await toucher(page, 144, 450);
  await page.waitForTimeout(185_000);
  const tDalle = await page.evaluate(() => performance.now());
  await toucher(page, BOUTON.droite, BOUTON.bas); // briser la dalle (150 pièces)
  const touchers: number[] = [];
  for (let i = 0; i < 40; i++) { touchers.push(await page.evaluate(() => performance.now())); await toucher(page, colonne(5), 420); await page.waitForTimeout(100); }
  await page.waitForTimeout(5000);
  const audit = await page.evaluate(() => (window as any).__audit);
  const pubs = audit.pubs.map((x: any) => `${x.type} ${((x.t - tDalle) / 1000).toFixed(1)} s après la dalle`);
  const fin = await page.evaluate(() => JSON.parse((window as any).CrazyGames.SDK.data.getItem("usine.tatou")).donnees);
  dire(`- Pub de pause : ${pubs.join(", ") || "aucune"} ; son : ${audit.son.filter((x: any) => x.t > tDalle).map((x: any) => `${x.v} à +${((x.t - tDalle) / 1000).toFixed(1)} s`).join(", ") || "inchangé"}`);
  dire(`- Après : couches ${fin.couches}, ${Math.floor(fin.pieces)} pièces (500 - 150 = 350 attendu, plus le robot : 0) ; console : ${erreurs.length ? erreurs.join(" | ") : "rien"}`);
  await page.close();
  serveur.close();
}

// ---------- Scénario « itch » : aucune pub ----------

async function itch(navigateur: any): Promise<void> {
  const { serveur, adresse } = await servir(join(depot, "dist/tatou/itch"));
  const init = espion() + `;localStorage.setItem("usine.tatou", ${JSON.stringify(partiePrete())});localStorage.setItem("usine.tatou.tutoriel","5");`;
  const { page, erreurs, octets } = await ouvrir(navigateur, { init, locale: "en-US" });
  const t0 = Date.now();
  await page.goto(adresse);
  await page.waitForFunction("document.querySelector('canvas')", undefined, { timeout: 30000 });
  const tCanvas = Date.now() - t0;
  await page.waitForTimeout(1500);
  await toucher(page, 144, 450);
  await page.waitForTimeout(500);
  await toucher(page, BOUTON.droite, BOUTON.milieu); // là où serait « Vente × 2 »
  await page.waitForTimeout(1000);
  const texte = await page.evaluate(() => document.body.innerText);
  const requetesSdk = await page.evaluate(() => performance.getEntriesByType("resource").filter((e) => e.name.includes("crazygames")).length);
  await page.screenshot({ path: join(captures, "6-itch-surface.png") });
  dire(`- itch.io : canevas en ${tCanvas} ms, ${(octets() / 1024).toFixed(0)} Kio, titre « ${await page.title()} » ; requêtes vers CrazyGames : ${requetesSdk} ; écran de pub : ${texte.includes("PUB") ? "oui" : "non"} ; console : ${erreurs.length ? erreurs.join(" | ") : "rien"}`);
  await page.close();
  serveur.close();
}

// ---------- Scénario « mesures » : chargement, images par seconde, portrait ----------

async function mesures(navigateur: any): Promise<void> {
  const { serveur, adresse } = await servir(join(depot, "dist/tatou/local"));
  // Chargement trois fois, puis un réseau de téléphone 4G simulé (CDP).
  for (const reseau of ["local", "4G (9 Mbit/s, 60 ms)", "3G rapide (1,6 Mbit/s, 150 ms)"]) {
    const { page, contexte } = await ouvrir(navigateur, { init: espion() });
    if (reseau !== "local") {
      const cdp = await contexte.newCDPSession(page);
      const [debit, latence] = reseau.startsWith("4G") ? [9e6 / 8, 60] : [1.6e6 / 8, 150];
      await cdp.send("Network.emulateNetworkConditions", { offline: false, downloadThroughput: debit, uploadThroughput: debit / 4, latency: latence });
    }
    const t0 = Date.now();
    await page.goto(adresse);
    await page.waitForFunction("performance.getEntriesByType('resource').some((e) => e.name.includes('/assets/'))", undefined, { timeout: 60000 });
    await page.waitForFunction("document.querySelector('canvas')", undefined, { timeout: 60000 });
    dire(`- Chargement, réseau ${reseau} : écran du jeu en ${Date.now() - t0} ms`);
    await page.close();
  }
  // Images par seconde au fond du puits (le puits est redessiné à chaque image), sans et avec un processeur 4 fois plus lent.
  for (const lent of [1, 4]) {
    const { page, contexte } = await ouvrir(navigateur, { init: espion() });
    if (lent > 1) { const cdp = await contexte.newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: lent }); }
    await page.goto(adresse);
    await page.waitForFunction("document.querySelector('canvas')", undefined, { timeout: 60000 });
    await page.waitForTimeout(1500);
    for (let i = 0; i < 12; i++) { await toucher(page, colonne(5), 420); await page.waitForTimeout(120); }
    const ips = await page.evaluate(() => new Promise<number>((fini) => { let n = 0; const debut = performance.now(); const f = () => { n++; if (performance.now() - debut < 5000) requestAnimationFrame(f); else fini(n / 5); }; requestAnimationFrame(f); }));
    const moteur = await page.evaluate(() => { const c = document.createElement("canvas"); const gl = c.getContext("webgl"); const d = gl?.getExtension("WEBGL_debug_renderer_info"); return gl ? String(gl.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : "pas de WebGL"; });
    dire(`- Images par seconde${lent > 1 ? `, processeur ralenti ${lent} fois` : ""} : ${ips.toFixed(0)} (rendu : ${moteur})`);
    await page.close();
  }
  // Téléphone tenu en portrait.
  const { page } = await ouvrir(navigateur, { largeur: 390, hauteur: 844, init: espion() });
  await page.goto(adresse);
  await page.waitForFunction("document.querySelector('canvas')", undefined, { timeout: 60000 });
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => { const c = document.querySelector("canvas")!.getBoundingClientRect(); return [Math.round(c.width), Math.round(c.height)]; });
  dire(`- Portrait 390 x 844 : image du jeu ${r[0]} x ${r[1]}, une case de ${((64 * r[1]) / 720).toFixed(0)} px ; texte « tourne ton téléphone » : ${(await page.evaluate(() => document.body.innerText)).trim() || "aucun"}`);
  await page.close();
  serveur.close();
}

const navigateur = await chromium.launch();
try {
  dire(`## Scénario « ${scenario} »`);
  if (scenario === "partie") await partie(navigateur);
  else if (scenario === "pubs") await pubs(navigateur);
  else if (scenario === "itch") await itch(navigateur);
  else if (scenario === "pause") await pause(navigateur);
  else await mesures(navigateur);
} finally {
  await navigateur.close();
}
