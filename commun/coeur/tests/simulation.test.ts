// Joue 10 minutes simulées de la boucle d'exemple, comme un joueur simple, et vérifie que rien ne dérape.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  creerHorloge, avancer, creerEtat, collecter, geste, vendreTout, coutAmelioration, ameliorer,
  prochaineZone, debloquer, sauvegarder, migrer, charger, calculerHorsLigne, encaisser,
} from "../index.ts";
import type { Etat, Equilibrage } from "../index.ts";
import { exemple } from "./exemple.ts";

function toutEstSain(e: Etat, eq: Equilibrage): void {
  const s = sauvegarder(e, eq, 0);
  for (const n of [...Object.values(s.stock), ...Object.values(s.niveaux)]) {
    assert.ok(Number.isFinite(n) && n >= 0, `valeur fausse : ${n}`);
  }
}

// Achète l'amélioration la moins chère qu'on peut payer, sinon la zone suivante.
function acheter(e: Etat, eq: Equilibrage): void {
  let moinsChere: string | undefined;
  let prix = Infinity;
  for (const objet of eq.objets) {
    const cout = coutAmelioration(e, eq, objet.id);
    if (cout !== undefined && cout < prix && e.zones.includes(objet.zone)) { prix = cout; moinsChere = objet.id; }
  }
  const zone = prochaineZone(e, eq);
  if (zone !== undefined && debloquer(e, eq, zone.id)) return;
  if (moinsChere !== undefined) ameliorer(e, eq, moinsChere);
}

test("10 minutes simulées sans valeur négative ni NaN", () => {
  const eq = exemple();
  const horloge = creerHorloge();
  const e = creerEtat(eq);
  const pas = 0.1;
  for (let i = 1; i <= 6000; i++) {
    collecter(e, eq, avancer(horloge, pas));
    if (i % 3 === 0) { geste(e, eq, "hache"); geste(e, eq, "pioche"); }
    if (i % 50 === 0) { vendreTout(e, eq); acheter(e, eq); }
    toutEstSain(e, eq);
  }
  assert.ok(Math.abs(horloge.secondes - 600) < 1e-6);
  assert.ok(e.zones.includes("carriere"), "la deuxième zone est débloquée");
  assert.ok(e.niveaux["scierie"]! > 0 && e.niveaux["foreuse"]! > 0, "le joueur a amélioré ses objets");

  // Il revient après 3 heures : la partie s'ouvre et l'absence rapporte, sans dépasser le plafond.
  const relue = migrer(JSON.parse(JSON.stringify(sauvegarder(e, eq, 600))));
  assert.ok(relue !== undefined);
  const retour = charger(relue, eq);
  encaisser(retour.stock, calculerHorsLigne(retour, eq, 3 * 3600));
  toutEstSain(retour, eq);
});
