import { test } from "node:test";
import assert from "node:assert/strict";
import { appareilPlaygama, pilotePlaygama, suivrePub } from "../playgama.ts";

function fauxSdk(etats: string[]) {
  const ecouteurs = new Map<string, (v: unknown) => void>();
  const messages: string[] = [];
  const jouer = (evenement: string) => { for (const etat of etats) ecouteurs.get(evenement)?.(etat); };
  const sdk = {
    initialize: async () => {},
    EVENT_NAME: { REWARDED_STATE_CHANGED: "rewarded_state_changed", INTERSTITIAL_STATE_CHANGED: "interstitial_state_changed", AUDIO_STATE_CHANGED: "audio_state_changed" },
    platform: { language: "fr", isAudioEnabled: true, sendMessage: (m: string) => { messages.push(m); }, on() {} },
    device: { type: "mobile" },
    advertisement: {
      on: (e: string, r: (v: unknown) => void) => { ecouteurs.set(e, r); },
      off: (e: string) => { ecouteurs.delete(e); },
      showRewarded: () => jouer("rewarded_state_changed"),
      showInterstitial: () => jouer("interstitial_state_changed"),
    },
  };
  return { sdk, messages };
}

test("la récompense seulement si la pub est allée jusqu'à « rewarded »", async () => {
  let debuts = 0;
  assert.equal(await suivrePub(fauxSdk(["loading", "opened", "rewarded", "closed"]).sdk, "recompensee", () => debuts++), true);
  assert.equal(await suivrePub(fauxSdk(["loading", "opened", "closed"]).sdk, "recompensee", () => debuts++), false);
  assert.equal(await suivrePub(fauxSdk(["loading", "failed"]).sdk, "recompensee", () => debuts++), false);
  assert.equal(await suivrePub(fauxSdk(["opened", "closed"]).sdk, "pause", () => debuts++), true);
  assert.equal(debuts, 3);
});

test("langue et commandes viennent du SDK, le plein écran reste au jeu", () => {
  assert.deepEqual(appareilPlaygama(fauxSdk([]).sdk), { langue: "fr", tactile: true, pleinEcran: true });
  assert.deepEqual(appareilPlaygama(undefined), { langue: undefined, tactile: undefined, pleinEcran: true });
});

test("le jeu prévient Playgama qu'il est prêt et quand on joue", async () => {
  const { sdk, messages } = fauxSdk([]);
  const g = globalThis as Record<string, unknown>;
  g.bridge = sdk;
  try {
    const pilote = pilotePlaygama("inutile");
    await pilote.init();
    pilote.evenement("chargementFin");
    pilote.evenement("partieDebut");
    pilote.evenement("momentFort");
    assert.deepEqual(messages, ["game_ready", "gameplay_started"]);
    assert.equal(pilote.pubsDisponibles(), true);
  } finally {
    delete g.bridge;
  }
});
