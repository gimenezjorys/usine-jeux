import { test } from "node:test";
import assert from "node:assert/strict";
import { appareilPlaygama, CLE_BRIDGE, lireBloc, pilotePlaygama, suivrePub } from "../playgama.ts";

async function avecBridge(sdk: unknown, faire: () => Promise<void>): Promise<void> {
  const g = globalThis as Record<string, unknown>;
  g.bridge = sdk;
  try {
    await faire();
  } finally {
    delete g.bridge;
  }
}

function fauxSdk(etats: string[], rangement: Record<string, string> = {}) {
  const ecouteurs = new Map<string, (v: unknown) => void>();
  const messages: string[] = [];
  const progression: number[] = [];
  const ecritures: string[] = [];
  const jouer = (evenement: string) => { for (const etat of etats) ecouteurs.get(evenement)?.(etat); };
  const sdk = {
    initialize: async () => {},
    setGameLoadingProgress: (p: number) => { progression.push(p); },
    EVENT_NAME: { REWARDED_STATE_CHANGED: "rewarded_state_changed", INTERSTITIAL_STATE_CHANGED: "interstitial_state_changed", AUDIO_STATE_CHANGED: "audio_state_changed", PAUSE_STATE_CHANGED: "pause_state_changed" },
    storage: {
      get: async (cles: string[]) => cles.map((c) => rangement[c] ?? null),
      set: async (cles: string[], valeurs: string[]) => { cles.forEach((c, i) => { rangement[c] = valeurs[i]!; ecritures.push(c); }); },
    },
    platform: { language: "fr", isAudioEnabled: true, sendMessage: (m: string) => { messages.push(m); }, on() {} },
    device: { type: "mobile" },
    advertisement: {
      on: (e: string, r: (v: unknown) => void) => { ecouteurs.set(e, r); },
      off: (e: string) => { ecouteurs.delete(e); },
      showRewarded: () => jouer("rewarded_state_changed"),
      showInterstitial: () => jouer("interstitial_state_changed"),
    },
  };
  return { sdk, messages, progression, ecritures, rangement };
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

test("le jeu dit sa progression puis game_ready, et rien d'inconnu de Bridge v2", async () => {
  const { sdk, messages, progression } = fauxSdk([]);
  await avecBridge(sdk, async () => {
    const pilote = pilotePlaygama();
    await pilote.init();
    pilote.evenement("chargementDebut");
    pilote.evenement("chargementFin");
    pilote.evenement("partieDebut");
    pilote.evenement("momentFort");
    assert.deepEqual(progression, [10, 100]);
    assert.deepEqual(messages, ["game_ready"]);
    assert.equal(pilote.pubsDisponibles(), true);
  });
});

test("la sauvegarde passe par le stockage de Bridge : un get au début, un set groupé", async () => {
  const { sdk, ecritures, rangement } = fauxSdk([], { [CLE_BRIDGE]: JSON.stringify({ "usine.son": "coupe" }) });
  await avecBridge(sdk, async () => {
    const pilote = pilotePlaygama();
    await pilote.init();
    assert.equal(pilote.lire("usine.son"), "coupe");
    pilote.ecrire("usine.langue", "fr");
    pilote.ecrire("partie", "{}");
    assert.equal(pilote.lire("partie"), "{}");
    assert.deepEqual(ecritures, []); // pas encore : une seconde après le dernier changement
    await new Promise((fin) => setTimeout(fin, 1100));
    assert.deepEqual(ecritures, [CLE_BRIDGE]);
    assert.deepEqual(JSON.parse(rangement[CLE_BRIDGE]!), { "usine.son": "coupe", "usine.langue": "fr", partie: "{}" });
  });
});

test("un bloc abîmé ou déjà objet se lit sans planter", () => {
  assert.deepEqual(lireBloc(null), {});
  assert.deepEqual(lireBloc("pas du json"), {});
  assert.deepEqual(lireBloc({ a: "1", b: 2 }), { a: "1" });
});

test("pause demandée par le portail et pas de récompensée là où elle n'existe pas", async () => {
  const { sdk } = fauxSdk([]);
  let pauseRappel: ((v: unknown) => void) | undefined;
  sdk.platform.on = ((e: string, r: (v: unknown) => void) => { if (e === "pause_state_changed") pauseRappel = r; }) as typeof sdk.platform.on;
  (sdk.advertisement as Record<string, unknown>).isRewardedSupported = false;
  await avecBridge(sdk, async () => {
    const pilote = pilotePlaygama();
    await pilote.init();
    const pauses: boolean[] = [];
    pilote.ecouterPause?.((p) => pauses.push(p));
    pauseRappel?.(true);
    pauseRappel?.(false);
    assert.deepEqual(pauses, [true, false]);
    assert.equal(pilote.pubsDisponibles(), false);
  });
});
