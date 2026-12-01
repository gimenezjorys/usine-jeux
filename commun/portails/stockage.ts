// Stockage du navigateur (localStorage) qui ne plante jamais :
// navigation privée, cadre (iframe) aux cookies bloqués ou disque plein donnent juste « rien ».

export interface Stockage {
  lire(cle: string): string | undefined;
  ecrire(cle: string, valeur: string): void;
}

export function stockageNavigateur(): Stockage {
  return {
    lire: (cle) => {
      try {
        return globalThis.localStorage?.getItem(cle) ?? undefined;
      } catch {
        return undefined;
      }
    },
    ecrire: (cle, valeur) => {
      try {
        globalThis.localStorage?.setItem(cle, valeur);
      } catch {
        // stockage refusé : la partie continue sans sauvegarde
      }
    },
  };
}
