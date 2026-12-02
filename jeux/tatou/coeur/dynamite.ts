// La dynamite : des charges qui reviennent avec le temps, un carré qui vole en éclats, pépite × 3.
import type { EquilibrageTatou } from "./equilibrage.ts";
import { valeurEffet } from "./equilibrage.ts";
import { etatCase } from "./monde.ts";
import { casserCase, forceGriffes, tomber } from "./creuser.ts";
import type { Partie } from "./partie.ts";

export interface ResultatDynamite {
  cassees: { x: number; y: number }[]; // les cases cassées (pour les éclats)
  butins: string[]; // ce qui est entré dans le sac
  sacPlein: boolean;
  chute: number;
}

export function chargesMax(partie: Partie, eq: EquilibrageTatou): number {
  return valeurEffet(eq, partie.ameliorations, "charges");
}

// Le temps passe (donné par avancerTemps) : une charge revient toutes les rechargeSecondes, jusqu'au maximum.
export function rechargerDynamite(partie: Partie, eq: EquilibrageTatou, secondes: number): void {
  const max = chargesMax(partie, eq);
  const duree = eq.creusage.dynamite.rechargeSecondes;
  if (partie.charges >= max || duree <= 0) {
    partie.recharge = 0;
    return;
  }
  partie.recharge += secondes;
  while (partie.recharge >= duree && partie.charges < max) {
    partie.charges += 1;
    partie.recharge -= duree;
  }
  if (partie.charges >= max) partie.recharge = 0;
}

// Casse le carré centré sous Tatou (rayon 1 : 3 x 3), sauf les cases plus dures que soliditeMaxFoisForce × force.
// Une charge n'est utilisée que si au moins une case casse.
export function lancerDynamite(partie: Partie, eq: EquilibrageTatou): ResultatDynamite {
  const resultat: ResultatDynamite = { cassees: [], butins: [], sacPlein: false, chute: 0 };
  let nombre = 0;
  if (partie.lieu !== "fond" || partie.charges < 1) return resultat;
  const reglage = eq.creusage.dynamite;
  const limite = reglage.soliditeMaxFoisForce * forceGriffes(partie, eq);
  const centreX = partie.x;
  const centreY = partie.y + 1;
  for (let dy = -reglage.rayon; dy <= reglage.rayon; dy++) {
    for (let dx = -reglage.rayon; dx <= reglage.rayon; dx++) {
      const visee = etatCase(partie, eq, centreX + dx, centreY + dy);
      if (visee.type !== "terre" || visee.solidite > limite) continue;
      const casse = casserCase(partie, eq, centreX + dx, centreY + dy, reglage.multiplicateurPepite);
      resultat.cassees.push({ x: centreX + dx, y: centreY + dy });
      nombre += 1;
      if (casse.butin !== undefined) resultat.butins.push(casse.butin);
      if (casse.sacPlein) resultat.sacPlein = true;
    }
  }
  if (nombre === 0) return resultat;
  partie.charges -= 1;
  resultat.chute = tomber(partie, eq);
  return resultat;
}

// La pub récompensée « +3 dynamites », seulement quand il n'en reste plus.
export function offrirDynamites(partie: Partie, eq: EquilibrageTatou): boolean {
  if (partie.charges >= 1) return false;
  partie.charges += eq.creusage.pubs.dynamitesOffertes;
  return true;
}
