// Récolter dans le panier, et vendre tout le panier à l'étal.
import { ajouter, plancher } from "../../../commun/coeur/index.ts";
import type { EquilibrageZou } from "./equilibrage.ts";
import { valeurEffet } from "./equilibrage.ts";
import type { Partie } from "./partie.ts";
import type { Raison } from "./jardin.ts";
import { jardinDe, etatDe, apresRecolte, refuse } from "./jardin.ts";
import { graineDuJour } from "./quotidien.ts";
import { bonusAlbum, multiplicateurRenaissance } from "../../../commun/coeur/index.ts";
import type { EvenementsZou } from "./evenements.ts";
import { ajouterDefis } from "./evenements.ts";
import { noterRecolte, compterDefiZou, preparerJour } from "./revenir.ts";
import { rendreGraine } from "./croisements.ts";

// Une récolte dans le panier : la plante et ses mutations (J4).
export interface Recolte {
  plante: string;
  mutations: string[];
}

export function capacitePanier(partie: Partie, eq: EquilibrageZou): number {
  return plancher(valeurEffet(eq, partie.ameliorations, "capacite"));
}

export function remplissagePanier(partie: Partie): number {
  let n = 0;
  for (const _ of partie.panier) n += 1;
  return n;
}

export function panierPlein(partie: Partie, eq: EquilibrageZou): boolean {
  return remplissagePanier(partie) >= capacitePanier(partie, eq);
}

// Les événements : nouvellePlante, pastille, defiFait, jardinComplet (evenements.ts).
export interface ResultatRecolte extends EvenementsZou {
  ok: boolean;
  raison: Raison;
  plante: string;
  fanee: boolean; // c'était la dernière récolte : la parcelle est libre
  nouvelle: boolean; // première récolte de cette plante (sa carte d'album se révèle)
  mutations: string[]; // celles de cette récolte
  graineRendue: boolean; // un hybride a rendu sa graine
}

// Une plante mûre va dans le panier. Panier plein : la récolte reste sur la plante.
export function recolter(partie: Partie, eq: EquilibrageZou, index: number): ResultatRecolte {
  const parcelle = jardinDe(eq, index) === undefined ? undefined : partie.parcelles[index];
  const echec = (raison: Raison): ResultatRecolte => ({ ...refuse(raison), plante: "", fanee: false, nouvelle: false, mutations: [], graineRendue: false });
  if (parcelle === undefined) return echec("inconnu");
  if (etatDe(eq, parcelle) !== "mure") return echec("pasMure");
  if (panierPlein(partie, eq)) return echec("panierPlein");
  const plante = parcelle.plante;
  const mutations = parcelle.mutations.filter(() => true);
  partie.panier.push({ plante, mutations: mutations.filter(() => true) });
  const ev: EvenementsZou = {};
  noterRecolte(partie, eq, plante, mutations, ev);
  ajouterDefis(ev, compterDefiZou(partie, "recolter", 1));
  let n = 0;
  for (const _ of mutations) n += 1;
  if (n > 0) ajouterDefis(ev, compterDefiZou(partie, "mutations", n));
  if (mutations.includes("geante")) ajouterDefis(ev, compterDefiZou(partie, "geantes", 1));
  apresRecolte(eq, parcelle);
  const graineRendue = rendreGraine(partie, eq, plante);
  return {
    ...ev, ok: true, raison: "", plante, fanee: parcelle.recoltes <= 0, nouvelle: ev.nouvellePlante !== undefined, mutations, graineRendue,
  };
}

// Le prix d'une récolte : prix × mutations × graine du jour × bonus d'album × renaissance (bonus des renaissances
// et boost « fortune ») ; sans la vente double.
export function prixRecolte(partie: Partie, eq: EquilibrageZou, recolte: Recolte, jour: number): number {
  const ressource = eq.ressources.find((r) => r.id === recolte.plante);
  if (ressource === undefined) return 0;
  let prix = ressource.prixVente;
  for (const id of recolte.mutations) {
    const mutation = eq.jardin.mutations.find((m) => m.id === id);
    if (mutation !== undefined) prix *= mutation.multiplicateur;
  }
  if (graineDuJour(eq, jour, partie) === recolte.plante) prix *= eq.jardin.quotidien.multiplicateurGraineDuJour;
  const reglage = eq.jardin.album;
  const album = bonusAlbum(partie.album, recolte.plante, { bonusParMarque: reglage.bonusParMarque, bonusMax: reglage.bonusMax });
  return prix * album * multiplicateurRenaissance(partie.renaissance, eq.renaissance, "fortune");
}

// Événement : defiFait (« vendre pour … pièces d'un coup »).
export interface ResultatVente extends EvenementsZou {
  ok: boolean;
  raison: Raison;
  pieces: number;
}

// Vend tout le panier (× 2 si la pub « Vente × 2 » a été vue) ; renvoie les pièces gagnées.
export function vendrePanier(partie: Partie, eq: EquilibrageZou, jour: number): ResultatVente {
  preparerJour(partie, eq, jour);
  if (remplissagePanier(partie) === 0) return { ...refuse("panierVide"), pieces: 0 };
  let total = 0;
  for (const recolte of partie.panier) total += prixRecolte(partie, eq, recolte, jour);
  if (partie.venteDouble) total *= eq.jardin.pubs.venteDouble.multiplicateur;
  const gain = plancher(total);
  partie.panier = [];
  partie.venteDouble = false;
  ajouter(partie.etat.stock, eq.monnaie, gain);
  const ev: EvenementsZou = {};
  ajouterDefis(ev, compterDefiZou(partie, "vendre", gain, true));
  return { ...ev, ok: true, raison: "", pieces: gain };
}
