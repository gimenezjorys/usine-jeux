// Arkadium, SDK v2 (JavaScript, par l'adresse de reglages.json, posé dans le <head> du zip par vite.config.ts).
// Arkadium sert le jeu dans son « Arena » (son site et ses 300 partenaires). Ses règles (docs/publication/README.md,
// partie 7 bis) : les étapes de la partie dites au SDK (onTestReady sinon l'Arena reste voilée, onGameStart une fois),
// la sauvegarde par le SDK seulement, aucun lien vers l'extérieur, pas de bouton plein écran, son coupé quand la
// fenêtre perd le focus, pause quand l'Arena la demande.
// Si le SDK manque (hors ligne, bloqueur), le jeu tourne quand même : sans pub, sauvegarde du navigateur.
import type { Appareil, Evenement, Pilote, TypePub } from "./portail.ts";
import { lireBloc } from "./playgama.ts";
import { stockageNavigateur } from "./stockage.ts";

interface SdkArkadium {
  lifecycle: {
    onTestReady(): Promise<unknown> | void;
    onGameStart(): Promise<unknown> | void;
    LifecycleEvent?: Record<string, string>;
    registerEventCallback?(evenement: string, rappel: () => void): void;
  };
  ads: {
    showInterstitialAd(options?: { duration?: number; placementId?: string }): Promise<unknown>;
    showRewardAd(options?: { duration?: number; placementId?: string }): Promise<{ value?: number } | undefined>;
  };
  persistence?: {
    getLocalStorageItem(cle: string): Promise<unknown>;
    setLocalStorageItem(cle: string, valeur: string): Promise<unknown>;
  };
}

type FenetreArkadium = typeof globalThis & { ArkadiumGameSDK?: { getInstance(): Promise<SdkArkadium> } };

// Nos clés (sauvegarde, son, langue…) rangées dans une seule clé du SDK, comme sur Playgama.
export const CLE_ARKADIUM = "usine";
const DELAI_ECRITURE_MS = 1000;
const ATTENTE_SDK_MS = 5000; // l'Arena demande un jeu jouable en 5 s : on n'attend pas le SDK plus longtemps

// Le SDK donne ses réponses en promesse, parfois rien : une erreur ou un refus ne doit jamais arrêter le jeu.
async function sansRisque<T>(faire: () => Promise<T> | T | void): Promise<T | undefined> {
  try {
    return (await faire()) ?? undefined;
  } catch {
    return undefined;
  }
}

async function attendre<T>(promesse: Promise<T>, ms: number): Promise<T | undefined> {
  let minuteur: ReturnType<typeof setTimeout> | undefined;
  const delai = new Promise<undefined>((fin) => { minuteur = setTimeout(() => fin(undefined), ms); });
  try {
    return await Promise.race([promesse, delai]);
  } finally {
    clearTimeout(minuteur);
  }
}

// Une pub Arkadium : la promesse se résout quand la pub est finie. Récompensée : value 1 = gagnée.
export async function montrerPubArkadium(sdk: SdkArkadium, type: TypePub, debut: () => void): Promise<boolean> {
  debut(); // le SDK ne dit pas quand la pub s'ouvre : son coupé et horloge arrêtée dès la demande
  if (type === "pause") {
    await sdk.ads.showInterstitialAd({ placementId: "pause" });
    return true;
  }
  const resultat = await sdk.ads.showRewardAd({ placementId: "recompense" });
  return resultat?.value === 1;
}

// Arkadium interdit le bouton plein écran du jeu ; langue et commandes : le jeu les devine.
export function appareilArkadium(): Appareil {
  return { pleinEcran: false };
}

export function piloteArkadium(): Pilote {
  const navigateur = stockageNavigateur();
  let sdk: SdkArkadium | undefined;
  let bloc: Record<string, string> | undefined; // undefined : pas de stockage du SDK, on garde celui du navigateur
  let minuteur: ReturnType<typeof setTimeout> | undefined;
  let partieAnnoncee = false; // onGameStart : une seule fois par chargement

  const envoyer = (): void => {
    clearTimeout(minuteur);
    minuteur = undefined;
    const persistance = sdk?.persistence;
    if (!persistance || !bloc) return;
    const texte = JSON.stringify(bloc);
    void sansRisque(() => persistance.setLocalStorageItem(CLE_ARKADIUM, texte));
  };

  const evenement = (nom: Evenement): void => {
    if (!sdk) return;
    const cycle = sdk.lifecycle;
    if (nom === "chargementFin") void sansRisque(() => cycle.onTestReady());
    if (nom === "partieDebut" && !partieAnnoncee) {
      partieAnnoncee = true;
      void sansRisque(() => cycle.onGameStart());
    }
  };

  return {
    nom: "arkadium",
    init: async () => {
      const fenetre = globalThis as FenetreArkadium;
      sdk = await sansRisque(() => (fenetre.ArkadiumGameSDK ? attendre(fenetre.ArkadiumGameSDK.getInstance(), ATTENTE_SDK_MS) : undefined));
      const persistance = sdk?.persistence;
      if (!persistance) return;
      bloc = lireBloc(await sansRisque(() => attendre(persistance.getLocalStorageItem(CLE_ARKADIUM), ATTENTE_SDK_MS)));
      if (typeof document !== "undefined") {
        document.addEventListener("visibilitychange", () => { if (document.hidden && minuteur !== undefined) envoyer(); });
      }
    },
    pubsDisponibles: () => sdk !== undefined,
    evenement,
    montrerPub: async (type, debut) => {
      if (!sdk) return false;
      const fini = sdk;
      return (await sansRisque(() => montrerPubArkadium(fini, type, debut))) ?? false;
    },
    lire: (cle) => (bloc ? bloc[cle] : navigateur.lire(cle)),
    ecrire: (cle, valeur) => {
      if (!bloc) return navigateur.ecrire(cle, valeur);
      if (bloc[cle] === valeur) return;
      bloc[cle] = valeur;
      if (minuteur === undefined) minuteur = setTimeout(envoyer, DELAI_ECRITURE_MS);
    },
    // Son coupé quand la fenêtre perd le focus (le joueur touche la page autour du jeu), rendu au retour.
    ecouterSon: (rappel) => {
      if (typeof window === "undefined") return;
      window.addEventListener("blur", () => rappel(true));
      window.addEventListener("focus", () => rappel(false));
    },
    // L'Arena demande une pause (son menu, une fenêtre à elle) : horloge arrêtée et son coupé.
    ecouterPause: (rappel) => {
      const cycle = sdk?.lifecycle;
      const noms = cycle?.LifecycleEvent;
      if (!cycle?.registerEventCallback || !noms) return;
      try {
        if (noms.GAME_PAUSE) cycle.registerEventCallback(noms.GAME_PAUSE, () => rappel(true));
        if (noms.GAME_RESUME) cycle.registerEventCallback(noms.GAME_RESUME, () => rappel(false));
      } catch {
        // pas d'événement de pause : l'onglet caché suffit
      }
    },
    appareil: appareilArkadium,
  };
}
