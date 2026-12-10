import { test } from "node:test";
import assert from "node:assert/strict";
import { appareilArkadium, CLE_ARKADIUM, montrerPubArkadium, piloteArkadium } from "../arkadium.ts";

function fauxSdk(options: { recompense?: number; rangement?: Record<string, unknown> } = {}) {
  const appels: string[] = [];
  const rappels = new Map<string, () => void>();
  const rangement = options.rangement ?? {};
  const sdk = {
    lifecycle: {
      onTestReady: async () => { appels.push("onTestReady"); },
      onGameStart: async () => { appels.push("onGameStart"); },
      LifecycleEvent: { GAME_PAUSE: "GAME_PAUSE", GAME_RESUME: "GAME_RESUME" },
      registerEventCallback: (e: string, r: () => void) => { rappels.set(e, r); },
    },
    ads: {
      showInterstitialAd: async () => { appels.push("interstitiel"); },
      showRewardAd: async () => { appels.push("recompensee"); return { value: options.recompense ?? 1 }; },
    },
    persistence: {
      getLocalStorageItem: async (cle: string) => rangement[cle] ?? null,
      setLocalStorageItem: async (cle: string, valeur: string) => { rangement[cle] = valeur; appels.push(`set ${cle}`); },
    },
  };
  return { sdk, appels, rappels, rangement };
}

async function avecSdk(sdk: unknown, faire: () => Promise<void>): Promise<void> {
  const g = globalThis as Record<string, unknown>;
  g.ArkadiumGameSDK = { getInstance: async () => sdk };
  try {
    await faire();
  } finally {
    delete g.ArkadiumGameSDK;
  }
}

test("onTestReady au chargement, onGameStart une seule fois par chargement", async () => {
  const { sdk, appels } = fauxSdk();
  await avecSdk(sdk, async () => {
    const pilote = piloteArkadium();
    await pilote.init();
    pilote.evenement("chargementDebut");
    pilote.evenement("chargementFin");
    pilote.evenement("partieDebut");
    pilote.evenement("partieFin");
    pilote.evenement("partieDebut");
    pilote.evenement("momentFort");
    await new Promise((fin) => setTimeout(fin, 0));
    assert.deepEqual(appels, ["onTestReady", "onGameStart"]);
    assert.equal(pilote.pubsDisponibles(), true);
  });
});

test("la récompense seulement si le SDK rend value 1, et la pub coupe le jeu dès la demande", async () => {
  let debuts = 0;
  assert.equal(await montrerPubArkadium(fauxSdk({ recompense: 1 }).sdk, "recompensee", () => debuts++), true);
  assert.equal(await montrerPubArkadium(fauxSdk({ recompense: 0 }).sdk, "recompensee", () => debuts++), false);
  assert.equal(await montrerPubArkadium(fauxSdk().sdk, "pause", () => debuts++), true);
  assert.equal(debuts, 3);
});

test("une pub qui plante ne fait rien gagner et ne casse pas le jeu", async () => {
  const { sdk } = fauxSdk();
  sdk.ads.showRewardAd = async () => { throw new Error("pas de pub"); };
  await avecSdk(sdk, async () => {
    const pilote = piloteArkadium();
    await pilote.init();
    assert.equal(await pilote.montrerPub("recompensee", () => {}), false);
  });
});

test("la sauvegarde passe par le SDK : une lecture au début, une écriture groupée", async () => {
  const { sdk, appels, rangement } = fauxSdk({ rangement: { [CLE_ARKADIUM]: JSON.stringify({ "usine.son": "coupe" }) } });
  await avecSdk(sdk, async () => {
    const pilote = piloteArkadium();
    await pilote.init();
    assert.equal(pilote.lire("usine.son"), "coupe");
    pilote.ecrire("usine.langue", "fr");
    pilote.ecrire("partie", "{}");
    assert.deepEqual(appels, []);
    await new Promise((fin) => setTimeout(fin, 1100));
    assert.deepEqual(appels, [`set ${CLE_ARKADIUM}`]);
    assert.deepEqual(JSON.parse(rangement[CLE_ARKADIUM] as string), { "usine.son": "coupe", "usine.langue": "fr", partie: "{}" });
  });
});

test("pause demandée par l'Arena, pas de plein écran à nous", async () => {
  const { sdk, rappels } = fauxSdk();
  await avecSdk(sdk, async () => {
    const pilote = piloteArkadium();
    await pilote.init();
    const pauses: boolean[] = [];
    pilote.ecouterPause?.((p) => pauses.push(p));
    rappels.get("GAME_PAUSE")?.();
    rappels.get("GAME_RESUME")?.();
    assert.deepEqual(pauses, [true, false]);
  });
  assert.deepEqual(appareilArkadium(), { pleinEcran: false });
});

test("sans SDK (bloqueur, hors ligne) : pas de pub, le jeu tourne", async () => {
  const pilote = piloteArkadium();
  await pilote.init();
  assert.equal(pilote.pubsDisponibles(), false);
  assert.equal(await pilote.montrerPub("pause", () => {}), false);
  pilote.evenement("chargementFin");
});
