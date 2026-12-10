// L'interface Portail : le jeu ne parle qu'à elle, jamais au SDK d'un portail.
// Chaque portail fournit un « pilote » (local, crazygames, itch, playgama, arkadium) ; creerPortail() l'enveloppe
// et fait le travail commun : temps du cœur arrêté et son coupé pendant une pub, pubs de pause espacées.

export type NomPortail = "local" | "crazygames" | "itch" | "playgama" | "arkadium";
export type TypePub = "recompensee" | "pause";
export type Evenement = "chargementDebut" | "chargementFin" | "partieDebut" | "partieFin" | "momentFort";

// Ce que le portail sait de l'appareil du joueur (CrazyGames : systemInfo du SDK).
// langue et tactile absents : le jeu les devine lui-même (navigateur).
export interface Appareil {
  langue?: string;
  tactile?: boolean;
  pleinEcran: boolean; // faux : le portail fournit déjà son bouton plein écran, le jeu cache le sien
}

// Ce que le jeu fait quand une pub commence et finit (arrêter l'horloge, couper le son).
export interface CrochetsPub {
  debutPub(): void;
  finPub(): void;
}

// Ce que chaque portail sait faire. montrerPub appelle debut() quand la pub s'affiche
// et renvoie vrai si elle est allée au bout.
export interface Pilote {
  nom: NomPortail;
  init(): Promise<void>;
  pubsDisponibles(): boolean;
  evenement(nom: Evenement): void;
  montrerPub(type: TypePub, debut: () => void): Promise<boolean>;
  lire(cle: string): string | undefined;
  ecrire(cle: string, valeur: string): void;
  ecouterSon(rappel: (coupe: boolean) => void): void;
  ecouterPause?(rappel: (pause: boolean) => void): void; // le portail demande une pause (Playgama, Arkadium)
  appareil(): Appareil;
}

export interface Portail {
  nom: NomPortail;
  init(): Promise<void>;
  pubsDisponibles(): boolean;
  chargementDebut(): void;
  chargementFin(): void;
  partieDebut(): void;
  partieFin(): void;
  momentFort(): void;
  pubRecompensee(): Promise<boolean>; // vrai : le joueur a gagné sa récompense
  pubPause(): Promise<boolean>; // à un moment calme ; ne fait rien si la dernière est trop récente. Vrai : montrée
  lire(cle: string): string | undefined;
  ecrire(cle: string, valeur: string): void;
  ecouterSon(rappel: (coupe: boolean) => void): void;
  ecouterPause(rappel: (pause: boolean) => void): void;
  appareil(): Appareil;
}

export interface OptionsPortail {
  intervallePubPause: number; // secondes minimum entre deux pubs (pause ou récompensée)
  maintenant: () => number; // en secondes
  delaiPubMax?: number; // secondes : une pub sans réponse après ce délai compte comme finie (sans récompense)
}

export function creerPortail(pilote: Pilote, crochets: CrochetsPub, options: OptionsPortail): Portail {
  let enPartie = false; // ce que le portail sait (gameplayStart / gameplayStop envoyés)
  let voulu = false; // ce que le jeu demande : rejoué à la fin d'une pub
  let enPub = false;
  let pubAffichee = false; // entre adStarted et la fin : aucun gameplayStart ne part
  let dernierePub = options.maintenant(); // pas de pub de pause dès l'arrivée du joueur

  function partie(debut: boolean): void {
    if (enPartie === debut) return;
    enPartie = debut;
    pilote.evenement(debut ? "partieDebut" : "partieFin");
  }

  // Le jeu dit s'il est en partie ; pendant une pub, c'est noté et envoyé à la fin seulement.
  function vouloir(debut: boolean): void {
    voulu = debut;
    if (!pubAffichee) partie(debut);
  }

  async function pub(type: TypePub): Promise<boolean> {
    if (enPub || !pilote.pubsDisponibles()) return false;
    enPub = true;
    let commencee = false;
    let abandonnee = false; // le délai est passé : une réponse tardive du portail est ignorée
    const debut = (): void => {
      if (commencee || abandonnee) return;
      commencee = true;
      pubAffichee = true;
      partie(false);
      crochets.debutPub();
    };
    let minuteur: ReturnType<typeof setTimeout> | undefined;
    const sansReponse = new Promise<boolean>((fin) => {
      if (options.delaiPubMax === undefined) return;
      minuteur = setTimeout(() => { abandonnee = true; fin(false); }, options.delaiPubMax * 1000);
    });
    try {
      return await Promise.race([pilote.montrerPub(type, debut), sansReponse]);
    } catch {
      return false;
    } finally {
      clearTimeout(minuteur);
      if (commencee) {
        crochets.finPub();
        dernierePub = options.maintenant();
      }
      pubAffichee = false;
      partie(voulu);
      enPub = false;
    }
  }

  return {
    nom: pilote.nom,
    init: () => pilote.init(),
    pubsDisponibles: () => pilote.pubsDisponibles(),
    chargementDebut: () => pilote.evenement("chargementDebut"),
    chargementFin: () => pilote.evenement("chargementFin"),
    partieDebut: () => vouloir(true),
    partieFin: () => vouloir(false),
    momentFort: () => pilote.evenement("momentFort"),
    pubRecompensee: () => pub("recompensee"),
    pubPause: async () => {
      if (options.maintenant() - dernierePub < options.intervallePubPause) return false;
      return pub("pause");
    },
    lire: (cle) => pilote.lire(cle),
    ecrire: (cle, valeur) => pilote.ecrire(cle, valeur),
    ecouterSon: (rappel) => pilote.ecouterSon(rappel),
    ecouterPause: (rappel) => pilote.ecouterPause?.(rappel),
    appareil: () => pilote.appareil(),
  };
}
