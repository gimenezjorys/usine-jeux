// Les calculs du joystick, sans écran ni navigateur : testés par node --test (tests/joystick.test.ts).
// Repris du joystick de Fort Boutique (Jeu du Royaume, src/socle/rendu/joystick.js) et du joystick dynamique
// de Roblox (DynamicThumbstick) : zone morte remise à l'échelle, vitesse pleine avant le bord, rond qui suit le pouce.
// L'affichage et les doigts sont dans joystick.ts ; les chiffres dans reglages.json, clé joystick.

export interface Point {
  x: number;
  y: number;
}

// La commande : x et y entre -1 et 1 (y vers le bas, comme l'écran), force = sa longueur (0 à l'arrêt, 1 à fond).
export interface Vecteur {
  x: number;
  y: number;
  force: number;
}

export type Direction4 = "gauche" | "droite" | "haut" | "bas";

// Le cadre sûr de l'écran, en px : sans les encoches ni les coins arrondis.
export interface Cadre {
  gauche: number;
  haut: number;
  droite: number;
  bas: number;
}

export const REPOS: Vecteur = { x: 0, y: 0, force: 0 };

const borne = (valeur: number, min: number, max: number): number => Math.min(max, Math.max(min, valeur));

// ---- Le pouce devient une commande ----

export interface ReglagesVecteur {
  zoneMorte: number; // part du rayon où rien ne bouge (le pouce qui tremble ne fait pas bouger le personnage)
  saturation: number; // part du rayon où la force atteint 1 : pas besoin d'aller jusqu'au bord
  courbe: number; // 1 : force proportionnelle ; plus grand : plus de finesse près du centre
}

// Le pouce est à (dx, dy) px du centre. La zone morte est remise à l'échelle : la force part de 0 à son bord,
// sans saut, et vaut 1 dès la saturation. La direction, elle, reste exacte.
export function vecteurDuPouce(dx: number, dy: number, rayon: number, r: ReglagesVecteur): Vecteur {
  const distance = Math.hypot(dx, dy);
  const morte = rayon * r.zoneMorte;
  const pleine = rayon * r.saturation;
  if (distance <= morte || pleine <= morte) return REPOS;
  const force = borne((distance - morte) / (pleine - morte), 0, 1) ** r.courbe;
  return { x: (dx / distance) * force, y: (dy / distance) * force, force };
}

// Le pouce part au-delà du rond : le centre le suit, collé à distance d'un rayon. Revenir en arrière
// répond alors tout de suite, sans avoir à ramener le pouce de l'autre côté de l'écran.
export function suivre(centre: Point, pouce: Point, rayon: number): Point {
  const dx = pouce.x - centre.x;
  const dy = pouce.y - centre.y;
  const distance = Math.hypot(dx, dy);
  if (distance <= rayon) return centre;
  const k = (distance - rayon) / distance;
  return { x: centre.x + dx * k, y: centre.y + dy * k };
}

// Où dessiner le pouce par rapport au centre : sous le doigt, sans sortir du rond.
export function decalagePouce(dx: number, dy: number, rayon: number): Point {
  const distance = Math.hypot(dx, dy);
  if (distance <= rayon) return { x: dx, y: dy };
  return { x: (dx / distance) * rayon, y: (dy / distance) * rayon };
}

// Le rond dessiné reste entier dans le cadre sûr, même quand le pouce se pose contre le bord ou l'encoche.
export function borner(point: Point, marge: number, cadre: Cadre): Point {
  const dans = (v: number, min: number, max: number): number => (min > max ? (min + max) / 2 : borne(v, min, max));
  return {
    x: dans(point.x, cadre.gauche + marge, cadre.droite - marge),
    y: dans(point.y, cadre.haut + marge, cadre.bas - marge),
  };
}

// Le centre de la commande quand le pouce se pose contre un bord : il glisse vers le rond dessiné, d'au plus
// distanceMax. Sans cela, un pouce posé à 20 px du bord gauche devait glisser jusqu'au bord pour aller à gauche
// (et le geste « retour » du téléphone avalait le doigt). distanceMax reste sous le seuil d'une direction :
// poser le pouce ne fait jamais bouger, un petit glissé vers le bord suffit.
export function centreDeDepart(pouce: Point, dessine: Point, distanceMax: number): Point {
  const dx = dessine.x - pouce.x;
  const dy = dessine.y - pouce.y;
  const distance = Math.hypot(dx, dy);
  if (distance <= distanceMax) return dessine;
  return { x: pouce.x + (dx / distance) * distanceMax, y: pouce.y + (dy / distance) * distanceMax };
}

// ---- Quatre directions, pour les jeux en cases ----

export interface ReglagesDirection {
  entree: number; // force pour prendre une direction
  sortie: number; // force sous laquelle on la lâche (plus petite : pas de clignotement au bord de la zone morte)
  hysteresisDeg: number; // une direction prise tient jusqu'à 45° + ceci : la diagonale ne fait pas trembler
}

const AXES: Record<Direction4, number> = { droite: 0, bas: 90, gauche: 180, haut: -90 }; // en degrés, y vers le bas

function ecartAngle(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

// La direction de la commande calée sur 4 axes. « avant » est celle d'avant : elle tient tant qu'elle reste proche.
export function direction4(v: Vecteur, avant: Direction4 | undefined, r: ReglagesDirection): Direction4 | undefined {
  if (v.force < (avant ? r.sortie : r.entree) || v.force === 0) return undefined;
  const angle = (Math.atan2(v.y, v.x) * 180) / Math.PI;
  if (avant && ecartAngle(angle, AXES[avant]) <= 45 + r.hysteresisDeg) return avant;
  let meilleure: Direction4 = "droite";
  for (const nom of Object.keys(AXES) as Direction4[]) {
    if (ecartAngle(angle, AXES[nom]) < ecartAngle(angle, AXES[meilleure])) meilleure = nom;
  }
  return meilleure;
}

// L'angle (en degrés, 0 vers la droite, sens des aiguilles d'une montre) d'une direction.
export function angleDe(direction: Direction4): number {
  return AXES[direction];
}

// ---- Tenir une direction : des impulsions, comme une touche gardée enfoncée ----

export interface ReglagesRepetition {
  premierDelaiMs: number; // une impulsion tout de suite, la suivante après ce délai
  intervalleLentMs: number; // puis une toutes les … quand le pouce pousse à peine
  intervalleRapideMs: number; // … et quand il pousse à fond
}

export interface Repeteur {
  // La direction tenue à cet instant : renvoie la direction quand c'est le moment d'une impulsion, sinon undefined.
  avancer(direction: Direction4 | undefined, force: number, maintenantMs: number): Direction4 | undefined;
  dureeTenue(maintenantMs: number): number; // depuis combien de ms la direction actuelle est tenue (0 sans direction)
}

export function creerRepeteur(r: ReglagesRepetition): Repeteur {
  let courante: Direction4 | undefined;
  let debut = 0;
  let prochaine = 0;
  const intervalle = (force: number): number => r.intervalleLentMs - (r.intervalleLentMs - r.intervalleRapideMs) * borne(force, 0, 1);
  return {
    avancer(direction, force, maintenantMs) {
      if (direction !== courante) {
        courante = direction;
        debut = maintenantMs;
        prochaine = maintenantMs + r.premierDelaiMs;
        return direction;
      }
      if (direction === undefined || maintenantMs < prochaine) return undefined;
      prochaine = maintenantMs + intervalle(force);
      return direction;
    },
    dureeTenue(maintenantMs) {
      return courante === undefined ? 0 : maintenantMs - debut;
    },
  };
}

// ---- Clavier et manette ----

// Les touches par leur place sur le clavier (code) : ZQSD sur un clavier français, WASD ailleurs, et les flèches.
export const TOUCHES: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 },
  KeyA: { x: -1, y: 0 }, KeyD: { x: 1, y: 0 }, KeyW: { x: 0, y: -1 }, KeyS: { x: 0, y: 1 },
};

// Les touches tenues font une commande à fond, diagonales comprises (gauche + droite s'annulent).
export function vecteurDesTouches(codes: Iterable<string>): Vecteur {
  let x = 0;
  let y = 0;
  for (const code of codes) {
    const t = TOUCHES[code];
    if (t) { x += t.x; y += t.y; }
  }
  const longueur = Math.hypot(x, y);
  return longueur ? { x: x / longueur, y: y / longueur, force: 1 } : REPOS;
}

// Le stick gauche d'une manette (axes entre -1 et 1), avec une zone morte ronde remise à l'échelle.
export function vecteurDeLaManette(axeX: number, axeY: number, zoneMorte: number): Vecteur {
  const distance = Math.hypot(axeX, axeY);
  if (distance <= zoneMorte || zoneMorte >= 1) return REPOS;
  const force = borne((distance - zoneMorte) / (1 - zoneMorte), 0, 1);
  return { x: (axeX / distance) * force, y: (axeY / distance) * force, force };
}

// ---- Taille et place ----

export interface ReglagesTaille {
  partEcran: number; // le rayon : une part du petit côté de l'écran…
  minPx: number; // … jamais plus petit que le pouce d'un enfant…
  maxPx: number; // … ni énorme sur une tablette
}

// Le rayon du rond en px CSS (Roblox fait pareil : son joystick grandit avec l'écran).
export function rayonPourEcran(largeur: number, hauteur: number, r: ReglagesTaille): number {
  return borne(Math.min(largeur, hauteur) * r.partEcran, r.minPx, r.maxPx);
}

export interface ReglagesZone {
  largeur: number; // part de la largeur, du côté du pouce
  hauteur: number; // part de la hauteur, depuis le bas
}

// La zone où le joystick s'ouvre quand le jeu n'en donne pas : en bas, du côté du pouce (Roblox : 40 % x 2/3).
export function dansLaZone(point: Point, largeur: number, hauteur: number, z: ReglagesZone, gaucher: boolean): boolean {
  const cote = gaucher ? point.x >= largeur * (1 - z.largeur) : point.x <= largeur * z.largeur;
  return cote && point.y >= hauteur * (1 - z.hauteur);
}

// Où dort le rond fantôme avant le premier toucher : en bas, du côté du pouce, entier dans le cadre sûr.
export function positionDeRepos(cadre: Cadre, rayon: number, gaucher: boolean): Point {
  const ecart = rayon * 1.5;
  return { x: gaucher ? cadre.droite - ecart : cadre.gauche + ecart, y: cadre.bas - ecart };
}
