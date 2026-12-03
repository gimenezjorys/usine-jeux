// Les images de Tatou, écrites en SVG dans le code (planche de style : jeux/tatou/promo/style.md).
// Rien à créditer : elles sont fabriquées au démarrage (preload) et rangées dans les textures de Phaser.
import type Phaser from "phaser";
import apparence from "./apparence.json" with { type: "json" };

const C = apparence.contour;
const T = apparence.case;
export const VARIANTES = 4; // dessins de cailloux différents par couche (choisis par la graine)
export const TAILLE_MINERAI = Math.round(T * 0.7);

type Teintes = { clair: string; moyen: string; sombre: string };

// Mélange deux couleurs « #rrggbb » : part 0 = a, part 1 = b.
export function melanger(a: string, b: string, part: number): string {
  const canal = (hex: string, i: number): number => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  let sortie = "#";
  for (let i = 0; i < 3; i++) {
    const v = Math.round(canal(a, i) * (1 - part) + canal(b, i) * part);
    sortie += v.toString(16).padStart(2, "0");
  }
  return sortie;
}
const clair = (hex: string, part: number): string => melanger(hex, "#ffffff", part);
const sombre = (hex: string, part: number): string => melanger(hex, "#000000", part);

const svg = (l: number, h: number, corps: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${l} ${h}" width="${l}" height="${h}">${corps}</svg>`;

// Les cailloux de chaque variante : [cx, cy, rx, ry].
const CAILLOUX: number[][][] = [
  [[22, 56, 6, 4], [58, 22, 4, 3], [60, 58, 3, 2.2]],
  [[56, 50, 7, 4.5], [24, 24, 4, 3], [34, 62, 3, 2]],
  [[30, 34, 5, 3.5], [60, 60, 6, 4], [62, 22, 3, 2.2]],
  [[50, 30, 6, 4], [20, 60, 4.5, 3], [44, 62, 3, 2]],
];

// Une case pleine (croquis 1) : fond moyen, reflet en haut à gauche, ombre en bas à droite, 2 ou 3 cailloux.
function caseTerre(t: Teintes, variante: number, herbe?: { herbe: string; herbeSombre: string }): string {
  let corps =
    `<rect x="2.5" y="2.5" width="75" height="75" rx="12" fill="${t.moyen}" stroke="${C}" stroke-width="3"/>` +
    `<path d="M10 70 H64 Q70 70 70 64 V12" fill="none" stroke="${t.sombre}" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M10 60 V16 Q10 10 16 10 H58" fill="none" stroke="${t.clair}" stroke-width="4" stroke-linecap="round"/>`;
  CAILLOUX[variante % VARIANTES]!.forEach(([x, y, rx, ry], i) => {
    corps += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${t.sombre}"/>`;
    if (i === 0) corps += `<ellipse cx="${x! - 1.5}" cy="${y! - 1.5}" rx="${rx! * 0.4}" ry="${ry! * 0.35}" fill="${t.clair}"/>`;
  });
  if (herbe) {
    corps +=
      `<path d="M2.5 22 V14 Q2.5 2.5 14 2.5 H66 Q77.5 2.5 77.5 14 V22 Q70 18 64 24 Q56 17 48 23 Q40 17 32 24 Q24 17 16 23 Q9 18 2.5 22 Z" ` +
      `fill="${herbe.herbe}" stroke="${C}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M12 9 H40" stroke="${clair(herbe.herbe, 0.45)}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M20 20 L22 14 M44 21 L46 15 M64 20 L66 14" stroke="${herbe.herbeSombre}" stroke-width="2.5" stroke-linecap="round"/>`;
  }
  return svg(T, T, corps);
}

// Le tunnel creusé : le ton sombre de la couche à 60 % sur le fond, avec quelques points.
function tunnel(t: Teintes): string {
  const teinte = melanger(apparence.fond, t.sombre, 0.6);
  const point = melanger(apparence.fond, t.sombre, 0.3);
  return svg(T, T,
    `<rect width="80" height="80" fill="${teinte}"/>` +
    `<circle cx="18" cy="26" r="3" fill="${point}"/><circle cx="58" cy="54" r="4" fill="${point}"/><circle cx="46" cy="16" r="2" fill="${point}"/>`);
}

// La fissure : petite dès le premier coup, grande à la moitié des dégâts.
function fissure(t: Teintes, grande: boolean): string {
  const chemin = grande
    ? "M6 30 L18 34 L22 46 L32 50 M22 46 L18 58 M48 10 L52 24 L64 28 M52 24 L46 34"
    : "M8 32 L18 35 L21 44";
  return svg(T, T, `<path d="${chemin}" fill="none" stroke="${t.sombre}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`);
}

// Le creux sombre où brille un minerai : il se détache même quand sa couleur est proche de la couche.
function niche(t: Teintes): string {
  return svg(T, T, `<ellipse cx="40" cy="41" rx="25" ry="23" fill="${t.sombre}" opacity="0.75"/>` +
    `<ellipse cx="40" cy="41" rx="25" ry="23" fill="none" stroke="${C}" stroke-width="2" opacity="0.5"/>`);
}

// La dalle de fin de couche : pierre grise taillée ; ses runes sont une image à part (elles pulsent).
function dalle(): string {
  const d = apparence.dalle;
  return svg(T, T,
    `<rect x="2.5" y="2.5" width="75" height="75" rx="10" fill="${d.moyen}" stroke="${C}" stroke-width="3"/>` +
    `<path d="M10 70 H64 Q70 70 70 64 V12" fill="none" stroke="${d.sombre}" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M10 60 V16 Q10 10 16 10 H58" fill="none" stroke="${d.clair}" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M4 40 H24 M56 40 H76" stroke="${d.sombre}" stroke-width="3" stroke-linecap="round"/>`);
}

function runes(): string {
  const r = apparence.dalle.runes;
  return svg(T, T,
    `<g fill="none" stroke="${r}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="M32 26 L40 20 L48 26 L48 54 L40 60 L32 54 Z"/><path d="M40 30 V50 M34 40 H46"/></g>`);
}

// Un minerai (56 x 56), reconnaissable à sa forme et à sa couleur.
function minerai(id: string): string {
  const m = (apparence.minerais as Record<string, { forme: string; couleur: string; reflet?: string }>)[id]!;
  const c = m.couleur;
  const trait = `stroke="${C}" stroke-width="3" stroke-linejoin="round"`;
  const brillance = (x: number, y: number, r: number): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" opacity="0.9"/>`;
  const formes: Record<string, string> = {
    rond: `<ellipse cx="28" cy="30" rx="18" ry="15" fill="${c}" ${trait}/><ellipse cx="22" cy="24" rx="6" ry="3.5" fill="${clair(c, 0.5)}"/>`,
    pepite: `<path d="M12 32 Q10 17 25 13 Q40 9 45 23 Q51 38 36 45 Q19 49 12 32 Z" fill="${c}" ${trait}/>` +
      `<path d="M20 22 Q24 17 30 17" fill="none" stroke="${clair(c, 0.6)}" stroke-width="3" stroke-linecap="round"/>`,
    goutte: `<path d="M28 7 Q43 27 41 36 Q39 49 28 49 Q17 49 15 36 Q13 27 28 7 Z" fill="${c}" ${trait}/>` + brillance(23, 33, 3.5),
    prisme: `<path d="M28 6 L41 17 L37 46 L19 46 L14 18 Z" fill="${c}" ${trait}/>` +
      `<path d="M28 6 V46 M14 18 L41 17" stroke="${sombre(c, 0.2)}" stroke-width="2"/>` + brillance(22, 16, 2.5),
    spirale: `<circle cx="28" cy="28" r="18" fill="${c}" ${trait}/>` +
      `<path d="M28 28 Q32 24 34 29 Q35 36 27 36 Q19 35 20 26 Q22 16 32 17 Q42 19 42 29" fill="none" stroke="${sombre(c, 0.35)}" stroke-width="3" stroke-linecap="round"/>`,
    galet: `<ellipse cx="28" cy="29" rx="19" ry="13" fill="${c}" ${trait} transform="rotate(-15 28 29)"/>` +
      `<ellipse cx="22" cy="25" rx="6" ry="3" fill="${clair(c, 0.55)}" transform="rotate(-15 22 25)"/>` + brillance(36, 26, 2),
    eclat: `<path d="M11 45 L21 9 L45 19 L39 47 Z" fill="${c}" ${trait}/>` +
      `<path d="M22 15 L18 36 M30 16 L36 22" stroke="${m.reflet ?? clair(c, 0.4)}" stroke-width="3" stroke-linecap="round"/>`,
    brillant: `<path d="M12 21 L21 11 H35 L44 21 L28 47 Z" fill="${c}" ${trait}/>` +
      `<path d="M12 21 H44 M21 11 L24 21 L28 47 L32 21 L35 11" fill="none" stroke="${sombre(c, 0.25)}" stroke-width="2"/>` + brillance(20, 17, 2.5),
    geode: `<circle cx="28" cy="29" r="19" fill="${c}" ${trait}/><ellipse cx="28" cy="30" rx="11" ry="9" fill="${m.reflet ?? c}" stroke="${sombre(c, 0.3)}" stroke-width="2"/>` +
      `<path d="M19 30 L23 25 L26 31 L29 24 L32 31 L35 25 L38 30" fill="none" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>`,
    geante: `<path d="M5 34 Q3 14 22 9 Q38 4 47 17 Q55 30 46 43 Q34 54 18 50 Q6 46 5 34 Z" fill="${c}" ${trait}/>` +
      `<path d="M14 22 Q19 14 28 13" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>` + brillance(40, 20, 3.5) +
      `<path d="M30 40 Q38 38 42 32" fill="none" stroke="${sombre(c, 0.25)}" stroke-width="3" stroke-linecap="round"/>`,
  };
  return svg(56, 56, formes[m.forme] ?? formes.rond!);
}

// Tatou (croquis 2), 120 x 100, regarde à droite. pas : 0 ou 1 (les pattes alternent en marchant).
function tatouDebout(pas: number): string {
  const t = apparence.tatou;
  const s = pas === 0 ? 1 : -1;
  return svg(120, 100,
    `<g stroke="${C}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">` +
    `<path d="M20 62 Q8 64 3 74 Q14 72 22 68 Z" fill="${t.bandes}"/>` +
    `<ellipse cx="32" cy="80" rx="7" ry="10" fill="${t.pattes}" transform="rotate(${18 * s} 32 74)"/>` +
    `<ellipse cx="74" cy="80" rx="7" ry="10" fill="${t.pattes}" transform="rotate(${-18 * s} 74 74)"/>` +
    `<path d="M16 68 Q16 26 56 24 Q92 24 94 64 Q94 72 86 72 H24 Q16 72 16 68 Z" fill="${t.carapace}"/>` +
    `<path d="M38 28 Q34 50 36 71 M56 25 V71 M74 28 Q78 50 76 71" fill="none" stroke="${t.bandes}" stroke-width="4"/>` +
    `<path d="M26 46 Q30 36 40 32" fill="none" stroke="${t.reflet}" stroke-width="3"/>` +
    `<ellipse cx="44" cy="82" rx="7" ry="10" fill="${t.pattes}" transform="rotate(${-14 * s} 44 76)"/>` +
    `<ellipse cx="84" cy="82" rx="7" ry="10" fill="${t.pattes}" transform="rotate(${14 * s} 84 76)"/>` +
    `<ellipse cx="88" cy="40" rx="5" ry="9" fill="${t.tete}"/>` +
    `<path d="M84 50 Q98 38 114 56 Q117 63 110 65 Q96 69 86 64 Z" fill="${t.tete}"/>` +
    `<path d="M83 50 Q88 32 104 36 L108 44 Q96 40 84 52 Z" fill="${t.casque}"/>` +
    `<circle cx="106" cy="40" r="5" fill="${t.lampe}"/></g>` +
    `<circle cx="98" cy="53" r="3.6" fill="${t.oeil}"/><circle cx="99.2" cy="51.8" r="1.2" fill="#ffffff"/>` +
    `<circle cx="113" cy="60" r="2.6" fill="${t.oeil}"/>`);
}

function tatouCreuse(): string {
  const t = apparence.tatou;
  return svg(120, 100,
    `<g transform="rotate(15 56 60)" stroke="${C}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">` +
    `<path d="M20 62 Q8 58 2 48 Q14 54 22 58 Z" fill="${t.bandes}"/>` +
    `<ellipse cx="34" cy="80" rx="7" ry="10" fill="${t.pattes}"/>` +
    `<path d="M16 68 Q16 26 56 24 Q92 24 94 64 Q94 72 86 72 H24 Q16 72 16 68 Z" fill="${t.carapace}"/>` +
    `<path d="M38 28 Q34 50 36 71 M56 25 V71 M74 28 Q78 50 76 71" fill="none" stroke="${t.bandes}" stroke-width="4"/>` +
    `<path d="M26 46 Q30 36 40 32" fill="none" stroke="${t.reflet}" stroke-width="3"/>` +
    `<ellipse cx="46" cy="82" rx="7" ry="10" fill="${t.pattes}"/>` +
    `<ellipse cx="92" cy="74" rx="7" ry="11" fill="${t.pattes}" transform="rotate(-60 92 74)"/>` +
    `<path d="M100 70 L110 66 L104 74 L112 74 L103 79 L109 83 L99 80 Z" fill="${t.griffes}"/>` +
    `<ellipse cx="88" cy="40" rx="5" ry="9" fill="${t.tete}"/>` +
    `<path d="M84 50 Q98 38 114 56 Q117 63 110 65 Q96 69 86 64 Z" fill="${t.tete}"/>` +
    `<path d="M83 50 Q88 32 104 36 L108 44 Q96 40 84 52 Z" fill="${t.casque}"/>` +
    `<circle cx="106" cy="40" r="5" fill="${t.lampe}"/>` +
    `<circle cx="98" cy="53" r="2.2" fill="${t.oeil}" stroke="none"/>` +
    `<path d="M94 50 Q98 47 102 50" fill="none" stroke="${t.oeil}" stroke-width="2.5"/>` +
    `<circle cx="113" cy="60" r="2.6" fill="${t.oeil}" stroke="none"/></g>`);
}

// Tatou en boule (remontée et redescente) : la boule est centrée en (64, 54).
function tatouRoule(): string {
  const t = apparence.tatou;
  return svg(120, 100,
    `<g stroke="${C}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">` +
    `<circle cx="64" cy="54" r="38" fill="${t.carapace}"/>` +
    `<path d="M40 24 Q52 54 40 84 M64 16 Q76 54 64 92 M88 24 Q98 54 88 84" fill="none" stroke="${t.bandes}" stroke-width="4"/>` +
    `<path d="M38 40 Q44 26 58 22" fill="none" stroke="${t.reflet}" stroke-width="4"/>` +
    `<path d="M86 84 Q96 90 100 82 Q94 82 90 78 Z" fill="${t.bandes}"/>` +
    `<path d="M90 22 Q100 12 108 22 L102 30 Q96 26 92 30 Z" fill="${t.casque}"/>` +
    `<circle cx="105" cy="18" r="4" fill="${t.lampe}"/></g>`);
}
export const CENTRE_BOULE = { x: 64 / 120, y: 54 / 100 };

// Petites icônes de l'interface.
function piece(): string {
  const b = apparence.bois;
  return svg(44, 44, `<circle cx="22" cy="22" r="17" fill="${b.or}" stroke="${C}" stroke-width="3"/>` +
    `<circle cx="22" cy="22" r="10" fill="none" stroke="${b.ombreOr}" stroke-width="2.5" opacity="0.7"/>` +
    `<path d="M14 15 Q18 10 24 10" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>`);
}

function sac(): string {
  return svg(44, 44,
    `<path d="M15 14 Q22 19 29 14 L27 19 Q38 26 36 37 Q34 41 22 41 Q10 41 8 37 Q6 26 17 19 Z" fill="#c08a4e" stroke="${C}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M16 19 Q22 22 28 19" fill="none" stroke="#7a4f24" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M14 28 Q15 24 19 23" fill="none" stroke="#e2b884" stroke-width="2.5" stroke-linecap="round"/>`);
}

function pub(): string {
  return svg(36, 28, `<rect x="2" y="2" width="32" height="24" rx="6" fill="#fff4e0" stroke="${C}" stroke-width="2.5"/>` +
    `<path d="M14 8 L24 14 L14 20 Z" fill="#d64545" stroke="${C}" stroke-width="2" stroke-linejoin="round"/>`);
}

// Toutes les images du jeu : [clé, svg, largeur, hauteur]. Aussi lues par les couvertures (promo/images.ts).
export function catalogue(): Array<[string, string, number, number]> {
  const liste: Array<[string, string, number, number]> = [];
  apparence.couches.forEach((teintes, i) => {
    for (let v = 0; v < VARIANTES; v++) liste.push([cleCase(i, v, false), caseTerre(teintes, v), T, T]);
    liste.push([`tunnel-${i}`, tunnel(teintes), T, T], [`niche-${i}`, niche(teintes), T, T]);
    liste.push([`fissure-${i}-1`, fissure(teintes, false), T, T]);
    liste.push([`fissure-${i}-2`, fissure(teintes, true), T, T]);
  });
  const prairie = apparence.couches[0]!;
  for (let v = 0; v < VARIANTES; v++) {
    liste.push([cleCase(0, v, true), caseTerre(prairie, v, { herbe: prairie.herbe!, herbeSombre: prairie.herbeSombre! }), T, T]);
  }
  liste.push(["dalle", dalle(), T, T], ["runes", runes(), T, T]);
  for (const id of Object.keys(apparence.minerais)) liste.push([`minerai-${id}`, minerai(id), 56, 56]);
  liste.push(["tatou-0", tatouDebout(0), 120, 100], ["tatou-1", tatouDebout(1), 120, 100]);
  liste.push(["tatou-creuse", tatouCreuse(), 120, 100], ["tatou-roule", tatouRoule(), 120, 100]);
  liste.push(["icone-piece", piece(), 44, 44], ["icone-sac", sac(), 44, 44], ["icone-pub", pub(), 36, 28]);
  return liste;
}

export function cleCase(couche: number, variante: number, herbe: boolean): string {
  return `case-${couche}-${variante}${herbe ? "-herbe" : ""}`;
}

// À appeler dans preload() : Phaser lit chaque SVG (en données, sans fichier) à sa taille.
export function chargerTextures(scene: Phaser.Scene): void {
  for (const [cle, dessin, largeur, hauteur] of catalogue()) {
    scene.load.svg(cle, `data:image/svg+xml;base64,${btoa(dessin)}`, { width: largeur, height: hauteur });
  }
}

// Les images ChatGPT (jeux/tatou/promo/images-chatgpt.md), découpées en WebP dans public/images/.
// Chacune est chargée à côté de son dessin SVG ; si elle arrive, elle prend sa place, sinon le dessin reste.
const PHOTO = "photo:";
const photos = new Set<string>();
const LISTE = apparence.images.liste as Record<string, string>;

export function chargerImages(scene: Phaser.Scene): void {
  for (const [cle, fichier] of Object.entries(LISTE)) {
    if (!photos.has(cle)) scene.load.image(PHOTO + cle, `${apparence.images.dossier}${fichier}.webp`);
  }
}

// À appeler au début de create() : chaque image arrivée remplace le dessin de même clé.
export function poserImages(scene: Phaser.Scene): void {
  for (const cle of Object.keys(LISTE)) {
    if (!scene.textures.exists(PHOTO + cle)) continue;
    if (scene.textures.exists(cle)) scene.textures.remove(cle);
    scene.textures.renameTexture(PHOTO + cle, cle);
    photos.add(cle);
  }
}

export const enImage = (cle: string): boolean => photos.has(cle);
