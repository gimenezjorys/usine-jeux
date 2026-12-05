// Le joystick à l'écran, pour guider un personnage au pouce, téléphone tenu en largeur.
// Repris de Fort Boutique (Jeu du Royaume, src/socle/rendu/joystick.js) et refait sur le joystick dynamique de Roblox :
// - un pouce posé dans sa zone (bandes noires du côté compris) fait apparaître le rond sous lui, tout de suite ;
// - glisser donne la direction et la force ; au-delà du rond, le rond suit le pouce ; lâcher arrête, le pouce revient ;
// - le rond dessiné reste entier à l'écran (encoche comprise), et un pouce posé contre le bord va quand même vers ce bord ; une flèche lumineuse montre où l'on va ;
// - avant le premier toucher, un rond fantôme respire à sa place de repos pour montrer où poser le pouce ;
// - un seul doigt le tient : les autres doigts jouent ailleurs (les boutons de droite) ;
// - aussi : flèches et ZQSD/WASD, stick gauche et croix d'une manette, petite vibration sur Android.
// Dessiné en HTML par-dessus le jeu, il ne prend jamais un toucher au jeu : la scène dit où il s'ouvre (peutDemarrer).
// Les calculs sont dans joystick-calcul.ts (testés) ; les chiffres dans reglages.json, clé joystick.
//
// Dans une scène Phaser :
//   this.joystick = creerJoystick({ peutDemarrer: (point) => …, quatreDirections: true });
//   this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.joystick.fermer());
//   dans update() : const c = this.joystick.lire();  // c.x, c.y, c.force (0 à 1), c.direction (4 directions)
import "./joystick.css";
import { toucherRefuse } from "./guide-blocage.ts";
import reglages from "./reglages.json" with { type: "json" };
import {
  REPOS, TOUCHES, angleDe, borner, centreDeDepart, dansLaZone, decalagePouce, direction4, positionDeRepos, rayonPourEcran, suivre,
  vecteurDeLaManette, vecteurDesTouches, vecteurDuPouce,
} from "./joystick-calcul.ts";
import type { Cadre, Direction4, Point, Vecteur } from "./joystick-calcul.ts";

export type { Direction4, Point, Vecteur } from "./joystick-calcul.ts";

const R = reglages.joystick;
// La croix d'une manette au format standard : numéro du bouton, touche du clavier qu'elle imite.
const CROIX: [number, string][] = [[12, "ArrowUp"], [13, "ArrowDown"], [14, "ArrowLeft"], [15, "ArrowRight"]];
// Le rond en SVG : l'anneau, son creux, les 4 chevrons, l'arc lumineux (tourné vers la direction).
const DESSIN = `<svg class="joystick-dessin" viewBox="-100 -100 200 200">
<circle class="joystick-anneau" r="90"/><circle class="joystick-creux" r="60"/>
<g class="joystick-fleches"><path data-d="haut" d="M-12 -67 0 -79 12 -67"/><path data-d="bas" d="M-12 67 0 79 12 67"/>
<path data-d="gauche" d="M-67 -12 -79 0 -67 12"/><path data-d="droite" d="M67 -12 79 0 67 12"/></g>
<g class="joystick-arc" opacity="0"><path d="M73.7 -51.6A90 90 0 0 1 73.7 51.6"/></g></svg>`;

export interface Commande extends Vecteur {
  direction: Direction4 | undefined; // calée sur 4 directions, sans trembler en diagonale
  source: "doigt" | "manette" | "clavier" | undefined;
}

export interface Couleurs {
  fond?: string; // l'intérieur du rond
  bord?: string; // l'anneau et les chevrons
  pouce?: string;
  accent?: string; // l'arc et le chevron de la direction prise
}

export interface OptionsJoystick {
  peutDemarrer?: (point: Point) => boolean; // en px CSS de la fenêtre ; par défaut, la zone de reglages.json
  repos?: () => Point | undefined; // la place du fantôme en px CSS ; par défaut, en bas du côté du pouce
  gaucher?: boolean; // la zone et le repos par défaut passent à droite
  quatreDirections?: boolean; // la flèche se cale sur 4 directions (jeux en cases)
  clavier?: boolean; // flèches et ZQSD/WASD (oui par défaut)
  manette?: boolean; // stick gauche et croix (oui par défaut)
  souris?: boolean; // la souris l'ouvre aussi (non par défaut, comme sur Roblox)
  fantome?: boolean; // le rond de repos avant le premier toucher, sur écran tactile (oui par défaut)
  tactile?: boolean; // écran tactile, dit par le portail (contexte.tactile) ; sinon deviné ici
  couleurs?: Couleurs;
}

export interface Joystick {
  lire(): Commande; // à chaque image : le doigt d'abord, puis la manette, puis le clavier
  tenu(): boolean; // un doigt le tient
  activer(oui: boolean): void; // non : caché et lâché (boutique ouverte, pub, écran titre)
  relacher(): void;
  fermer(): void;
}

interface Rond {
  rond: HTMLDivElement;
  pouce: HTMLDivElement;
  arc: SVGGElement;
}

function creerRond(classe: string): Rond {
  const rond = document.createElement("div");
  rond.className = classe;
  const corps = document.createElement("div");
  corps.className = "joystick-corps";
  corps.innerHTML = DESSIN;
  const pouce = document.createElement("div");
  pouce.className = "joystick-pouce";
  corps.append(pouce);
  rond.append(corps);
  return { rond, pouce, arc: corps.querySelector(".joystick-arc") as SVGGElement };
}

// Une vibration très courte, seulement après un premier toucher (sinon le navigateur proteste) et là où elle existe.
function vibrer(ms: number): void {
  if (!R.vibration.actif || ms <= 0 || typeof navigator.vibrate !== "function") return;
  if (navigator.userActivation?.hasBeenActive !== true) return;
  try {
    navigator.vibrate(ms);
  } catch {
    // refusée dans le cadre d'un portail : tant pis
  }
}

// Change le transform d'un élément seulement s'il a bougé (pas de travail inutile à chaque image).
function deplacer(element: HTMLElement, x: number, y: number): void {
  const valeur = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  if (element.style.transform !== valeur) element.style.transform = valeur;
}

export function creerJoystick(options: OptionsJoystick = {}): Joystick {
  const o = { clavier: true, manette: true, souris: false, fantome: true, quatreDirections: false, gaucher: false, ...options };
  const racine = document.createElement("div");
  racine.className = "joystick";
  racine.setAttribute("aria-hidden", "true");
  for (const [nom, valeur] of Object.entries(o.couleurs ?? {})) racine.style.setProperty(`--joystick-${nom}`, valeur);
  const sonde = document.createElement("div"); // ses marges valent les zones sûres (encoche, coins)
  sonde.className = "joystick-sonde";
  const base = creerRond("joystick-base");
  const fantome = creerRond("joystick-fantome");
  racine.append(sonde, fantome.rond, base.rond);
  document.body.append(racine);

  const tactile = o.tactile ?? (matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0);
  const touches = new Set<string>();
  let rayon = 0;
  let cadre: Cadre = { gauche: 0, haut: 0, droite: innerWidth, bas: innerHeight };
  let doigt: { id: number; centre: Point } | undefined;
  let commande: Vecteur = REPOS;
  let direction: Direction4 | undefined;
  let actif = true;
  let fantomeVu = !o.fantome || !tactile;
  let image = 0;
  let minuteur = 0;

  const placer = (element: HTMLElement, centre: Point): void => deplacer(element, centre.x - rayon, centre.y - rayon);

  const montrerFantome = (): void => {
    const visible = actif && !fantomeVu && doigt === undefined;
    fantome.rond.classList.toggle("visible", visible);
    if (visible) placer(fantome.rond, borner(o.repos?.() ?? positionDeRepos(cadre, rayon, o.gaucher), rayon, cadre));
  };

  const mesurer = (): void => {
    const s = getComputedStyle(sonde);
    const px = (valeur: string): number => parseFloat(valeur) || 0;
    cadre = { gauche: px(s.paddingLeft), haut: px(s.paddingTop), droite: innerWidth - px(s.paddingRight), bas: innerHeight - px(s.paddingBottom) };
    rayon = rayonPourEcran(innerWidth, innerHeight, R.taille);
    racine.style.setProperty("--rayon", `${rayon}px`);
    racine.style.setProperty("--pouce", `${rayon * R.taille.partPouce}px`);
    montrerFantome();
  };

  // Le rond est dessiné entier à l'écran ; le pouce, à sa place par rapport au point de départ ; l'arc vers la direction.
  const dessiner = (pouce: Point): void => {
    if (!doigt) return;
    placer(base.rond, borner(doigt.centre, rayon, cadre));
    const d = decalagePouce(pouce.x - doigt.centre.x, pouce.y - doigt.centre.y, rayon);
    deplacer(base.pouce, d.x, d.y);
    const angle = o.quatreDirections
      ? direction && angleDe(direction)
      : commande.force > 0 ? (Math.atan2(commande.y, commande.x) * 180) / Math.PI : undefined;
    base.arc.setAttribute("opacity", angle === undefined ? "0" : o.quatreDirections ? "1" : (0.35 + 0.65 * commande.force).toFixed(2));
    if (angle !== undefined) base.arc.setAttribute("transform", `rotate(${angle.toFixed(1)})`);
    base.rond.dataset.direction = (o.quatreDirections && direction) || "";
  };

  const relacher = (): void => {
    if (doigt) {
      base.rond.classList.remove("visible");
      deplacer(base.pouce, 0, 0); // le pouce revient au centre en ressort (joystick.css) pendant que le rond s'efface
      base.arc.setAttribute("opacity", "0");
      base.rond.dataset.direction = "";
    }
    doigt = undefined;
    commande = REPOS;
    direction = undefined;
    montrerFantome();
  };

  const accepte = (e: PointerEvent): boolean =>
    e.pointerType === "touch" || e.pointerType === "pen" || (o.souris && e.pointerType === "mouse" && e.button === 0);
  const dansSaZone = (p: Point): boolean =>
    o.peutDemarrer ? o.peutDemarrer(p) : dansLaZone(p, innerWidth, innerHeight, R.zone, o.gaucher);

  const surAppui = (e: PointerEvent): void => {
    const p = { x: e.clientX, y: e.clientY };
    if (!actif || doigt || !accepte(e) || !dansSaZone(p) || toucherRefuse(p.x, p.y)) return; // le guide peut le refuser
    doigt = { id: e.pointerId, centre: centreDeDepart(p, borner(p, rayon, cadre), rayon * R.departBord) };
    commande = REPOS;
    direction = undefined;
    fantomeVu = true;
    montrerFantome();
    base.rond.classList.add("visible");
    dessiner(p);
    vibrer(R.vibration.appuiMs);
  };

  const surMouvement = (e: PointerEvent): void => {
    if (!doigt || e.pointerId !== doigt.id) return;
    const p = { x: e.clientX, y: e.clientY };
    if (R.suivre) doigt.centre = suivre(doigt.centre, p, rayon);
    commande = vecteurDuPouce(p.x - doigt.centre.x, p.y - doigt.centre.y, rayon, R.vecteur);
    const avant = direction;
    direction = direction4(commande, direction, R.direction);
    if (o.quatreDirections && direction && direction !== avant) vibrer(R.vibration.directionMs);
    dessiner(p);
  };

  const surLacher = (e: PointerEvent): void => {
    if (doigt && e.pointerId === doigt.id) relacher();
  };
  const surTouche = (e: KeyboardEvent): void => {
    if (!o.clavier || !TOUCHES[e.code]) return;
    if (e.type === "keydown") touches.add(e.code);
    else touches.delete(e.code);
  };
  const toutLacher = (): void => {
    touches.clear();
    relacher();
  };
  const surVisibilite = (): void => {
    if (document.hidden) toutLacher();
  };
  // Écran tourné ou redimensionné : on lâche, on remesure après la mise en page (et une fois encore, iOS est lent).
  const surTaille = (): void => {
    relacher();
    cancelAnimationFrame(image);
    clearTimeout(minuteur);
    image = requestAnimationFrame(mesurer);
    minuteur = window.setTimeout(mesurer, 300);
  };

  const lireManette = (): Vecteur => {
    if (!o.manette || typeof navigator.getGamepads !== "function") return REPOS;
    let manettes: (Gamepad | null)[];
    try {
      manettes = navigator.getGamepads();
    } catch {
      return REPOS; // refusée dans le cadre d'un portail
    }
    for (const m of manettes) {
      if (!m) continue;
      const stick = vecteurDeLaManette(m.axes[0] ?? 0, m.axes[1] ?? 0, R.manette.zoneMorte);
      if (stick.force > 0) return stick;
      const croix = CROIX.filter(([i]) => m.buttons[i]?.pressed).map(([, code]) => code);
      if (croix.length > 0) return vecteurDesTouches(croix);
    }
    return REPOS;
  };

  // Écouté sur toute la fenêtre, avant le jeu, sans jamais bloquer : le jeu reçoit aussi chaque toucher.
  const ecoute = { capture: true, passive: true };
  const ecoutes: [EventTarget, string, EventListener, AddEventListenerOptions?][] = [
    [window, "pointerdown", surAppui as EventListener, ecoute],
    [window, "pointermove", surMouvement as EventListener, ecoute],
    [window, "pointerup", surLacher as EventListener, ecoute],
    [window, "pointercancel", surLacher as EventListener, ecoute],
    [window, "keydown", surTouche as EventListener],
    [window, "keyup", surTouche as EventListener],
    [window, "blur", toutLacher],
    [window, "resize", surTaille],
    [window, "orientationchange", surTaille],
    [document, "visibilitychange", surVisibilite],
  ];
  const brancher = (oui: boolean): void => {
    for (const [cible, nom, f, opt] of ecoutes) {
      if (oui) cible.addEventListener(nom, f, opt);
      else cible.removeEventListener(nom, f, opt);
    }
  };
  brancher(true);
  mesurer();

  return {
    lire() {
      if (!actif) return { ...REPOS, direction: undefined, source: undefined };
      if (doigt) return { ...commande, direction, source: "doigt" };
      const manette = lireManette();
      const clavier = o.clavier && manette.force === 0 ? vecteurDesTouches(touches) : REPOS;
      const v = manette.force > 0 ? manette : clavier;
      direction = direction4(v, direction, R.direction);
      return { ...v, direction, source: manette.force > 0 ? "manette" : clavier.force > 0 ? "clavier" : undefined };
    },
    tenu: () => doigt !== undefined,
    activer(oui) {
      if (oui === actif) return;
      actif = oui;
      if (!oui) toutLacher();
      montrerFantome();
    },
    relacher,
    fermer() {
      brancher(false);
      cancelAnimationFrame(image);
      clearTimeout(minuteur);
      racine.remove();
    },
  };
}

// Un point de la fenêtre (px CSS) en coordonnées du jeu, et l'inverse : la toile est mise à l'échelle et centrée
// (bandes noires sur les écrans plus larges), le point peut donc tomber hors du jeu (x < 0 dans la bande de gauche).
export function versLeJeu(toile: HTMLCanvasElement, largeur: number, hauteur: number, point: Point): Point {
  const r = toile.getBoundingClientRect();
  return { x: ((point.x - r.left) * largeur) / r.width, y: ((point.y - r.top) * hauteur) / r.height };
}

export function versLaFenetre(toile: HTMLCanvasElement, largeur: number, hauteur: number, point: Point): Point {
  const r = toile.getBoundingClientRect();
  return { x: r.left + (point.x * r.width) / largeur, y: r.top + (point.y * r.height) / hauteur };
}
