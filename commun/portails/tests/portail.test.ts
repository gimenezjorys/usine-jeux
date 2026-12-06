import { test } from "node:test";
import assert from "node:assert/strict";
import { creerPortail } from "../portail.ts";
import type { Evenement, Pilote, TypePub } from "../portail.ts";

function faux(resultatPub: boolean | "erreur") {
  const journal: string[] = [];
  const pilote: Pilote = {
    nom: "local",
    init: async () => {},
    pubsDisponibles: () => true,
    evenement: (nom: Evenement) => { journal.push(nom); },
    montrerPub: async (type: TypePub, debut: () => void) => {
      journal.push(`pub ${type}`);
      debut();
      if (resultatPub === "erreur") throw new Error("pub cassée");
      return resultatPub;
    },
    lire: () => undefined,
    ecrire: () => {},
    ecouterSon: () => {},
    appareil: () => ({ pleinEcran: true }),
  };
  return { journal, pilote };
}

function crochets(journal: string[]) {
  return { debutPub: () => { journal.push("pause"); }, finPub: () => { journal.push("reprise"); } };
}

test("une pub récompensée arrête le jeu, puis le relance", async () => {
  const { journal, pilote } = faux(true);
  const portail = creerPortail(pilote, crochets(journal), { intervallePubPause: 0, maintenant: () => 0 });
  portail.partieDebut();
  assert.equal(await portail.pubRecompensee(), true);
  assert.deepEqual(journal, ["partieDebut", "pub recompensee", "partieFin", "pause", "reprise", "partieDebut"]);
});

test("une pub en erreur ne donne rien et relance quand même le jeu", async () => {
  const { journal, pilote } = faux("erreur");
  const portail = creerPortail(pilote, crochets(journal), { intervallePubPause: 0, maintenant: () => 0 });
  assert.equal(await portail.pubRecompensee(), false);
  assert.deepEqual(journal, ["pub recompensee", "pause", "reprise"]);
});

test("les pubs de pause sont espacées", async () => {
  const { journal, pilote } = faux(true);
  let temps = 0;
  const portail = creerPortail(pilote, crochets(journal), { intervallePubPause: 180, maintenant: () => temps });
  await portail.pubPause();
  temps = 200;
  await portail.pubPause();
  temps = 250;
  await portail.pubPause();
  assert.equal(journal.filter((ligne) => ligne === "pub pause").length, 1);
});

test("partieDebut deux fois n'envoie qu'un événement", () => {
  const { journal, pilote } = faux(true);
  const portail = creerPortail(pilote, crochets(journal), { intervallePubPause: 0, maintenant: () => 0 });
  portail.partieDebut();
  portail.partieDebut();
  assert.deepEqual(journal, ["partieDebut"]);
});

// Une pub qui commence puis ne répond jamais : après le délai, le temps et le son reviennent.
test("une pub sans réponse compte comme finie après le délai, sans récompense", async () => {
  const journal: string[] = [];
  const { pilote } = faux(true);
  pilote.montrerPub = (_type: TypePub, debut: () => void) => { journal.push("pub"); debut(); return new Promise<boolean>(() => {}); };
  const portail = creerPortail(pilote, crochets(journal), { intervallePubPause: 0, maintenant: () => 0, delaiPubMax: 0.05 });
  assert.equal(await portail.pubRecompensee(), false);
  assert.deepEqual(journal, ["pub", "pause", "reprise"]);
  assert.equal(await portail.pubRecompensee(), false); // plus de pub bloquée : une nouvelle peut partir
  assert.equal(journal.filter((ligne) => ligne === "pub").length, 2);
});

test("une pub qui répond avant le délai donne sa récompense, et un début tardif est ignoré", async () => {
  const journal: string[] = [];
  const { pilote } = faux(true);
  let debutTardif: (() => void) | undefined;
  pilote.montrerPub = (type: TypePub, debut: () => void) => {
    if (type === "pause") { debutTardif = debut; return new Promise<boolean>(() => {}); } // ne démarre jamais
    debut();
    return Promise.resolve(true);
  };
  const portail = creerPortail(pilote, crochets(journal), { intervallePubPause: 0, maintenant: () => 0, delaiPubMax: 0.05 });
  assert.equal(await portail.pubRecompensee(), true);
  assert.deepEqual(journal, ["pause", "reprise"]);
  await portail.pubPause(); // le portail ne démarre rien : abandonnée au bout du délai
  debutTardif?.(); // le portail se réveille trop tard : le temps du jeu ne doit pas s'arrêter
  assert.deepEqual(journal, ["pause", "reprise"]);
});

test("pendant une pub, le jeu qui dit « en partie » n'envoie gameplayStart qu'à la fin", async () => {
  const journal: string[] = [];
  let finir: (vue: boolean) => void = () => {};
  const { pilote } = faux(true);
  pilote.evenement = (nom: Evenement) => { journal.push(nom); };
  pilote.montrerPub = (_type: TypePub, debut: () => void) => new Promise((fin) => { debut(); finir = fin; });
  const portail = creerPortail(pilote, crochets(journal), { intervallePubPause: 0, maintenant: () => 0 });
  portail.partieDebut();
  const vue = portail.pubRecompensee();
  portail.partieDebut(); // une fenêtre se ferme pendant la pub
  assert.deepEqual(journal, ["partieDebut", "partieFin", "pause"]);
  portail.partieFin(); // puis une autre s'ouvre : à la fin, le jeu reste arrêté
  finir(true);
  assert.equal(await vue, true);
  assert.deepEqual(journal, ["partieDebut", "partieFin", "pause", "reprise"]);
});

test("pubPause dit si la pub a été montrée (trop tôt ou en erreur : faux)", async () => {
  let temps = 0;
  const portail = creerPortail(faux(true).pilote, crochets([]), { intervallePubPause: 180, maintenant: () => temps });
  assert.equal(await portail.pubPause(), false);
  temps = 200;
  assert.equal(await portail.pubPause(), true);
  const enErreur = creerPortail(faux("erreur").pilote, crochets([]), { intervallePubPause: 0, maintenant: () => 0 });
  assert.equal(await enErreur.pubPause(), false);
});
