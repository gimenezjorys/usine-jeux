// itch.io : aucune pub, aucun SDK. Sauvegarde dans le navigateur.
import type { Pilote } from "./portail.ts";
import { stockageNavigateur } from "./stockage.ts";

export function piloteItch(): Pilote {
  const stockage = stockageNavigateur();
  return {
    nom: "itch",
    init: async () => {},
    pubsDisponibles: () => false,
    evenement: () => {},
    montrerPub: async () => false,
    lire: stockage.lire,
    ecrire: stockage.ecrire,
    ecouterSon: () => {},
    appareil: () => ({ pleinEcran: true }),
  };
}
