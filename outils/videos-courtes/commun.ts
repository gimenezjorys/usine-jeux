// Ce que les tournages des vidéos courtes partagent : le jeu servi par Vite (?debug=1), une fenêtre 1920 x 1080
// filmée par Playwright, des touchers à une place du jeu (1280 x 720, mis à l'échelle × 1,5), le film rendu.
import { execSync } from "node:child_process";
import { mkdtempSync, readdirSync, renameSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

export const depot = fileURLToPath(new URL("../../", import.meta.url));
export type Page = any;
const { chromium } = await import(process.env.PLAYWRIGHT ?? join(execSync("npm root -g").toString().trim(), "playwright", "index.mjs"));

export const L = 1920;
export const H = 1080;
const K = H / 720; // 16:9 : le jeu fait 1280 x 720, sans bande

// Ouvre le jeu avec une partie posée dans le stockage (une seule fois), et filme. fin() rend le chemin du film brut.
export async function tourner(jeu: string, stockage: Record<string, string>): Promise<{ page: Page; marque: (nom: string) => void; fin: (nom: string) => Promise<string> }> {
  process.env.JEU = jeu;
  const vite = await createServer({ root: join(depot, `jeux/${jeu}/web`), configFile: join(depot, "vite.config.ts"), server: { port: 0 }, logLevel: "error" });
  await vite.listen();
  const navigateur = await chromium.launch();
  const dossier = mkdtempSync(join(tmpdir(), `${jeu}-court-`));
  const contexte = await navigateur.newContext({ viewport: { width: L, height: H }, hasTouch: true, locale: "en-US", recordVideo: { dir: dossier, size: { width: L, height: H } } });
  const page = await contexte.newPage();
  const marque = chrono();
  page.on("pageerror", (e: Error) => console.log("erreur du jeu :", e.message));
  await page.addInitScript((s: Record<string, string>) => {
    if (sessionStorage.getItem("posee")) return;
    for (const [c, v] of Object.entries(s)) localStorage.setItem(c, v);
    sessionStorage.setItem("posee", "1");
  }, stockage);
  await page.goto(`${vite.resolvedUrls!.local[0]}?debug=1`);
  await page.waitForFunction(() => (window as any).__usine?.relie === true, null, { timeout: 30000 });
  await page.addStyleTag({ content: "#panneau-test { visibility: hidden !important; }" });
  await page.waitForTimeout(800);
  marque("jeu pret");
  return {
    page,
    marque,
    fin: async (nom: string) => {
      await contexte.close();
      await navigateur.close();
      await vite.close();
      const film = readdirSync(dossier).find((f) => f.endsWith(".webm"))!;
      const brut = join(tmpdir(), nom);
      renameSync(join(dossier, film), brut);
      rmSync(dossier, { recursive: true, force: true });
      return brut;
    },
  };
}

export async function toucher(page: Page, place: number[] | undefined, attente = 400): Promise<void> {
  if (!place || place.length < 2) return;
  await page.touchscreen.tap(place[0]! * K, place[1]! * K);
  await page.waitForTimeout(attente);
}

export const partie = (page: Page): Promise<any> => page.evaluate(() => (window as any).__usine.partie);
export const attendre = (page: Page, test: string, maxMs = 30000): Promise<boolean> =>
  page.waitForFunction(test, null, { timeout: maxMs, polling: 10 }).then(() => true, () => false);

// Le temps qui file (boutons « × N » du panneau de test, s'il les a).
export const vitesse = (page: Page, f: number): Promise<void> =>
  page.evaluate((x: number) => (document.querySelector(`[data-vitesse="${x}"]`) as HTMLButtonElement | null)?.click(), f);

// Le moment d'une étape, en secondes depuis le début du film (pour placer les textes au montage).
export function chrono(): (nom: string) => void {
  const t0 = Date.now();
  return (nom) => console.log(`  ${((Date.now() - t0) / 1000).toFixed(1).padStart(5)} s  ${nom}`);
}

// Le joystick : un pouce posé à gauche et glissé dans une direction, tenu jusqu'à ce que `jusque` soit vrai (ou maxMs).
const POUCE = { x: 340, y: 570 };
const DIRECTIONS = { haut: [0, -130], bas: [0, 130], gauche: [-130, 0], droite: [130, 0] } as const;
export async function tenir(page: Page, direction: keyof typeof DIRECTIONS, jusque: string, maxMs = 8000): Promise<boolean> {
  const cdp = await page.context().newCDPSession(page);
  const [dx, dy] = DIRECTIONS[direction];
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: POUCE.x, y: POUCE.y, id: 1 }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: POUCE.x + dx, y: POUCE.y + dy, id: 1 }] });
  const atteint = await page.waitForFunction(jusque, null, { timeout: maxMs }).then(() => true, () => false);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
  await page.waitForTimeout(250);
  return atteint;
}
