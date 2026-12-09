import { test } from "node:test";
import assert from "node:assert/strict";
import { creerHorloge } from "../../coeur/index.ts";
import type { Portail } from "../../portails/portail.ts";
import { creerSuivi } from "../suivi.ts";

// Un portail de test : seulement le stockage et le nom.
function fauxPortail(): Portail & { donnees: Map<string, string> } {
  const donnees = new Map<string, string>();
  return {
    donnees, nom: "itch",
    lire: (c: string) => donnees.get(c), ecrire: (c: string, v: string) => { donnees.set(c, v); },
  } as unknown as Portail & { donnees: Map<string, string> };
}

function paquets(): { corps: unknown[]; envoyer: (c: string) => Promise<boolean>; recu: boolean } {
  const etat = { corps: [] as unknown[], recu: true, envoyer: async (c: string) => { etat.corps.push(JSON.parse(c)); return etat.recu; } };
  return etat;
}

test("un jalon ne compte qu'une fois par joueur, avec le temps de jeu cumulé", async () => {
  const portail = fauxPortail();
  const p = paquets();
  const horloge = creerHorloge();
  const suivi = creerSuivi({ jeu: "zou", portail, horloge, envoyer: p.envoyer, maintenant: () => 1e12, hasard: () => 0.5 });
  for (let i = 0; i < 75; i++) suivi.seconde();
  suivi.jalon("vente");
  suivi.jalon("vente");
  suivi.jalon("Pas Permis!");
  await suivi.envoyer();
  assert.deepEqual(p.corps, [{
    jeu: "zou", portail: "itch", partie: "8888888888888888",
    jalons: [{ jalon: "ouvert", secondes: 0 }, { jalon: "jeu-1min", secondes: 60 }, { jalon: "vente", secondes: 75 }],
  }]);
  assert.equal(suivi.memoire().attente.length, 0);
});

test("l'horloge en pause (pub, onglet caché) n'ajoute pas de temps de jeu", () => {
  const horloge = creerHorloge();
  horloge.enPause = true;
  const suivi = creerSuivi({ jeu: "zou", portail: fauxPortail(), horloge, envoyer: async () => true });
  for (let i = 0; i < 100; i++) suivi.seconde();
  assert.equal(suivi.memoire().secondes, 0);
});

test("un envoi raté garde le paquet ; la mémoire survit au rechargement ; un retour compte une session", async () => {
  const portail = fauxPortail();
  const p = paquets();
  p.recu = false;
  let maintenant = 1e12;
  const premier = creerSuivi({ jeu: "tatou", portail, horloge: creerHorloge(), envoyer: p.envoyer, maintenant: () => maintenant });
  premier.jalon("tuto-1");
  await premier.envoyer();
  assert.equal(premier.memoire().attente.length, 2);
  // Rechargé 5 minutes plus tard : même session ; 2 heures plus tard : session 2.
  maintenant += 5 * 60000;
  assert.equal(creerSuivi({ jeu: "tatou", portail, horloge: creerHorloge(), envoyer: p.envoyer, maintenant: () => maintenant }).memoire().sessions, 1);
  maintenant += 2 * 3600000;
  p.recu = true;
  const retour = creerSuivi({ jeu: "tatou", portail, horloge: creerHorloge(), envoyer: p.envoyer, maintenant: () => maintenant });
  await retour.envoyer();
  const dernier = p.corps.at(-1) as { partie: string; jalons: { jalon: string }[] };
  assert.equal(dernier.partie, premier.memoire().partie);
  assert.deepEqual(dernier.jalons.map((j) => j.jalon), ["ouvert", "tuto-1", "session-2"]);
});
