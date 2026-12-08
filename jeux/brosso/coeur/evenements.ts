// Ce qui vient d'arriver, pour l'affichage : rangé dans partie.evenements (non sauvé), lu par lireEvenements.
export type Evenement =
  | { type: "cueilli"; champ: string; place: number; fruit: string; dore: boolean }
  | { type: "vente"; gain: number; double: boolean }
  | { type: "crepuscule"; nuit: number; pleineLune: boolean }
  | { type: "nuit"; nuit: number; pleineLune: boolean }
  | { type: "apparue"; id: number; sorte: string }
  | { type: "eclair"; x: number; y: number; touchee: boolean }
  | { type: "chassee"; id: number; sorte: string; x: number; y: number; lucioles: number }
  | { type: "grignote"; id: number; fruits: number }
  | { type: "lanterneEteinte"; place: number }
  | { type: "aube"; nuit: number; parfaite: boolean; chassees: number; lucioles: number; manges: number; coffre: number }
  | { type: "nouvelleGrignote"; sorte: string }
  | { type: "pastille"; sorte: string; etoiles: number }
  | { type: "fruitOr"; fruit: string; nouveau: boolean }
  | { type: "defiFait"; defi: string }
  | { type: "champOuvert"; champ: string }
  | { type: "finDuJeu" };

export function emettre(liste: Evenement[], e: Evenement): void {
  liste.push(e);
}

export function lireEvenements(partie: { evenements: Evenement[] }): Evenement[] {
  const lus = partie.evenements;
  partie.evenements = [];
  return lus;
}
