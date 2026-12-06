// P6 : le temps annoncé, les légendaires et les variantes, le carnet, les défis, les pubs, les événements et la
// vie de joueur sur plusieurs jours.
import { test } from "node:test";
import assert from "node:assert/strict";
import { creerHasard } from "../../../../commun/coeur/index.ts";
import {
  creerPartie, avancerTemps, lireEvenements, meteoActuelle, prochaineAnnonce, carnetDe, defisDuJour, reclamerDefi,
  etatCoffreDore, reclamerCoffreDore, peutRattraper, rattraper, peutCoupDeChance, coupDeChance, peutPluieMagique,
  pluieMagique, peutDoublerVente, doublerProchaineVente, peutDoublerAquarium, doublerAquarium, peutDoublerCoffre,
  doublerCoffre, momentPubPause, notePubVue, vendreSeau, ouvrirCoffre, chargerPartie, sauvegarderPartie, toucher,
  bonusCarnet, prixVente,
} from "../index.ts";
import type { Partie, EquilibrageMarlo, Prise } from "../index.ts";
import { poids, tirerPrise, conditionsDe } from "../tirage.ts";
import type { Conditions } from "../tirage.ts";
import { noterPrise } from "../carnet.ts";
import { equilibrage, HEURE } from "./outils.ts";
import { jouer } from "./joueur.ts";
import { vivre } from "./vie.ts";

function prise(poisson: string, prix: number, variantes: string[] = [], taille = 20): Prise {
  return { poisson, taille, variantes, prix, unSur: 3 };
}

function avancerJusqua(p: Partie, eq: EquilibrageMarlo, tempsJeu: number): void {
  while (p.tempsJeu < tempsJeu) avancerTemps(p, eq, 0.5, HEURE + p.tempsJeu + 0.5);
}

const SEC: Conditions = { appat: "ver", temps: "", nuit: false, porteBonheur: 0, chance: false };

test("temps : la première pluie vers 3 min, annoncée 10 s avant ; la nuit vers 6 min ; « meteo » et « nuit » émis", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  avancerJusqua(p, eq, 172);
  assert.deepEqual(prochaineAnnonce(p, eq), { genre: "meteo", temps: "pluie", dans: 8 });
  avancerJusqua(p, eq, 181);
  assert.equal(meteoActuelle(p, eq).temps, "pluie");
  avancerJusqua(p, eq, 355);
  assert.equal(prochaineAnnonce(p, eq)?.genre, "nuit");
  avancerJusqua(p, eq, 361);
  assert.equal(meteoActuelle(p, eq).nuit, true);
  const types = lireEvenements(p).filter((e) => e.type === "meteo" || e.type === "nuit");
  assert.deepEqual(types.slice(0, 3), [{ type: "meteo", temps: "pluie" }, { type: "meteo", temps: "" }, { type: "nuit", nuit: true }]);
  assert.deepEqual(lireEvenements(p), []);
});

test("légendaires : seulement si la condition est vraie au « ! » ; la rareté « 1 sur X » en tient compte", () => {
  const eq = equilibrage();
  const ids = (c: Conditions, eau: string): string[] => poids(eq, eau, c).map((x) => x.poisson.id);
  assert.equal(ids(SEC, "etang").includes("koiCouronnee"), false);
  assert.equal(ids({ ...SEC, temps: "pluie" }, "etang").includes("koiCouronnee"), true);
  assert.equal(ids({ ...SEC, nuit: true }, "riviere").includes("esturgeon"), true);
  assert.equal(ids({ ...SEC, temps: "arcEnCiel" }, "recif").includes("hippocampeOr"), false);
  assert.equal(ids({ ...SEC, temps: "arcEnCiel", appat: "crevette" }, "recif").includes("hippocampeOr"), true);
  assert.equal(ids({ ...SEC, temps: "orage" }, "abysses").includes("serpentAbysses"), false);
  assert.equal(ids({ ...SEC, temps: "orage", nuit: true }, "abysses").includes("serpentAbysses"), true);
  // La Koï forcée garde sa vraie rareté : 1 sur (100 / 2) = 50, au moins.
  const koi = tirerPrise(eq, "etang", { ...SEC, temps: "pluie" }, creerHasard(3), "koiCouronnee");
  assert.equal(koi?.poisson, "koiCouronnee");
  assert.ok((koi?.unSur ?? 0) >= 50, `1 sur ${koi?.unSur}`);
});

test("variantes : au plus une couleur, plus géant ; la nuit, fantôme ; prix multipliés", () => {
  const eq = equilibrage();
  const h = creerHasard(11);
  let fantomes = 0;
  for (let i = 0; i < 3000; i++) {
    const x = tirerPrise(eq, "etang", { ...SEC, nuit: true }, h);
    const couleurs = (x?.variantes ?? []).filter((v) => v !== "geant");
    assert.ok(couleurs.length <= 1);
    if (couleurs[0] === "fantome") fantomes += 1;
    if (x?.variantes.includes("geant")) assert.ok(x.taille > (eq.ressources.find((r) => r.id === x.poisson)?.tailleMax ?? 0));
  }
  assert.ok(fantomes > 60 && fantomes < 200, `fantômes : ${fantomes}`);
  const p = creerPartie(eq, 1, HEURE);
  p.chance = 10;
  assert.equal(conditionsDe(p, eq, "ver").chance, true);
});

test("carnet : silhouette et indice, record, pastilles (8 % au plus), eau complète payée une fois", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  const page = (id: string) => carnetDe(p, eq).pages.find((x) => x.poisson === id);
  assert.equal(page("koiCouronnee")?.trouve, false);
  assert.deepEqual(page("koiCouronnee")?.indice, { temps: "pluie" });
  noterPrise(p, eq, prise("gardon", 4, ["geant", "dore"], 30));
  noterPrise(p, eq, prise("gardon", 4, ["fantome"], 40));
  noterPrise(p, eq, prise("gardon", 4, ["arcEnCiel"], 10));
  noterPrise(p, eq, prise("gardon", 4, ["dore"], 10));
  assert.equal(page("gardon")?.record, 40);
  assert.equal(bonusCarnet(p, eq, "gardon"), 0.08);
  const ev = lireEvenements(p).map((e) => e.type);
  assert.deepEqual(ev, ["nouveauPoisson", "pastille", "pastille", "record", "pastille", "pastille"]);
  for (const id of ["perchette", "carpeRonde", "moustachu", "koiCouronnee"]) noterPrise(p, eq, prise(id, 4));
  assert.deepEqual(carnetDe(p, eq).eauxCompletes, ["etang"]);
  const fin = lireEvenements(p).find((e) => e.type === "eauComplete");
  assert.deepEqual(fin, { type: "eauComplete", eau: "etang", gain: 50 });
  const avant = p.pieces;
  noterPrise(p, eq, prise("gardon", 4));
  assert.equal(p.pieces, avant);
});

test("défis : 3 du jour, comptés par la pêche et la vente, payés une fois ; les trois : le coffre doré", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  const defis = defisDuJour(p, eq);
  assert.equal(defis.length, 3);
  assert.ok(defis.every((d) => d.recompense === 40));
  // Remplit chaque défi tiré.
  p.defis.liste.forEach((d) => { d.avance = d.cible; });
  for (const d of defis) assert.equal(reclamerDefi(p, eq, d.id).gain, 40);
  assert.equal(reclamerDefi(p, eq, defis[0]?.id ?? "").raison, "dejaFait");
  assert.deepEqual(etatCoffreDore(p, eq), { pret: true, paye: false, pieces: 150 });
  assert.equal(reclamerCoffreDore(p, eq).gain, 150);
  assert.equal(reclamerCoffreDore(p, eq).ok, false);
  // Le lendemain : de nouveaux défis.
  avancerTemps(p, eq, 1, HEURE + 86400);
  assert.ok(defisDuJour(p, eq).every((d) => d.avance === 0 && !d.paye));
  // Vendre compte « vendre » (la plus grosse vente du jour).
  p.defis = { jour: p.jour, liste: [{ id: "vendre", cible: 30, avance: 0, paye: false, recompense: 40 }], coffreDorePaye: false };
  p.seau.push(prise("moustachu", 31));
  vendreSeau(p, eq);
  assert.equal(p.defis.liste[0]?.avance >= 30, true);
  assert.deepEqual(lireEvenements(p).filter((e) => e.type === "defiFait"), [{ type: "defiFait", defi: "vendre" }]);
});

test("pubs : « Le rattraper » reprend le combat d'un rare enfui, une fois ; les autres attendent leur tour", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  p.ligne.phase = "fuite";
  p.ligne.rarete = "rare";
  p.ligne.prise = prise("moustachu", 45);
  p.ligne.ratees = 3;
  assert.equal(peutRattraper(p), true);
  assert.equal(rattraper(p).ok, true);
  assert.equal(p.ligne.phase, "combat");
  assert.equal(p.ligne.ratees, 0);
  p.ligne.phase = "fuite";
  assert.equal(peutRattraper(p), false);
  p.ligne.phase = "repos";
  // Coup de chance : 3 min, puis 5 min d'attente.
  assert.equal(coupDeChance(p, eq).ok, true);
  assert.equal(p.chance, 180);
  avancerTemps(p, eq, 200, HEURE + 200);
  assert.equal(peutCoupDeChance(p, eq), false);
  avancerTemps(p, eq, 100, HEURE + 300);
  assert.equal(peutCoupDeChance(p, eq), true);
  // Pluie magique : seulement sans temps en cours.
  avancerTemps(p, eq, 100, HEURE + 400);
  assert.equal(meteoActuelle(p, eq).temps, "");
  assert.equal(pluieMagique(p, eq).ok, true);
  assert.deepEqual(meteoActuelle(p, eq), { temps: "pluie", reste: 60, nuit: meteoActuelle(p, eq).nuit, magique: true });
  assert.equal(peutPluieMagique(p, eq), false);
  // Vente × 2.
  const gardon = prise("gardon", 10);
  p.seau.push(gardon);
  assert.equal(doublerProchaineVente(p, eq).ok, true);
  assert.equal(peutDoublerVente(p, eq), false);
  assert.equal(vendreSeau(p, eq).gain, prixVente(p, eq, gardon) * 2);
  // Aucune pub pendant le combat.
  p.ligne.phase = "combat";
  assert.equal(peutCoupDeChance(p, eq), false);
  assert.equal(momentPubPause(p, eq, "eau"), false);
});

test("pubs : Aquarium × 2 au retour, Coffre × 2 une fois par jour, pause après une vente toutes les 5 min", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 1, HEURE);
  p.aquarium.push(prise("moustachu", 600));
  const c = chargerPartie(eq, sauvegarderPartie(p, HEURE), HEURE + 3600);
  assert.ok(c !== undefined);
  const q = c.partie;
  assert.equal(peutDoublerAquarium(q, eq), true);
  assert.equal(doublerAquarium(q, eq).gain, 1800);
  assert.equal(peutDoublerAquarium(q, eq), false);
  const gain = ouvrirCoffre(q, eq).gain;
  assert.equal(doublerCoffre(q, eq).gain, gain);
  assert.equal(peutDoublerCoffre(q), false);
  // Pause : jamais dans les 3 premières minutes ; quand une eau s'ouvre, oui ; ensuite 3 min (portail) puis 5 min.
  assert.equal(momentPubPause(q, eq, "vente"), false);
  assert.equal(momentPubPause(q, eq, "eau"), true);
  avancerTemps(q, eq, 200, HEURE + 3800);
  assert.equal(momentPubPause(q, eq, "vente"), true);
  notePubVue(q);
  avancerTemps(q, eq, 200, HEURE + 4000);
  assert.equal(momentPubPause(q, eq, "eau"), true);
  assert.equal(momentPubPause(q, eq, "vente"), false);
  avancerTemps(q, eq, 101, HEURE + 4101);
  assert.equal(momentPubPause(q, eq, "vente"), true);
});

test("événements : « touche », puis « prise » ou « fuite », dans l'ordre", () => {
  const eq = equilibrage();
  const p = creerPartie(eq, 2, HEURE);
  toucher(p, eq);
  avancerJusqua(p, eq, 9);
  const e = lireEvenements(p);
  assert.equal(e[0]?.type, "touche");
  assert.equal(e[1]?.type, "fuite"); // pas ferré
});

test("première partie : un légendaire avant la minute 10 (joueur simulé, 9 parties)", () => {
  const eq = equilibrage();
  for (let g = 1; g <= 9; g++) {
    const b = jouer(eq, 600, g);
    assert.ok(b.legendaires.length > 0 && (b.legendaires[0] ?? 999) < 600, `graine ${g}`);
  }
});

test("vie de joueur (2 parties de 10 min par jour) : le Récif au 2e jour, les Abysses au 4e ou 5e", () => {
  const eq = equilibrage();
  const recif: number[] = [];
  const abysses: number[] = [];
  for (let g = 1; g <= 5; g++) {
    const v = vivre(eq, 6, g);
    recif.push(v.recif ?? 99);
    abysses.push(v.abysses ?? 99);
  }
  const mediane = (l: number[]): number => [...l].sort((a, b) => a - b)[2] ?? 0;
  assert.equal(mediane(recif), 2, `Récif : ${recif.join(", ")}`);
  assert.ok(mediane(abysses) >= 4 && mediane(abysses) <= 5, `Abysses : ${abysses.join(", ")}`);
});
