// Ce que le temps ou une action a déclenché, pour que l'écran le montre (champs absents : rien à montrer),
// comme les événements de Tatou. Les listes gardent l'ordre où c'est arrivé.
export interface HybrideNe {
  hybride: string;
  parcelles: number[]; // les deux plantes voisines qui l'ont fait naître
  nouvelle: boolean; // recette jamais faite : « ? + ? » se retourne dans l'album
}

export interface MutationTiree {
  parcelle: number;
  mutations: string[];
}

// quand : "annonce" (le bandeau, avant), "debut" ou "fin".
export interface ChangementMeteo {
  temps: string;
  quand: string;
}

export interface EvenementsZou {
  hybride?: HybrideNe[];
  mutation?: MutationTiree[]; // une plante vient de mûrir avec des mutations
  eclair?: number[]; // les parcelles frappées par la foudre
  meteo?: ChangementMeteo[];
  nouvellePlante?: string; // première récolte de cette plante : sa carte d'album se révèle
  pastille?: string[]; // les pastilles de mutation qui viennent de s'allumer sur sa carte
  defiFait?: string[]; // les défis du jour qui viennent d'être remplis
  jardinComplet?: { jardin: string; pieces: number }; // tout un jardin trouvé, payé une fois
  secours?: string; // la partie était bloquée : Zou offre ces graines (secours.ts)
}

export function ajouterHybride(ev: EvenementsZou, h: HybrideNe): void {
  ev.hybride = [...(ev.hybride ?? []), h];
}

export function ajouterMutation(ev: EvenementsZou, m: MutationTiree): void {
  ev.mutation = [...(ev.mutation ?? []), m];
}

export function ajouterEclair(ev: EvenementsZou, parcelle: number): void {
  ev.eclair = [...(ev.eclair ?? []), parcelle];
}

export function ajouterMeteo(ev: EvenementsZou, temps: string, quand: string): void {
  ev.meteo = [...(ev.meteo ?? []), { temps, quand }];
}

export function ajouterDefis(ev: EvenementsZou, ids: string[]): void {
  if (ids[0] !== undefined) ev.defiFait = [...(ev.defiFait ?? []), ...ids];
}
