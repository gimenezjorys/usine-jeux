// Sauvegarde versionnée : { version, donnees } en JSON, écrite par le portail (SDK ou navigateur).
// Une ancienne version passe par migrer() : une ancienne partie s'ouvre toujours.
// Tout est dans des try/catch : une sauvegarde abîmée ou refusée ne casse jamais le jeu.
import type { Stockage } from "../portails/stockage.ts";

export interface Sauvegarde<T> {
  charger(): T | undefined;
  enregistrer(donnees: T): boolean;
}

export interface OptionsSauvegarde<T> {
  cle: string; // par exemple "usine.exemple"
  version: number;
  migrer: (ancienne: unknown, versionAncienne: number) => T;
}

export function creerSauvegarde<T>(stockage: Stockage, options: OptionsSauvegarde<T>): Sauvegarde<T> {
  return {
    charger: () => {
      try {
        const texte = stockage.lire(options.cle);
        if (texte === undefined) return undefined;
        const lu = JSON.parse(texte) as { version?: unknown; donnees?: unknown };
        if (typeof lu.version !== "number" || lu.version > options.version) return undefined;
        if (lu.version === options.version) return lu.donnees as T;
        return options.migrer(lu.donnees, lu.version);
      } catch {
        return undefined;
      }
    },
    enregistrer: (donnees) => {
      try {
        stockage.ecrire(options.cle, JSON.stringify({ version: options.version, donnees }));
        return true;
      } catch {
        return false;
      }
    },
  };
}
