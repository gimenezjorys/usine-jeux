import { test } from "node:test";
import assert from "node:assert/strict";
import {
  REPOS, borner, centreDeDepart, creerRepeteur, dansLaZone, decalagePouce, direction4, positionDeRepos, rayonPourEcran, suivre,
  vecteurDeLaManette, vecteurDesTouches, vecteurDuPouce,
} from "../joystick-calcul.ts";

const presque = (a: number, b: number): void => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
const VECTEUR = { zoneMorte: 0.1, saturation: 0.8, courbe: 1 };
const DIRECTION = { entree: 0.3, sortie: 0.2, hysteresisDeg: 12 };

test("la zone morte ne bouge rien, puis la force monte sans saut jusqu'à 1 avant le bord", () => {
  assert.equal(vecteurDuPouce(0, 0, 50, VECTEUR), REPOS);
  assert.equal(vecteurDuPouce(4, 3, 50, VECTEUR), REPOS); // 5 px : dans la zone morte
  presque(vecteurDuPouce(5.001, 0, 50, VECTEUR).force, 0.001 / 35);
  presque(vecteurDuPouce(22.5, 0, 50, VECTEUR).force, 0.5); // à mi-chemin entre 5 et 40
  const fond = vecteurDuPouce(0, -40, 50, VECTEUR);
  assert.deepEqual({ x: Math.abs(fond.x), y: fond.y, force: fond.force }, { x: 0, y: -1, force: 1 });
  assert.equal(vecteurDuPouce(300, 0, 50, VECTEUR).force, 1);
  const diagonale = vecteurDuPouce(30, 30, 50, VECTEUR);
  presque(diagonale.x, diagonale.y);
  presque(Math.hypot(diagonale.x, diagonale.y), diagonale.force);
});

test("la courbe donne de la finesse près du centre", () => {
  presque(vecteurDuPouce(22.5, 0, 50, { ...VECTEUR, courbe: 2 }).force, 0.25);
});

test("le rond suit le pouce qui dépasse, et le pouce dessiné reste dans le rond", () => {
  assert.deepEqual(suivre({ x: 100, y: 100 }, { x: 130, y: 100 }, 50), { x: 100, y: 100 });
  assert.deepEqual(suivre({ x: 100, y: 100 }, { x: 200, y: 100 }, 50), { x: 150, y: 100 });
  assert.deepEqual(decalagePouce(0, 80, 50), { x: 0, y: 50 });
  assert.deepEqual(decalagePouce(10, -20, 50), { x: 10, y: -20 });
});

test("le rond dessiné reste entier dans le cadre sûr", () => {
  const cadre = { gauche: 30, haut: 0, droite: 800, bas: 390 };
  assert.deepEqual(borner({ x: 10, y: 380 }, 50, cadre), { x: 80, y: 340 });
  assert.deepEqual(borner({ x: 300, y: 200 }, 50, cadre), { x: 300, y: 200 });
  assert.deepEqual(borner({ x: 0, y: 0 }, 50, { gauche: 0, haut: 0, droite: 60, bas: 60 }), { x: 30, y: 30 });
});

test("quatre directions : il faut pousser assez, et une direction prise ne tremble pas en diagonale", () => {
  const v = (deg: number, force = 1) => ({ x: Math.cos((deg * Math.PI) / 180) * force, y: Math.sin((deg * Math.PI) / 180) * force, force });
  assert.equal(direction4(v(0), undefined, DIRECTION), "droite");
  assert.equal(direction4(v(90), undefined, DIRECTION), "bas");
  assert.equal(direction4(v(180), undefined, DIRECTION), "gauche");
  assert.equal(direction4(v(-90), undefined, DIRECTION), "haut");
  assert.equal(direction4(v(0, 0.25), undefined, DIRECTION), undefined); // pas assez pour entrer…
  assert.equal(direction4(v(0, 0.25), "droite", DIRECTION), "droite"); // … mais assez pour rester
  assert.equal(direction4(v(0, 0.1), "droite", DIRECTION), undefined);
  assert.equal(direction4(v(50), undefined, DIRECTION), "bas");
  assert.equal(direction4(v(50), "droite", DIRECTION), "droite"); // 50° : la droite tient (45 + 12)
  assert.equal(direction4(v(60), "droite", DIRECTION), "bas");
  assert.equal(direction4(v(-140), "gauche", DIRECTION), "gauche");
  assert.equal(direction4(REPOS, "gauche", DIRECTION), undefined);
});

test("tenir une direction donne une impulsion, puis d'autres de plus en plus vite selon la force", () => {
  const r = creerRepeteur({ premierDelaiMs: 250, intervalleLentMs: 200, intervalleRapideMs: 100 });
  assert.equal(r.avancer(undefined, 0, 0), undefined);
  assert.equal(r.avancer("bas", 1, 1000), "bas");
  assert.equal(r.avancer("bas", 1, 1100), undefined);
  assert.equal(r.avancer("bas", 1, 1250), "bas");
  assert.equal(r.avancer("bas", 1, 1300), undefined);
  assert.equal(r.avancer("bas", 0, 1350), "bas"); // à fond : 100 ms après la précédente
  assert.equal(r.avancer("bas", 0, 1450), undefined);
  assert.equal(r.avancer("bas", 0, 1550), "bas"); // à peine : toutes les 200 ms
  assert.equal(r.dureeTenue(1550), 550);
  assert.equal(r.avancer("gauche", 1, 1560), "gauche"); // changer de direction : tout de suite
  assert.equal(r.dureeTenue(1600), 40);
  assert.equal(r.avancer(undefined, 0, 1600), undefined);
  assert.equal(r.dureeTenue(1700), 0);
  assert.equal(r.avancer("gauche", 1, 1700), "gauche");
});

test("clavier et manette donnent la même commande que le pouce", () => {
  assert.deepEqual(vecteurDesTouches(["ArrowUp"]), { x: 0, y: -1, force: 1 });
  assert.deepEqual(vecteurDesTouches(["KeyA", "KeyD"]), REPOS);
  const diagonale = vecteurDesTouches(["KeyW", "KeyD", "Space"]);
  presque(diagonale.x, Math.SQRT1_2);
  presque(diagonale.y, -Math.SQRT1_2);
  assert.equal(vecteurDeLaManette(0.15, 0.1, 0.2), REPOS);
  presque(vecteurDeLaManette(0.6, 0, 0.2).force, 0.5);
  assert.equal(vecteurDeLaManette(-1, 0, 0.2).x, -1);
});

test("la taille suit l'écran, la zone et le repos sont du côté du pouce", () => {
  const taille = { partEcran: 0.15, minPx: 46, maxPx: 84 };
  presque(rayonPourEcran(844, 390, taille), 58.5);
  assert.equal(rayonPourEcran(568, 260, taille), 46);
  assert.equal(rayonPourEcran(2048, 1536, taille), 84);
  const zone = { largeur: 0.4, hauteur: 2 / 3 };
  assert.equal(dansLaZone({ x: 100, y: 300 }, 844, 390, zone, false), true);
  assert.equal(dansLaZone({ x: 100, y: 100 }, 844, 390, zone, false), false); // trop haut
  assert.equal(dansLaZone({ x: 600, y: 300 }, 844, 390, zone, false), false);
  assert.equal(dansLaZone({ x: 600, y: 300 }, 844, 390, zone, true), true); // gaucher : à droite
  assert.deepEqual(positionDeRepos({ gauche: 40, haut: 0, droite: 844, bas: 390 }, 50, false), { x: 115, y: 315 });
});

test("un pouce posé contre le bord : le centre glisse vers le rond, sans faire bouger, et aller vers le bord reste facile", () => {
  const cadre = { gauche: 0, haut: 0, droite: 844, bas: 390 };
  const pouce = { x: 20, y: 250 };
  const centre = centreDeDepart(pouce, borner(pouce, 58, cadre), 58 * 0.22);
  presque(centre.x, 20 + 58 * 0.22);
  presque(centre.y, 250);
  assert.equal(vecteurDuPouce(pouce.x - centre.x, 0, 58, VECTEUR).force < DIRECTION.entree, true); // poser ne bouge pas
  const versLeBord = vecteurDuPouce(pouce.x - 8 - centre.x, 0, 58, VECTEUR); // 8 px de glissé vers le bord
  assert.equal(direction4(versLeBord, undefined, DIRECTION), "gauche");
  assert.deepEqual(centreDeDepart({ x: 300, y: 200 }, { x: 300, y: 200 }, 10), { x: 300, y: 200 }); // loin du bord : inchangé
});
