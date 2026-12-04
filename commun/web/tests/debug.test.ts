import { test } from "node:test";
import assert from "node:assert/strict";
import { creerHorloge, avancer } from "../../coeur/index.ts";
import { creerDebug, installer } from "../debug.ts";

test("la vitesse du panneau accélère l'horloge, une valeur absurde est refusée", () => {
  const horloge = creerHorloge();
  const debug = creerDebug(horloge, "local");
  debug.vitesse(60);
  assert.equal(avancer(horloge, 1), 60);
  debug.vitesse(0);
  debug.vitesse(Number.NaN);
  assert.equal(horloge.vitesse, 60);
});

test("une absence recule la sauvegarde, seulement si le jeu a branché ses liens", () => {
  const debug = creerDebug(creerHorloge(), "local");
  assert.equal(debug.absence(7200), false);
  const reculs: number[] = [];
  debug.relier({ lirePartie: () => ({}), reculerSauvegarde: (s) => { reculs.push(s); } });
  assert.equal(debug.absence(7200), true);
  assert.equal(debug.absence(-5), false);
  assert.deepEqual(reculs, [7200]);
});

test("window.__usine donne une copie de la partie : la modifier ne change pas le jeu", () => {
  const horloge = creerHorloge();
  const debug = creerDebug(horloge, "local");
  const cible: { __usine?: typeof debug.usine } = {};
  installer(cible, debug);
  const usine = cible.__usine;
  assert.ok(usine);
  assert.equal(usine.relie, false);
  assert.equal(usine.partie, undefined);
  const partie = { pieces: 5, sac: { charbon: 2 } };
  debug.relier({ lirePartie: () => partie, reculerSauvegarde: () => {} });
  horloge.secondes = 12;
  horloge.enPause = true;
  assert.deepEqual(usine.partie, partie);
  (usine.partie as typeof partie).pieces = 999;
  assert.equal(partie.pieces, 5);
  assert.deepEqual(usine.horloge, { secondes: 12, vitesse: 1, enPause: true });
  assert.equal(usine.portail, "local");
});

test("les essais du jeu : listés une fois branchés, un nom inconnu ne lance rien", () => {
  const debug = creerDebug(creerHorloge(), "local");
  assert.deepEqual(debug.essais(), []);
  let lances = 0;
  debug.relier({ lirePartie: () => ({}), reculerSauvegarde: () => {}, essais: { pepite: () => { lances++; } } });
  assert.deepEqual(debug.essais(), ["pepite"]);
  assert.equal(debug.essayer("pepite"), true);
  assert.equal(debug.essayer("rien"), false);
  assert.equal(lances, 1);
});
