// Playgama, SDK « Bridge » (JavaScript pur). Le script est chargé ici, seulement dans le zip Playgama.
// Playgama redistribue le jeu sur ses partenaires (YouTube Playables, MSN, Y8…) : Bridge parle à chacun.
// Si le SDK ne se charge pas (hors ligne, bloqueur), le jeu tourne quand même : sans pub.
// Sauvegarde : celle du navigateur (Bridge lit en asynchrone, notre interface lit tout de suite).
import type { Appareil, Evenement, Pilote, TypePub } from "./portail.ts";
import { stockageNavigateur } from "./stockage.ts";

type Rappel = (valeur: unknown) => void;

interface SdkPlaygama {
  initialize(): Promise<void>;
  EVENT_NAME: Record<string, string>;
  platform: {
    id?: string;
    language?: string;
    isAudioEnabled?: boolean;
    sendMessage(message: string): void;
    on(evenement: string, rappel: Rappel): void;
  };
  device?: { type?: string };
  advertisement: {
    showInterstitial(placement?: string): void;
    showRewarded(placement?: string): void;
    on(evenement: string, rappel: Rappel): void;
    off?(evenement: string, rappel: Rappel): void;
  };
}

type FenetrePlaygama = typeof globalThis & { bridge?: SdkPlaygama };

const messages: Partial<Record<Evenement, string>> = {
  chargementFin: "game_ready",
  partieDebut: "gameplay_started",
  partieFin: "gameplay_stopped",
};

function chargerScript(adresse: string): Promise<void> {
  return new Promise((fini, echec) => {
    const script = document.createElement("script");
    script.src = adresse;
    script.onload = () => fini();
    script.onerror = () => echec(new Error(`SDK Playgama introuvable : ${adresse}`));
    document.head.appendChild(script);
  });
}

// La langue et les commandes viennent du SDK ; le jeu garde son bouton plein écran.
export function appareilPlaygama(sdk: SdkPlaygama | undefined): Appareil {
  const type = sdk?.device?.type?.toLowerCase();
  return {
    langue: sdk?.platform.language?.toLowerCase() || undefined,
    tactile: type === undefined ? undefined : type === "mobile" || type === "tablet",
    pleinEcran: true,
  };
}

// Une pub Bridge : on suit ses états. Pause : « opened » puis « closed ». Récompensée : « rewarded » avant « closed ».
export function suivrePub(sdk: SdkPlaygama, type: TypePub, debut: () => void): Promise<boolean> {
  return new Promise((fin) => {
    const recompensee = type === "recompensee";
    const evenement = sdk.EVENT_NAME[recompensee ? "REWARDED_STATE_CHANGED" : "INTERSTITIAL_STATE_CHANGED"];
    let gagne = false;
    let finie = false;
    const rappel: Rappel = (etat) => {
      if (finie) return;
      if (etat === "opened") debut();
      else if (etat === "rewarded") gagne = true;
      else if (etat === "closed" || etat === "failed") {
        finie = true;
        sdk.advertisement.off?.(evenement, rappel);
        fin(etat === "closed" && (gagne || !recompensee));
      }
    };
    sdk.advertisement.on(evenement, rappel);
    if (recompensee) sdk.advertisement.showRewarded();
    else sdk.advertisement.showInterstitial();
  });
}

export function pilotePlaygama(adresseSdk: string): Pilote {
  const stockage = stockageNavigateur();
  let sdk: SdkPlaygama | undefined;

  return {
    nom: "playgama",
    init: async () => {
      try {
        const fenetre = globalThis as FenetrePlaygama;
        if (!fenetre.bridge) await chargerScript(adresseSdk);
        await fenetre.bridge?.initialize();
        sdk = fenetre.bridge;
      } catch (erreur) {
        console.warn(erreur);
        sdk = undefined;
      }
    },
    pubsDisponibles: () => sdk !== undefined,
    evenement: (nom) => {
      const message = messages[nom];
      if (!sdk || !message) return;
      try {
        sdk.platform.sendMessage(message);
      } catch {
        // un message perdu ne doit jamais arrêter le jeu
      }
    },
    montrerPub: async (type, debut) => {
      if (!sdk) return false;
      try {
        return await suivrePub(sdk, type, debut);
      } catch {
        return false;
      }
    },
    lire: stockage.lire,
    ecrire: stockage.ecrire,
    ecouterSon: (rappel) => {
      if (!sdk) return;
      try {
        if (sdk.platform.isAudioEnabled === false) rappel(true);
        sdk.platform.on(sdk.EVENT_NAME.AUDIO_STATE_CHANGED, (actif) => rappel(actif === false));
      } catch {
        // pas d'événement de son : le bouton du jeu suffit
      }
    },
    appareil: () => appareilPlaygama(sdk),
  };
}
