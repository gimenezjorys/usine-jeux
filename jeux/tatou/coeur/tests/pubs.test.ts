import { test } from "node:test";
import assert from "node:assert/strict";
import { zoneOuverte } from "../../../../commun/coeur/index.ts";
import {
  creerPartie, pieces, avancerTemps, ouvrirCoffre, sauvegarderPartie, chargerPartie, VERSION_TATOU,
  noterRetour, peutDoublerRobot, doublerRobot, peutDoublerCoffre, doublerCoffre, peutOffrirDynamites, offrirDynamites,
  prixCharge, peutAcheterCharge, acheterCharge, momentPubPause, notePubVue,
  capacite, valeurSac, sacAssezPleinPourPub, vendreSac, doublerProchaineVente,
} from "../index.ts";
import type { Partie, SauvegardeTatouBrute } from "../index.ts";
import { equilibrage } from "./outils.ts";

// Ce que fait l'affichage : la récompense n'est donnée que si la pub est allée au bout.
function apresPub<T>(vue: boolean, donner: () => T): T | undefined {
  return vue ? donner() : undefined;
}

function chezLeMarchand(p: Partie): Partie {
  p.y = -1;
  p.lieu = "surface";
  return p;
}

test("Robot × 2 : une fois par retour, seulement au-dessus de 50 pièces", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  noterRetour(p, 50);
  assert.equal(peutDoublerRobot(p, eq, 50), false, "50 pile : pas assez");
  noterRetour(p, 120);
  assert.ok(peutDoublerRobot(p, eq, 120));
  assert.equal(peutDoublerRobot(p, eq, 500), false, "pas plus que le vrai gain");
  const avant = pieces(p, eq);
  assert.equal(doublerRobot(p, eq, 120), 120);
  assert.equal(pieces(p, eq), avant + 120);
  assert.equal(peutDoublerRobot(p, eq, 120), false, "une seule fois");
  assert.equal(doublerRobot(p, eq, 120), 0);
  noterRetour(p, 80); // un nouveau retour
  assert.ok(peutDoublerRobot(p, eq, 80));
});

test("Robot × 2 : le retour noté au chargement, une pub refusée ne donne rien", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.etat.niveaux["robot"] = 5;
  const s = sauvegarderPartie(p, eq, 0);
  const { partie: q, gainHorsLigne } = chargerPartie(eq, s, 3600)!;
  assert.ok(gainHorsLigne > 50, `le robot a gagné ${gainHorsLigne}`);
  assert.ok(peutDoublerRobot(q, eq, gainHorsLigne));
  const avant = pieces(q, eq);
  assert.equal(apresPub(false, () => doublerRobot(q, eq, gainHorsLigne)), undefined);
  assert.equal(pieces(q, eq), avant);
  // relue : l'offre ne survit pas à la sauvegarde (un nouveau retour compte à sa place)
  const r = chargerPartie(eq, sauvegarderPartie(q, eq, 3600), 3600)!.partie;
  assert.equal(peutDoublerRobot(r, eq, gainHorsLigne), false);
});

test("Coffre × 2 : une fois par jour, juste après l'ouverture du coffre", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  assert.equal(peutDoublerCoffre(p, 100), false, "coffre pas ouvert");
  const gain = ouvrirCoffre(p, eq, 100);
  assert.ok(peutDoublerCoffre(p, 100));
  assert.equal(peutDoublerCoffre(p, 101), false, "pas un autre jour");
  const avant = pieces(p, eq);
  assert.equal(apresPub(false, () => doublerCoffre(p, eq, 100)), undefined);
  assert.equal(pieces(p, eq), avant, "pub refusée : rien");
  assert.equal(doublerCoffre(p, eq, 100), gain);
  assert.equal(pieces(p, eq), avant + gain);
  assert.equal(doublerCoffre(p, eq, 100), 0, "une fois par jour");
  // déjà vu : gardé par la sauvegarde
  const q = chargerPartie(eq, sauvegarderPartie(p, eq, 0), 0)!.partie;
  assert.equal(peutDoublerCoffre(q, 100), false);
  ouvrirCoffre(q, eq, 101);
  assert.ok(peutDoublerCoffre(q, 101));
});

test("+3 dynamites : plus aucune charge et Tatou chez le marchand", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1);
  p.charges = 0;
  assert.equal(peutOffrirDynamites(p, eq), false, "au fond : jamais");
  assert.equal(offrirDynamites(p, eq), false);
  chezLeMarchand(p);
  p.charges = 1;
  assert.equal(peutOffrirDynamites(p, eq), false, "il en reste une");
  p.charges = 0;
  assert.equal(apresPub(false, () => offrirDynamites(p, eq)), undefined);
  assert.equal(p.charges, 0, "pub en échec : rien");
  assert.ok(offrirDynamites(p, eq));
  assert.equal(p.charges, eq.creusage.pubs.dynamitesOffertes);
  p.ameliorations["dynamite"] = 0;
  p.charges = 0;
  assert.equal(peutOffrirDynamites(p, eq), false, "pas de dynamite achetée : pas d'offre");
});

test("une charge en pièces : 50 × la couche la plus profonde ouverte", () => {
  const eq = equilibrage();
  const p = chezLeMarchand(creerPartie(eq, 1));
  p.charges = 0;
  assert.equal(prixCharge(p, eq), 50);
  p.etat.zones.push(eq.creusage.couches[1]!.zone);
  assert.ok(zoneOuverte(p.etat, eq.creusage.couches[1]!.zone));
  assert.equal(prixCharge(p, eq), 100);
  p.etat.stock[eq.monnaie] = 99;
  assert.equal(acheterCharge(p, eq), false, "pas assez");
  p.etat.stock[eq.monnaie] = 250;
  assert.ok(peutAcheterCharge(p, eq));
  assert.ok(acheterCharge(p, eq));
  assert.deepEqual([p.charges, pieces(p, eq)], [1, 150]);
  assert.equal(acheterCharge(p, eq), false, "déjà au maximum");
  p.charges = 0;
  p.lieu = "fond";
  assert.equal(acheterCharge(p, eq), false, "seulement chez le marchand");
});

test("pub de pause à la surface : toutes les 5 minutes, jamais dans les 3 premières", () => {
  const eq = equilibrage();
  const p = chezLeMarchand(creerPartie(eq, 1));
  avancerTemps(p, eq, 299);
  assert.equal(momentPubPause(p, eq, 400), false, "5 minutes pas encore passées");
  avancerTemps(p, eq, 1);
  assert.ok(momentPubPause(p, eq, 400));
  assert.equal(momentPubPause(p, eq, 179), false, "les 3 premières minutes de la partie");
  p.lieu = "fond";
  assert.equal(momentPubPause(p, eq, 400), false, "jamais au fond");
  p.lieu = "surface";
  notePubVue(p);
  assert.equal(momentPubPause(p, eq, 400), false);
  avancerTemps(p, eq, 300);
  assert.ok(momentPubPause(p, eq, 700));
});

test("sauvegarde version 4 (puis 5) : relue, et les versions 1, 2 et 3 s'ouvrent toujours", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 7);
  ouvrirCoffre(p, eq, 50);
  doublerCoffre(p, eq, 50);
  avancerTemps(p, eq, 1000);
  const s = sauvegarderPartie(p, eq, 0);
  assert.equal(VERSION_TATOU, 5);
  assert.deepEqual([s.version, s.gainCoffre, s.jourCoffreDouble, s.depuisPubPause], [5, 100, 50, 300]);
  const q = chargerPartie(eq, s, 0)!.partie;
  assert.deepEqual([q.gainCoffre, q.jourCoffreDouble, q.depuisPubPause], [100, 50, 300]);
  const anciennes: SauvegardeTatouBrute[] = [
    { version: 1, pieces: 40, graine: 3, dernierJourCoffre: 9 },
    { version: 2, pieces: 40, graine: 3, recharge: 5, venteDouble: true, attentePubVente: 10 },
    { version: 3, pieces: 40, graine: 3, album: {}, couchesCompletes: [], recordPaye: 0, dernierJourCoffre: 9 },
  ];
  for (const ancienne of anciennes) {
    const r = chargerPartie(eq, ancienne, 0)!.partie;
    assert.equal(pieces(r, eq), 40, `version ${ancienne.version}`);
    assert.deepEqual([r.gainCoffre, r.jourCoffreDouble, r.depuisPubPause], [0, -1, 0]);
    assert.equal(sauvegarderPartie(r, eq, 0).version, 5);
  }
  assert.equal(chargerPartie(eq, { version: 6 }, 0), undefined, "plus récente que le jeu : partie neuve");
});

test("Vente × 2 : proposée avec un sac à moitié plein, et rapporte bien le double annoncé", () => {
  const eq = equilibrage();
  const p = chezLeMarchand(creerPartie(eq, 1));
  const ressource = eq.ressources[0]!.id;
  p.sac[ressource] = 1;
  assert.equal(sacAssezPleinPourPub(p, eq), capacite(p, eq) * eq.creusage.pubs.venteRemplissageMin <= 1);
  p.sac[ressource] = Math.ceil(capacite(p, eq) * eq.creusage.pubs.venteRemplissageMin);
  assert.ok(sacAssezPleinPourPub(p, eq));
  const valeur = valeurSac(p, eq, 1);
  assert.ok(valeur > 0);
  assert.ok(doublerProchaineVente(p, eq));
  assert.equal(vendreSac(p, eq, 1), valeur * eq.creusage.pubs.multiplicateurVente);
});
