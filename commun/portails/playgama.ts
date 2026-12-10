// Playgama, SDK « Bridge » v2 (JavaScript pur). Le script est posé dans le <head> du zip Playgama
// (vite.config.ts, avec playgama-bridge-config.json) : Playgama exige qu'il passe avant le jeu, jamais injecté.
// Playgama redistribue le jeu sur ses partenaires (YouTube Playables, MSN, Y8…) : Bridge parle à chacun.
// Si le SDK manque (hors ligne, bloqueur), le jeu tourne quand même : sans pub, sauvegarde du navigateur.
// Sauvegarde : Playgama exige le stockage de Bridge (exigence 3.2.1). Bridge lit en asynchrone, notre interface
// lit tout de suite : toutes nos clés tiennent dans une seule clé Bridge, lue une fois à l'init (un seul get),
// gardée en mémoire, et réécrite d'un bloc une seconde après le dernier changement (ou quand l'onglet se cache).
import type { Appareil, Evenement, Pilote, TypePub } from "./portail.ts";
import { stockageNavigateur } from "./stockage.ts";

type Rappel = (valeur: unknown) => void;

interface SdkPlaygama {
  initialize(): Promise<void>;
  setGameLoadingProgress?(pourcent: number): void;
  EVENT_NAME: Record<string, string>;
  platform: {
    id?: string;
    language?: string;
    isAudioEnabled?: boolean;
    sendMessage(message: string): void;
    on(evenement: string, rappel: Rappel): void;
  };
  device?: { type?: string };
  storage?: {
    get(cles: string[]): Promise<unknown[]>;
    set(cles: string[], valeurs: string[]): Promise<unknown>;
  };
  advertisement: {
    isRewardedSupported?: boolean;
    showInterstitial(placement?: string): void;
    showRewarded(placement?: string): void;
    on(evenement: string, rappel: Rappel): void;
    off?(evenement: string, rappel: Rappel): void;
  };
}

type FenetrePlaygama = typeof globalThis & { bridge?: SdkPlaygama };

// Bridge v2 ne connaît pas « gameplay_started/stopped » : seul game_ready part, après la barre à 100 %.
const messages: Partial<Record<Evenement, string>> = {
  chargementFin: "game_ready",
};

// Nos clés (sauvegarde, son, langue…) rangées dans une seule clé Bridge : un get au démarrage, un set par lot.
export const CLE_BRIDGE = "usine";
const DELAI_ECRITURE_MS = 1000;

// Ce que Bridge rend pour notre clé : du texte JSON, déjà un objet (certains partenaires), ou rien.
export function lireBloc(valeur: unknown): Record<string, string> {
  try {
    const objet: unknown = typeof valeur === "string" ? JSON.parse(valeur) : valeur;
    if (!objet || typeof objet !== "object") return {};
    const bloc: Record<string, string> = {};
    for (const [cle, v] of Object.entries(objet)) if (typeof v === "string") bloc[cle] = v;
    return bloc;
  } catch {
    return {};
  }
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

export function pilotePlaygama(): Pilote {
  const navigateur = stockageNavigateur();
  let sdk: SdkPlaygama | undefined;
  let bloc: Record<string, string> | undefined; // undefined : pas de stockage Bridge, on garde celui du navigateur
  let minuteur: ReturnType<typeof setTimeout> | undefined;

  const envoyer = (): void => {
    clearTimeout(minuteur);
    minuteur = undefined;
    if (!sdk?.storage || !bloc) return;
    sdk.storage.set([CLE_BRIDGE], [JSON.stringify(bloc)]).catch(() => {
      // écriture refusée : la partie continue, la prochaine écriture réessaie
    });
  };

  const progression = (pourcent: number): void => {
    try {
      sdk?.setGameLoadingProgress?.(pourcent);
    } catch {
      // pas de barre côté portail : rien de grave
    }
  };

  return {
    nom: "playgama",
    init: async () => {
      const fenetre = globalThis as FenetrePlaygama;
      try {
        await fenetre.bridge?.initialize();
        sdk = fenetre.bridge;
      } catch (erreur) {
        console.warn(erreur);
        sdk = undefined;
      }
      if (!sdk?.storage) return;
      try {
        const [valeur] = await sdk.storage.get([CLE_BRIDGE]);
        bloc = lireBloc(valeur);
      } catch {
        bloc = {};
      }
      if (typeof document !== "undefined") {
        document.addEventListener("visibilitychange", () => { if (document.hidden && minuteur !== undefined) envoyer(); });
      }
    },
    pubsDisponibles: () => sdk !== undefined && sdk.advertisement.isRewardedSupported !== false,
    evenement: (nom) => {
      if (nom === "chargementDebut") progression(10);
      if (nom === "chargementFin") progression(100);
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
    lire: (cle) => (bloc ? bloc[cle] : navigateur.lire(cle)),
    ecrire: (cle, valeur) => {
      if (!bloc) return navigateur.ecrire(cle, valeur);
      if (bloc[cle] === valeur) return;
      bloc[cle] = valeur;
      if (minuteur === undefined) minuteur = setTimeout(envoyer, DELAI_ECRITURE_MS);
    },
    ecouterSon: (rappel) => {
      if (!sdk) return;
      try {
        if (sdk.platform.isAudioEnabled === false) rappel(true);
        sdk.platform.on(sdk.EVENT_NAME.AUDIO_STATE_CHANGED, (actif) => rappel(actif === false));
      } catch {
        // pas d'événement de son : le bouton du jeu suffit
      }
    },
    // Le portail demande une pause (il ouvre un menu, une autre fenêtre) : horloge arrêtée et son coupé.
    ecouterPause: (rappel) => {
      if (!sdk) return;
      try {
        sdk.platform.on(sdk.EVENT_NAME.PAUSE_STATE_CHANGED, (pause) => rappel(pause === true));
      } catch {
        // pas d'événement de pause : l'onglet caché suffit
      }
    },
    appareil: () => appareilPlaygama(sdk),
  };
}
