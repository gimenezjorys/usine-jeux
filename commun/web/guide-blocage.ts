// Le mode obligatoire du guide : pendant une étape, seul ce que montre le halo (et la boîte du guide) répond au doigt.
// Tout toucher qui commence ailleurs est arrêté avant le jeu, canvas et joystick HTML compris (écoute en capture sur
// window). Un geste commencé dans le trou va jusqu'au bout, même si le doigt en sort. Le clavier n'est pas bloqué.
import type { Rect } from "./guide-calcul.ts";
import reglages from "./reglages.json" with { type: "json" };

// Les zones permises, en coordonnées du jeu (1280 x 720) ; undefined : rien n'est bloqué.
export type ZonesPermises = () => Rect[] | undefined;

const DEBUTS = ["pointerdown", "touchstart", "mousedown"];
const SUITES = ["pointermove", "pointerup", "pointercancel", "touchmove", "touchend", "touchcancel", "mousemove", "mouseup", "click"];

// Le blocage en cours (un seul à la fois) : le joystick, qui écoute avant le guide, le consulte lui-même.
let courant: ((x: number, y: number) => boolean) | undefined;

// Vrai si un toucher qui commence en (x, y), coordonnées de la page, est refusé par le guide.
export function toucherRefuse(x: number, y: number): boolean {
  return courant !== undefined && !courant(x, y);
}

export function brancherBlocage(canvas: HTMLCanvasElement, zones: ZonesPermises): () => void {
  const bloques = new Set<string>(); // les gestes commencés hors des zones : toute leur suite est arrêtée

  const dedans = (x: number, y: number): boolean => {
    const permises = zones();
    if (permises === undefined) return true;
    const b = canvas.getBoundingClientRect();
    const gx = ((x - b.left) * reglages.largeur) / b.width;
    const gy = ((y - b.top) * reglages.hauteur) / b.height;
    return permises.some((r) => gx >= r.x && gx <= r.x + r.largeur && gy >= r.y && gy <= r.y + r.hauteur);
  };
  const arreter = (e: Event): void => {
    e.stopImmediatePropagation();
    if (e.cancelable) e.preventDefault();
  };
  const surDebut = (e: Event): void => {
    const geste = gesteDe(e);
    if (dedans(geste.x, geste.y)) bloques.delete(geste.id);
    else {
      bloques.add(geste.id);
      arreter(e);
    }
  };
  const surSuite = (e: Event): void => {
    const id = gesteDe(e).id;
    if (!bloques.has(id)) return;
    arreter(e); // le geste suivant décide à nouveau (surDebut)
  };

  courant = dedans;
  const options = { capture: true, passive: false };
  DEBUTS.forEach((nom) => window.addEventListener(nom, surDebut, options));
  SUITES.forEach((nom) => window.addEventListener(nom, surSuite, options));
  return () => {
    if (courant === dedans) courant = undefined;
    DEBUTS.forEach((nom) => window.removeEventListener(nom, surDebut, options));
    SUITES.forEach((nom) => window.removeEventListener(nom, surSuite, options));
  };
}

// Qui fait le geste (un doigt, un pointeur, la souris) et où il est ; chaque famille d'événements a son propre id.
function gesteDe(e: Event): { id: string; x: number; y: number } {
  if (typeof TouchEvent !== "undefined" && e instanceof TouchEvent) {
    const t = e.changedTouches[0];
    return { id: `doigt${t?.identifier ?? 0}`, x: t?.clientX ?? 0, y: t?.clientY ?? 0 };
  }
  if (typeof PointerEvent !== "undefined" && e instanceof PointerEvent) return { id: `pointeur${e.pointerId}`, x: e.clientX, y: e.clientY };
  const m = e as MouseEvent;
  return { id: "souris", x: m.clientX, y: m.clientY };
}
