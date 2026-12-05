// CrazyGames, SDK HTML5 v3. Le script du SDK est chargé ici (seulement dans le zip CrazyGames).
// Si le SDK ne se charge pas (hors ligne, bloqueur), le jeu tourne quand même : sans pub, sauvegarde du navigateur.
// Les règles suivies (contrôle qualité « Full launch ») : jeux/tatou/promo/crazygames-controle.md.
import type { Appareil, Evenement, Pilote } from "./portail.ts";
import { stockageNavigateur } from "./stockage.ts";

interface InfosSysteme {
  countryCode?: string;
  locale?: string; // pas toujours fourni : repli sur le pays
  device?: { type?: string }; // "desktop", "tablet" ou "mobile"
}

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
    hasAdblock(): Promise<boolean>;
  };
  data: {
    getItem(cle: string): string | null;
    setItem(cle: string, valeur: string): void;
  };
  user?: { systemInfo?: InfosSysteme };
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

type AppelJeu = "loadingStart" | "loadingStop" | "gameplayStart" | "gameplayStop" | "happytime";

const appels: Record<Evenement, AppelJeu> = {
  chargementDebut: "loadingStart",
  chargementFin: "loadingStop",
  partieDebut: "gameplayStart",
  partieFin: "gameplayStop",
  momentFort: "happytime",
};

export interface LanguesCrazyGames {
  languesParPays: Record<string, string>; // code pays du SDK → langue du jeu
  langueSecours: string; // l'anglais, exigé par CrazyGames
}

// La langue et les commandes viennent de systemInfo (CrazyGames refuse ontouchstart et maxTouchPoints).
// Pas de bouton plein écran à nous : CrazyGames fournit le sien.
export function appareilCrazyGames(infos: InfosSysteme | undefined, langues: LanguesCrazyGames): Appareil {
  if (!infos) return { pleinEcran: false };
  const locale = infos.locale?.split(/[-_]/)[0]?.toLowerCase();
  const pays = infos.countryCode ? langues.languesParPays[infos.countryCode.toUpperCase()] : undefined;
  const type = infos.device?.type?.toLowerCase();
  return {
    langue: locale || pays || langues.langueSecours,
    tactile: type === undefined ? undefined : type !== "desktop",
    pleinEcran: false,
  };
}

export function piloteCrazyGames(adresseSdk: string, langues: LanguesCrazyGames): Pilote {
  const secours = stockageNavigateur();
  let sdk: SdkCrazyGames | undefined;
  let bloqueur = false;

  function appeler(nom: Evenement): void {
    try {
      sdk?.game[appels[nom]]();
    } catch {
      // un événement perdu ne doit jamais arrêter le jeu
    }
  }

  // Le module Data du SDK garde la partie ; une ancienne partie du navigateur y est recopiée une fois.
  function lireDonnees(sdkPret: SdkCrazyGames, cle: string): string | undefined {
    const valeur = sdkPret.data.getItem(cle);
    if (valeur !== null && valeur !== undefined) return valeur;
    const ancienne = secours.lire(cle);
    if (ancienne !== undefined) sdkPret.data.setItem(cle, ancienne);
    return ancienne;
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
      try {
        bloqueur = sdk ? await sdk.ad.hasAdblock() : false;
      } catch {
        bloqueur = false;
      }
    },
    // Bloqueur de pub : jamais puni, les boutons de pub disparaissent seulement.
    pubsDisponibles: () => sdk !== undefined && sdk.environment !== "disabled" && !bloqueur,
    evenement: appeler,
    montrerPub: (type, debut) =>
      new Promise((fin) => {
        if (!sdk) return fin(false);
        sdk.ad.requestAd(type === "recompensee" ? "rewarded" : "midgame", {
          adStarted: debut,
          adFinished: () => fin(true),
          adError: () => fin(false), // le jeu continue, sans récompense
        });
      }),
    lire: (cle) => {
      if (!sdk) return secours.lire(cle);
      try {
        return lireDonnees(sdk, cle);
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
    appareil: () => {
      try {
        return appareilCrazyGames(sdk?.user?.systemInfo, langues);
      } catch {
        return { pleinEcran: false };
      }
    },
  };
}
