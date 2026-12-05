// Les attentes entre deux pubs, pour tous les jeux. Le cœur dit si une pub peut être proposée ; l'affichage l'ouvre
// par le SDK du portail et n'appelle la récompense que si la pub a été vue jusqu'au bout. Le temps est celui que le
// jeu choisit (secondes de jeu en général), toujours le même pour un jeu. Forme sauvegardable : une liste simple.
export interface PubVue {
  id: string;
  quand: number; // la dernière fois (secondes)
}

export interface AttentesPubs {
  vues: PubVue[];
}

export interface ReglagePub {
  attenteSecondes: number; // au moins ce temps entre deux fois
  debutSecondes?: number; // jamais avant ce moment (les premières minutes de la partie)
}

export function creerAttentesPubs(): AttentesPubs {
  return { vues: [] };
}

// La dernière fois que cette pub a été vue (undefined : jamais).
export function derniereFois(attentes: AttentesPubs, id: string): number | undefined {
  return attentes.vues.find((v) => v.id === id)?.quand;
}

export function peutPub(attentes: AttentesPubs, id: string, maintenant: number, reglage: ReglagePub): boolean {
  if (maintenant < (reglage.debutSecondes ?? 0)) return false;
  const avant = derniereFois(attentes, id);
  return avant === undefined || maintenant - avant >= reglage.attenteSecondes || maintenant < avant;
}

// La pub vient d'être vue : son attente repart.
export function notePub(attentes: AttentesPubs, id: string, maintenant: number): void {
  const vue = attentes.vues.find((v) => v.id === id);
  if (vue === undefined) attentes.vues.push({ id, quand: maintenant });
  else vue.quand = maintenant;
}

// Secondes avant que la pub puisse revenir (0 : maintenant).
export function attentePub(attentes: AttentesPubs, id: string, maintenant: number, reglage: ReglagePub): number {
  const debut = (reglage.debutSecondes ?? 0) - maintenant;
  const avant = derniereFois(attentes, id);
  const reste = avant === undefined || maintenant < avant ? 0 : reglage.attenteSecondes - (maintenant - avant);
  return reste > debut ? (reste > 0 ? reste : 0) : debut > 0 ? debut : 0;
}
