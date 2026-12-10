// Le montage des vidéos courtes (TikTok, YouTube Shorts, Reels) : node outils/videos-courtes/monter.ts [jeu…]
// Prend les films bruts de filmer-<jeu>.ts (dans le dossier temporaire), garde les bons moments (PLANS ci-dessous),
// les pose au milieu d'un écran 1080 x 1920 sur un fond flou du jeu, ajoute l'accroche, les textes et la fin
// « Play free · link in bio ». Les textes sont dessinés en Fredoka par Chromium (PNG transparents), ffmpeg assemble.
// Les secondes des PLANS sont celles du dernier tournage : un nouveau tournage peut décaler les moments (les marques
// affichées par filmer-<jeu>.ts aident à les recaler).
import { execFileSync, execSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { depot } from "./commun.ts";

type Texte = { de: number; a: number; texte: string }; // secondes du film monté ; *mot* = mot en couleur
type Plan = { nom: string; morceaux: [number, number, number?][]; textes: Texte[] }; // [début, fin, vitesse] du film brut
type Jeu = { titre: string; couleur: string; fond: string; x: number; plans: Plan[] };

const JEUX: Record<string, Jeu> = {
  tatou: {
    titre: "Tatou Digs Deep", couleur: "#ffb020", fond: "#3b2412", x: 360,
    plans: [
      {
        nom: "1-jusqu-ou",
        morceaux: [[14.2, 25.5, 1.3], [31.0, 37.8], [38.2, 49.5, 1.4]],
        textes: [
          { de: 0, a: 2.6, texte: "This armadillo\nonly digs *DOWN*" },
          { de: 2.6, a: 8.6, texte: "Every block\n= *loot*" },
          { de: 8.6, a: 12.4, texte: "A slab blocks the way…" },
          { de: 12.4, a: 15.2, texte: "…so we *BREAK IT*" },
          { de: 15.2, a: 23.0, texte: "New layer: *ROCK*\nHow deep can *YOU* go?" },
        ],
      },
      {
        nom: "2-creuser-vendre",
        morceaux: [[6.3, 13.2, 1.2], [14.2, 22.5, 1.4], [38.2, 50.0, 1.5]],
        textes: [
          { de: 0, a: 2.4, texte: "*+122 coins*\nin one trip" },
          { de: 2.4, a: 5.8, texte: "Upgrade the *claws*" },
          { de: 5.8, a: 11.6, texte: "Dig. Sell. Upgrade.\n*Repeat.*" },
          { de: 11.6, a: 19.5, texte: "Deeper = *rarer* ores" },
        ],
      },
    ],
  },
  zou: {
    titre: "Zou's Wild Garden", couleur: "#ff5fa2", fond: "#1f3a14", x: 400,
    plans: [
      {
        nom: "1-tomate-en-or",
        morceaux: [[5.0, 11.5], [11.5, 17.0, 1.4], [17.0, 23.6]],
        textes: [
          { de: 0, a: 2.6, texte: "My tomato\nturned *GOLD*" },
          { de: 2.6, a: 6.5, texte: "…and my chili went\n*ELECTRIC*" },
          { de: 6.5, a: 10.4, texte: "Rain = *mutations*" },
          { de: 10.4, a: 17.0, texte: "Then a plant that\n*doesn't exist*…" },
        ],
      },
      {
        nom: "2-croisement",
        morceaux: [[17.6, 23.6], [5.0, 11.5, 1.3], [11.5, 17.0, 1.5]],
        textes: [
          { de: 0, a: 2.8, texte: "Strawberry + blueberry\n= *???*" },
          { de: 2.8, a: 6.0, texte: "*STRAWBLUE*\n(yes, really)" },
          { de: 6.0, a: 11.0, texte: "Gold, electric, wet…\n*mutations everywhere*" },
          { de: 11.0, a: 15.0, texte: "How many hybrids\ncan *you* find?" },
        ],
      },
    ],
  },
  marlo: {
    titre: "Marlo's Lucky Catch", couleur: "#3fb8ff", fond: "#0d2c44", x: 260,
    plans: [
      {
        nom: "1-un-sur-dix",
        morceaux: [[15.6, 24.8], [26.0, 30.8], [33.6, 39.8]],
        textes: [
          { de: 0, a: 2.6, texte: "Can you catch\nthe *1-in-10* fish?" },
          { de: 2.6, a: 9.2, texte: "Tap when the needle\nhits *GREEN*" },
          { de: 9.2, a: 14.0, texte: "Sell, unlock\nthe *river*" },
          { de: 14.0, a: 20.2, texte: "Rain = *rare* fish\nbite faster" },
        ],
      },
      {
        nom: "2-aiguille",
        morceaux: [[34.2, 39.6], [44.4, 49.2], [54.4, 58.8], [17.4, 24.8]],
        textes: [
          { de: 0, a: 2.6, texte: "Only tap\non *GREEN*" },
          { de: 2.6, a: 10.0, texte: "Every fish\nfights *back*" },
          { de: 10.0, a: 14.6, texte: "Bigger fish,\n*more taps*" },
          { de: 14.6, a: 22.0, texte: "*RARE!*\nWhiskerfish, 1 in 10" },
        ],
      },
    ],
  },
};

const LARGE = 1080;
const HAUT = 1920;
const FENETRE = { y: 470, l: 1080, h: 972 }; // le jeu : 1200 x 1080 du film, réduit
const FIN = 3; // secondes de la carte de fin

const { chromium } = await import(process.env.PLAYWRIGHT ?? join(execSync("npm root -g").toString().trim(), "playwright", "index.mjs"));
const police = readFileSync(join(depot, "jeux/tatou/web/public/polices/fredoka-600.woff2")).toString("base64");
const navigateur = await chromium.launch();
const page = await navigateur.newPage({ viewport: { width: LARGE, height: HAUT } });

const echapper = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const enCouleur = (s: string, c: string): string => echapper(s).replace(/\*([^*]+)\*/g, `<b style="color:${c}">$1</b>`).replace(/\n/g, "<br>");
async function dessiner(corps: string, chemin: string): Promise<void> {
  await page.setContent(`<html><head><style>
    @font-face { font-family: F; src: url(data:font/woff2;base64,${police}); }
    html, body { margin: 0; width: ${LARGE}px; height: ${HAUT}px; background: transparent; font-family: F, sans-serif; color: #fff; }
    .contour { paint-order: stroke fill; -webkit-text-stroke: 14px #1b1b1b; text-shadow: 0 8px 0 rgba(0,0,0,.35); }
    b { font-weight: inherit; }
  </style></head><body>${corps}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: chemin, omitBackground: true });
}

// Le haut (accroche, textes), le cadre du jeu avec le titre dessous, la carte de fin.
const haut = (t: string, c: string): string =>
  `<div class="contour" style="position:absolute;left:50px;right:50px;top:110px;height:340px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:84px;line-height:1.08"><div>${enCouleur(t, c)}</div></div>`;
const cadre = (j: Jeu): string => `
  <div style="position:absolute;left:-8px;top:${FENETRE.y - 8}px;width:${LARGE + 16}px;height:${FENETRE.h + 16}px;box-sizing:border-box;border:8px solid ${j.couleur}"></div>
  <div style="position:absolute;left:0;right:0;top:${FENETRE.y + FENETRE.h + 34}px;text-align:center">
    <div class="contour" style="font-size:64px;color:${j.couleur};-webkit-text-stroke-width:12px">${echapper(j.titre)}</div>
    <div style="margin-top:14px;font-size:40px;opacity:.95">Free in your browser · link in bio</div>
  </div>`;
const fin = (j: Jeu): string => `
  <div style="position:absolute;inset:0;background:${j.fond}ee"></div>
  <div style="position:absolute;left:60px;right:60px;top:560px;text-align:center">
    <div class="contour" style="font-size:118px;line-height:1.05;color:${j.couleur}">${echapper(j.titre)}</div>
    <div class="contour" style="margin-top:70px;font-size:80px;-webkit-text-stroke-width:12px">Play <b style="color:#7dff6b">FREE</b><br>in your browser</div>
    <div style="margin:80px auto 0;width:600px;padding:30px 0;border-radius:60px;background:#7dff6b;color:#14320f;font-size:64px">Link in bio ↑</div>
  </div>`;

function monter(jeu: string, j: Jeu, plan: Plan, travail: string, sortie: string): void {
  const brut = join(tmpdir(), `${jeu}-brut.webm`);
  const images: string[] = [join(travail, "cadre.png"), join(travail, "fin.png")];
  const duree = plan.morceaux.reduce((s, [a, b, v]) => s + (b - a) / (v ?? 1), 0);
  plan.textes.forEach((_, i) => images.push(join(travail, `${plan.nom}-${i}.png`)));
  const f: string[] = [];
  plan.morceaux.forEach(([a, b, v], i) => f.push(`[0:v]trim=start=${a}:end=${b},setpts=(PTS-STARTPTS)/${v ?? 1},fps=30[m${i}]`));
  f.push(`${plan.morceaux.map((_, i) => `[m${i}]`).join("")}concat=n=${plan.morceaux.length}:v=1:a=0,tpad=stop_mode=clone:stop_duration=${FIN},split[a][b]`);
  f.push(`[a]scale=-2:${HAUT},crop=${LARGE}:${HAUT},boxblur=28:2,eq=brightness=-0.18:saturation=1.2[fond]`);
  f.push(`[b]crop=1200:1080:${j.x}:0,scale=${FENETRE.l}:${FENETRE.h}[jeu]`);
  f.push(`[fond][jeu]overlay=0:${FENETRE.y}[v0]`);
  f.push(`[v0][1:v]overlay=0:0[v1]`);
  plan.textes.forEach((t, i) => {
    const a = i === plan.textes.length - 1 ? duree : t.a;
    f.push(`[v${i + 1}][${i + 3}:v]overlay=0:0:enable='between(t,${t.de},${a})'[v${i + 2}]`);
  });
  const n = plan.textes.length + 1;
  f.push(`[v${n}][2:v]overlay=0:0:enable='gte(t,${duree.toFixed(2)})',format=yuv420p[v]`);
  const entrees = ["-i", brut, ...images.flatMap((c) => ["-loop", "1", "-i", c]), "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo"];
  const total = (duree + FIN).toFixed(2);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...entrees, "-filter_complex", f.join(";"), "-map", "[v]", "-map", `${images.length + 1}:a`,
    "-t", total, "-r", "30", "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-profile:v", "high", "-c:a", "aac", "-b:a", "128k",
    "-movflags", "+faststart", sortie]);
  console.log(`${sortie} (${total} s)`);
}

const choisis = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(JEUX);
for (const jeu of choisis) {
  const j = JEUX[jeu]!;
  const travail = join(tmpdir(), `${jeu}-montage`);
  const sortie = join(process.env.SORTIE ?? join(depot, "dist/videos-courtes"), jeu);
  mkdirSync(travail, { recursive: true });
  mkdirSync(sortie, { recursive: true });
  await dessiner(cadre(j), join(travail, "cadre.png"));
  await dessiner(fin(j), join(travail, "fin.png"));
  for (const plan of j.plans) {
    for (const [i, t] of plan.textes.entries()) await dessiner(haut(t.texte, j.couleur), join(travail, `${plan.nom}-${i}.png`));
    monter(jeu, j, plan, travail, join(sortie, `${jeu}-${plan.nom}-1080x1920.mp4`));
  }
  rmSync(travail, { recursive: true, force: true });
}
await navigateur.close();
