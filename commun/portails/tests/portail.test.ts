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
