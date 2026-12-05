import { test } from "node:test";
import assert from "node:assert/strict";
import { appareilCrazyGames, piloteCrazyGames } from "../crazygames.ts";

const langues = { languesParPays: { FR: "fr", BE: "fr" }, langueSecours: "en" };

test("systemInfo donne la langue, les commandes, et jamais notre plein écran", () => {
  assert.deepEqual(appareilCrazyGames({ countryCode: "BE", device: { type: "mobile" } }, langues), { langue: "fr", tactile: true, pleinEcran: false });
  assert.deepEqual(appareilCrazyGames({ countryCode: "US", device: { type: "desktop" } }, langues), { langue: "en", tactile: false, pleinEcran: false });
  assert.equal(appareilCrazyGames({ locale: "fr-CA", countryCode: "CA" }, langues).langue, "fr");
  assert.equal(appareilCrazyGames({ countryCode: "DE", device: { type: "tablet" } }, langues).tactile, true);
  assert.deepEqual(appareilCrazyGames(undefined, langues), { pleinEcran: false });
});

function fauxSdk(bloqueur: boolean) {
  const donnees = new Map<string, string>();
  const sdk = {
    init: async () => {},
    environment: "crazygames",
    game: {
      loadingStart() {}, loadingStop() {}, gameplayStart() {}, gameplayStop() {}, happytime() {},
      settings: { muteAudio: false },
      addSettingsChangeListener() {},
    },
    ad: { requestAd() {}, hasAdblock: async () => bloqueur },
    data: { getItem: (c: string) => donnees.get(c) ?? null, setItem: (c: string, v: string) => { donnees.set(c, v); } },
    user: { systemInfo: { countryCode: "FR", device: { type: "mobile" } } },
  };
  return { sdk, donnees };
}

test("l'ancienne partie du navigateur passe une fois dans le module Data", async () => {
  const navigateur = new Map<string, string>([["usine.tatou", "{\"v\":4}"]]);
  const g = globalThis as Record<string, unknown>;
  g.localStorage = { getItem: (c: string) => navigateur.get(c) ?? null, setItem: (c: string, v: string) => { navigateur.set(c, v); } };
  const { sdk, donnees } = fauxSdk(false);
  g.CrazyGames = { SDK: sdk };
  try {
    const pilote = piloteCrazyGames("inutile", langues);
    await pilote.init();
    assert.equal(pilote.pubsDisponibles(), true);
    assert.equal(pilote.lire("usine.tatou"), "{\"v\":4}");
    assert.equal(donnees.get("usine.tatou"), "{\"v\":4}");
    pilote.ecrire("usine.tatou", "{\"v\":5}");
    assert.equal(pilote.lire("usine.tatou"), "{\"v\":5}");
    assert.equal(navigateur.get("usine.tatou"), "{\"v\":4}");
    assert.equal(pilote.appareil().langue, "fr");
  } finally {
    delete g.CrazyGames;
    delete g.localStorage;
  }
});

test("un bloqueur de pub cache les pubs sans gêner le jeu", async () => {
  const g = globalThis as Record<string, unknown>;
  g.CrazyGames = { SDK: fauxSdk(true).sdk };
  try {
    const pilote = piloteCrazyGames("inutile", langues);
    await pilote.init();
    assert.equal(pilote.pubsDisponibles(), false);
  } finally {
    delete g.CrazyGames;
  }
});
