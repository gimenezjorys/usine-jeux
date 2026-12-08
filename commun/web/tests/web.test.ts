import { test } from "node:test";
import assert from "node:assert/strict";
import { aplatir, choisirLangue, creerTraducteur } from "../textes.ts";
import { creerSauvegarde } from "../sauvegarde.ts";
import type { Stockage } from "../../portails/stockage.ts";

test("la langue du joueur est prise si le jeu l'a, sinon celle par défaut", () => {
  assert.equal(choisirLangue(["fr", "en"], ["fr-FR", "en-US"], "en"), "fr");
  assert.equal(choisirLangue(["fr", "en"], ["de-DE", "en-GB"], "fr"), "en");
  assert.equal(choisirLangue(["fr", "en"], ["ja"], "en"), "en");
});

test("t remplace les valeurs et garde une clé inconnue", () => {
  const textes = creerTraducteur("fr", { gain: "+{n} pièces" });
  assert.equal(textes.t("gain", { n: 1234.7 }), "+1 234 pièces");
  assert.equal(textes.t("gain", { n: 0.56 }), "+0,5 pièces");
  assert.equal(textes.t("absente"), "absente");
});

test("{n|un|plusieurs} accorde le mot au nombre, selon la langue", () => {
  const fr = creerTraducteur("fr", { serie: "{n} {n|jour|jours}" });
  const en = creerTraducteur("en", { serie: "{n} {n|day|days}" });
  assert.equal(fr.t("serie", { n: 0 }), "0 jour");
  assert.equal(fr.t("serie", { n: 1 }), "1 jour");
  assert.equal(fr.t("serie", { n: 3 }), "3 jours");
  assert.equal(en.t("serie", { n: 0 }), "0 days");
  assert.equal(en.t("serie", { n: 1 }), "1 day");
});

function memoire(): Stockage & { valeurs: Map<string, string> } {
  const valeurs = new Map<string, string>();
  return { valeurs, lire: (cle) => valeurs.get(cle), ecrire: (cle, valeur) => { valeurs.set(cle, valeur); } };
}

test("une sauvegarde se relit, une ancienne est migrée, une abîmée est ignorée", () => {
  const stockage = memoire();
  const migrer = (ancienne: unknown) => ({ pieces: (ancienne as { or: number }).or, niveau: 0 });
  const sauvegarde = creerSauvegarde(stockage, { cle: "s", version: 2, migrer });
  assert.equal(sauvegarde.charger(), undefined);
  sauvegarde.enregistrer({ pieces: 5, niveau: 1 });
  assert.deepEqual(sauvegarde.charger(), { pieces: 5, niveau: 1 });
  stockage.valeurs.set("s", JSON.stringify({ version: 1, donnees: { or: 7 } }));
  assert.deepEqual(sauvegarde.charger(), { pieces: 7, niveau: 0 });
  stockage.valeurs.set("s", "{abîmé");
  assert.equal(sauvegarde.charger(), undefined);
});

test("les textes en groupes et en listes sont aplatis", () => {
  assert.deepEqual(aplatir({ titre: "T", boutons: { jouer: "Jouer" }, tutoriel: ["a", "b"] }), {
    titre: "T", "boutons.jouer": "Jouer", "tutoriel.0": "a", "tutoriel.1": "b",
  });
});
