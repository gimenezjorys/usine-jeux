// CrazyGames, SDK HTML5 v3. Le script du SDK est chargé ici (seulement dans le zip CrazyGames).
// Si le SDK ne se charge pas (hors ligne, bloqueur), le jeu tourne quand même : sans pub, sauvegarde du navigateur.
import type { Evenement, Pilote } from "./portail.ts";
import { stockageNavigateur } from "./stockage.ts";

interface SdkCrazyGames {
  init(): Promise<void>;
  environment: string; // "local", "crazygames" ou "disabled"
  game: {
    loadingStart(): void;
    loadingStop(): void;
    gameplayStart(): void;
    gameplayStop(): void;
    happytime(): void;
    settings: { muteAudio: boolean };
    addSettingsChangeListener(rappel: () => void): void;
  };
  ad: {
    requestAd(type: "midgame" | "rewarded", rappels: { adStarted(): void; adFinished(): void; adError(erreur: unknown): void }): void;
  };
  data: {
    getItem(cle: string): string | null;
    setItem(cle: string, valeur: string): void;
  };
}

type FenetreCrazyGames = typeof globalThis & { CrazyGames?: { SDK: SdkCrazyGames } };

function chargerScript(adresse: string): Promise<void> {
  return new Promise((fini, echec) => {
    const script = document.createElement("script");
    script.src = adresse;
    script.onload = () => fini();
    script.onerror = () => echec(new Error(`SDK CrazyGames introuvable : ${adresse}`));
    document.head.appendChild(script);
  });
}

const appels: Record<Evenement, keyof SdkCrazyGames["game"]> = {
  chargementDebut: "loadingStart",
  chargementFin: "loadingStop",
  partieDebut: "gameplayStart",
  partieFin: "gameplayStop",
  momentFort: "happytime",
};

export function piloteCrazyGames(adresseSdk: string): Pilote {
  const secours = stockageNavigateur();
  let sdk: SdkCrazyGames | undefined;

  function appeler(nom: Evenement): void {
    try {
      const methode = sdk?.game[appels[nom]];
      if (typeof methode === "function") methode.call(sdk?.game);
    } catch {
      // un événement perdu ne doit jamais arrêter le jeu
    }
  }

  return {
    nom: "crazygames",
    init: async () => {
      try {
        const fenetre = globalThis as FenetreCrazyGames;
        if (!fenetre.CrazyGames) await chargerScript(adresseSdk);
        await fenetre.CrazyGames?.SDK.init();
        sdk = fenetre.CrazyGames?.SDK;
      } catch (erreur) {
        console.warn(erreur);
        sdk = undefined;
      }
    },
    pubsDisponibles: () => sdk !== undefined && sdk.environment !== "disabled",
    evenement: appeler,
    montrerPub: (type, debut) =>
      new Promise((fin) => {
        if (!sdk) return fin(false);
        sdk.ad.requestAd(type === "recompensee" ? "rewarded" : "midgame", {
          adStarted: debut,
          adFinished: () => fin(true),
          adError: () => fin(false),
        });
      }),
    lire: (cle) => {
      if (!sdk) return secours.lire(cle);
      try {
        return sdk.data.getItem(cle) ?? undefined;
      } catch {
        return secours.lire(cle);
      }
    },
    ecrire: (cle, valeur) => {
      if (!sdk) return secours.ecrire(cle, valeur);
      try {
        sdk.data.setItem(cle, valeur);
      } catch {
        secours.ecrire(cle, valeur);
      }
    },
    ecouterSon: (rappel) => {
      if (!sdk) return;
      const sdkPret = sdk;
      rappel(sdkPret.game.settings.muteAudio);
      sdkPret.game.addSettingsChangeListener(() => rappel(sdkPret.game.settings.muteAudio));
    },
  };
}
