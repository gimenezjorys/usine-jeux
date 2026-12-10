// La graine de secours (Z9 de l'audit) : un joueur sans pièce pour une graine, sans graine en poche, sans plante
// au jardin et le panier vide ne pourrait plus rien faire. Zou lui offre alors des graines (section jardin.secours).
import { quantite, ajouter, zoneOuverte } from "../../../commun/coeur/index.ts";
import type { EquilibrageZou } from "./equilibrage.ts";
import type { Partie } from "./partie.ts";
import { etatDe } from "./jardin.ts";
import { remplissagePanier } from "./panier.ts";

// La graine la moins chère que la boutique vend toujours (sans limite), dans un jardin ouvert.
function prixMinimum(partie: Partie, eq: EquilibrageZou): number {
  let prix = -1;
  for (const p of eq.jardin.plantes) {
    if (!p.boutique.sansLimite || !zoneOuverte(partie.etat, p.zone)) continue;
    if (prix < 0 || p.prixGraine < prix) prix = p.prixGraine;
  }
  return prix;
}

// Vrai quand plus rien ne peut faire gagner une pièce : ni graine, ni plante vivante, ni récolte à vendre, ni achat.
export function partieBloquee(partie: Partie, eq: EquilibrageZou): boolean {
  if (remplissagePanier(partie) > 0) return false;
  for (const p of eq.jardin.plantes) if (quantite(partie.poche, p.id) > 0) return false;
  for (const h of eq.jardin.hybrides) if (quantite(partie.poche, h.id) > 0) return false;
  for (const p of partie.parcelles) {
    const etat = etatDe(eq, p);
    if (etat !== "vide" && etat !== "fanee") return false;
  }
  const prix = prixMinimum(partie, eq);
  return prix > 0 && quantite(partie.etat.stock, eq.monnaie) < prix;
}

// Donne les graines de secours si la partie est bloquée ; rend la plante offerte, ou "" si rien n'est donné.
export function secourir(partie: Partie, eq: EquilibrageZou): string {
  if (!partieBloquee(partie, eq)) return "";
  const s = eq.jardin.secours;
  ajouter(partie.poche, s.plante, s.quantite);
  return s.plante;
}
