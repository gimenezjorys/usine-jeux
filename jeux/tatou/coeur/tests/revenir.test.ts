import { test } from "node:test";
import assert from "node:assert/strict";
import { quantite } from "../../../../commun/coeur/index.ts";
import {
  creerPartie, sauvegarderPartie, chargerPartie, etatCase, coucheDe, coffreEnterre, prixDeVente, albumDe, bonusAlbum,
  defisDuJour, reclamerDefi, reclamerCoffreDore, toucher, avancerTemps, remonter, redescendre, allerAuMarchand, vendreSac, sacPlein,
  VERSION_TATOU,
} from "../index.ts";
import type { SauvegardeTatouBrute, Partie, EquilibrageTatou } from "../index.ts";
import { noterTrouvaille, suivreRecord } from "../revenir.ts";
import { casserCase } from "../creuser.ts";
import { equilibrage } from "./outils.ts";

function pieces(p: Partie, eq: EquilibrageTatou): number {
  return quantite(p.etat.stock, eq.monnaie);
}

// 5 minutes de jeu simple : 3 touchers par seconde en serpentin, vendre quand le sac est plein, réclamer les défis.
function cinqMinutes(p: Partie, eq: EquilibrageTatou, jour: number): void {
  for (let i = 0; i < 900; i++) {
    avancerTemps(p, eq, 1 / 3);
    if (p.lieu === "fond" && p.y < 0 && p.retour >= 0) allerAuMarchand(p); // en haut : il marche au marchand
    if (p.lieu === "surface") {
      vendreSac(p, eq, jour);
      for (const d of defisDuJour(p, eq, jour)) reclamerDefi(p, eq, jour, d.id);
      reclamerCoffreDore(p, eq, jour);
      redescendre(p, eq);
    } else if (p.lieu === "fond") {
      if (sacPlein(p, eq)) remonter(p, eq);
      else toucher(p, eq, i % 5 === 0 ? "bas" : i % 40 < 20 ? "gauche" : "droite", jour);
    }
  }
}

function relire(p: Partie, eq: EquilibrageTatou): Partie {
  return chargerPartie(eq, JSON.parse(JSON.stringify(sauvegarderPartie(p, eq, 0))) as SauvegardeTatouBrute, 0)!.partie;
}

test("album : silhouettes, étoiles à 10, 50, 200 et +5 % par étoile au prix", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  const album = albumDe(p, eq);
  assert.deepEqual(album.map((c) => c.ressource).slice(0, 4), ["galet", "cuivre", "ambre", "fossile"]);
  assert.deepEqual(album[album.length - 1], { ressource: "pepite", couche: -1, trouves: 0, etoiles: 0, decouvert: false, doree: true });
  assert.equal(noterTrouvaille(p, eq, "quartz").decouverte, "quartz");
  for (let i = 2; i < 10; i++) assert.equal(noterTrouvaille(p, eq, "quartz").etoile, undefined);
  assert.deepEqual(noterTrouvaille(p, eq, "quartz").etoile, { ressource: "quartz", etoiles: 1 });
  assert.equal(bonusAlbum(p, eq, "quartz"), 1.05);
  for (let i = 10; i < 200; i++) noterTrouvaille(p, eq, "quartz");
  assert.equal(albumDe(p, eq).find((c) => c.ressource === "quartz")!.etoiles, 3);
  assert.ok(Math.abs(prixDeVente(p, eq, "quartz", -5) - 15 * 1.15) < 1e-9);
});

test("couche complète : payée une seule fois, à la découverte du dernier minerai", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  assert.equal(noterTrouvaille(p, eq, "galet").coucheComplete, undefined);
  assert.deepEqual(noterTrouvaille(p, eq, "cuivre").coucheComplete, { couche: 0, pieces: 10 });
  assert.equal(noterTrouvaille(p, eq, "cuivre").coucheComplete, undefined);
  assert.equal(pieces(p, eq), 10);
  noterTrouvaille(p, eq, "ambre");
  assert.deepEqual(noterTrouvaille(p, eq, "fossile").coucheComplete, { couche: 1, pieces: 40 });
  const q = relire(p, eq);
  assert.equal(noterTrouvaille(q, eq, "fossile").coucheComplete, undefined);
  assert.deepEqual(q.couchesCompletes, ["prairie", "argile"]);
});

test("défis : les mêmes pour un même jour, d'autres le lendemain, compteurs remis à zéro", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  const q = creerPartie(eq, 99);
  const jour1 = defisDuJour(p, eq, 20000);
  assert.equal(jour1.length, 3);
  assert.deepEqual(defisDuJour(p, eq, 20000), jour1);
  assert.deepEqual(defisDuJour(q, eq, 20000).map((d) => d.id), jour1.map((d) => d.id));
  const tirages = new Set<string>();
  for (let jour = 20000; jour < 20010; jour++) tirages.add(defisDuJour(creerPartie(eq, 1), eq, jour).map((d) => d.id).join(","));
  assert.ok(tirages.size >= 3, `seulement ${tirages.size} tirages différents en 10 jours`);
  // casser : chaque case cassée compte, le défi se paie une fois, puis tout repart à zéro le lendemain
  let jour = 20000;
  while (!defisDuJour(p, eq, jour).some((d) => d.id === "casser")) jour += 1;
  for (let i = 0; i < 400 && !defisDuJour(p, eq, jour).find((d) => d.id === "casser")!.fait; i++) {
    if (sacPlein(p, eq)) p.sac = {}; // vendu (sac plein, il ne creuserait plus les cases à minerai)
    toucher(p, eq, i % 4 === 0 ? "bas" : i % 8 < 4 ? "gauche" : "droite", jour);
  }
  const casser = defisDuJour(p, eq, jour).find((d) => d.id === "casser")!;
  assert.ok(casser.fait && casser.recompense === 10);
  const avant = pieces(p, eq);
  assert.equal(reclamerDefi(p, eq, jour, "casser"), 10);
  assert.equal(reclamerDefi(p, eq, jour, "casser"), 0);
  assert.equal(reclamerCoffreDore(p, eq, jour), 0); // les trois ne sont pas faits
  assert.equal(pieces(p, eq), avant + 10);
  assert.ok(defisDuJour(p, eq, jour + 1).every((d) => d.avance === 0 && !d.paye));
});

test("un défi impossible n'est jamais tiré (dynamite pas achetée, plus profond au fond)", () => {
  const eq = equilibrage();
  for (let jour = 0; jour < 300; jour++) {
    const sansDynamite = creerPartie(eq, 1);
    sansDynamite.ameliorations["dynamite"] = 0;
    assert.ok(!defisDuJour(sansDynamite, eq, jour).some((d) => d.id === "dynamites"));
    const auFond = creerPartie(eq, 1);
    auFond.record = 25; // la prairie va jusqu'à la rangée 28 : pas 10 rangées de plus
    assert.ok(!defisDuJour(auFond, eq, jour).some((d) => d.id === "plusProfond"));
    assert.equal(defisDuJour(auFond, eq, jour).length, 3);
  }
});

test("défis : tous faits, le coffre doré ; vendre se mesure en une fois", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  const jour = 20000;
  for (const d of defisDuJour(p, eq, jour)) {
    const defi = p.defis.liste.find((x) => x.modele === d.id)!;
    defi.avance = defi.cible;
  }
  assert.equal(reclamerCoffreDore(p, eq, jour), 40);
  assert.equal(reclamerCoffreDore(p, eq, jour), 0);
});

test("coffres enterrés : même place après rechargement, jamais sur une dalle, ni trop haut, 1 case sur 170", () => {
  const eq = equilibrage();
  let coffres = 0;
  let cases = 0;
  for (let graine = 1; cases < 20000; graine++) {
    for (let y = 0; y < 280; y++) {
      for (let x = 0; x < eq.creusage.largeurPuits; x++) {
        const ici = coffreEnterre(eq, graine, x, y);
        if (y < 8 || coucheDe(eq, y).dalle) assert.equal(ici, false);
        else {
          cases += 1;
          if (ici) coffres += 1;
        }
      }
    }
  }
  const unSur = cases / coffres;
  assert.ok(unSur > 130 && unSur < 220, `un coffre pour ${unSur.toFixed(0)} cases`);
  const p = creerPartie(eq, 7);
  let trouve: { x: number; y: number } | undefined;
  for (let y = 8; y < 28 && trouve === undefined; y++) {
    for (let x = 0; x < eq.creusage.largeurPuits; x++) if (coffreEnterre(eq, 7, x, y)) trouve = { x, y };
  }
  assert.ok(trouve !== undefined);
  assert.equal(etatCase(p, eq, trouve.x, trouve.y).coffre, true);
  assert.equal(etatCase(relire(p, eq), eq, trouve.x, trouve.y).coffre, true);
  p.charges = 0;
  const avant = pieces(p, eq);
  const casse = casserCase(p, eq, trouve.x, trouve.y, 1);
  assert.ok(casse.coffre !== undefined);
  if (casse.coffre.genre === "pieces") assert.equal(pieces(p, eq), avant + casse.coffre.pieces);
  if (casse.coffre.genre === "dynamite") assert.equal(p.charges, 1);
  if (casse.coffre.genre === "venteDouble") assert.equal(p.venteDouble, true);
  assert.equal(etatCase(p, eq, trouve.x, trouve.y).coffre, undefined); // cassé : plus de coffre
});

test("record : « Nouveau record ! » une fois par descente, chaque palier de 25 m payé une fois", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.record = 30;
  assert.deepEqual(suivreRecord(p, eq, -1), { palierRecord: { metres: 25, pieces: 4 } }); // 1re descente : pas d'annonce
  p.recordVu = 30;
  p.record = 31;
  assert.deepEqual(suivreRecord(p, eq, 30), { nouveauRecord: true });
  p.record = 32;
  assert.deepEqual(suivreRecord(p, eq, 31), {});
  p.record = 76;
  assert.deepEqual(suivreRecord(p, eq, 32), { palierRecord: { metres: 75, pieces: 8 } }); // deux paliers d'un coup
  assert.equal(pieces(p, eq), 12);
  assert.equal(relire(p, eq).recordPaye, 75);
});

test("sauvegarde version 3 : album, défis et record payé reviennent", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  noterTrouvaille(p, eq, "cuivre");
  defisDuJour(p, eq, 20000);
  p.defis.liste[0]!.avance = 2;
  p.recordPaye = 50;
  const s = sauvegarderPartie(p, eq, 0);
  assert.equal(s.version, VERSION_TATOU);
  const q = relire(p, eq);
  assert.deepEqual([q.album, q.defis, q.recordPaye], [p.album, p.defis, 50]);
  assert.deepEqual(defisDuJour(q, eq, 20000), defisDuJour(p, eq, 20000));
});

test("une sauvegarde de version 2 et une de version 1 s'ouvrent sans pluie de pièces et rejouent 5 minutes", () => {
  const eq = equilibrage();
  const v2 = '{"version":2,"pieces":900,"sac":{"cuivre":2},"niveaux":{"griffes":4,"robot":3,"sac":3},"couches":["prairie","argile"],"x":2,"y":60,"record":62,"charges":1,"trous":{},"graine":42,"dernierJourCoffre":20000,"serie":3,"recharge":0,"venteDouble":false,"attentePubVente":0,"instant":500}';
  const v1 = '{"version":1,"pieces":321,"sac":{"cuivre":2},"niveaux":{"griffes":4,"robot":3},"couches":["prairie","argile"],"x":2,"y":7,"record":9,"charges":0,"trous":{"2:7":1},"graine":42,"dernierJourCoffre":20000,"serie":3,"instant":500}';
  for (const [texte, argent, paye] of [[v2, 900, 50], [v1, 321, 0]] as const) {
    const p = chargerPartie(eq, JSON.parse(texte) as SauvegardeTatouBrute, 500)!.partie;
    assert.equal(pieces(p, eq), argent);
    assert.deepEqual([p.album, p.couchesCompletes, p.defis.liste, p.recordPaye], [{}, [], [], paye]);
    cinqMinutes(p, eq, 20001);
    assert.ok(pieces(p, eq) >= 0 && p.defis.jour === 20001);
    assert.equal(sauvegarderPartie(p, eq, 800).version, VERSION_TATOU);
  }
});
