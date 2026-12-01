// Récompense quotidienne : une par jour (jour UTC du serveur), avec une série qui grandit si le joueur revient
// chaque jour. L'heure vient du serveur, jamais du client : changer l'heure de son téléphone ne sert à rien.

import type { DonneesJoueur } from "./sauvegarde";

const SECONDES_PAR_JOUR = 86400;

export function jourDuServeur(): number {
	return math.floor(os.time() / SECONDES_PAR_JOUR);
}

// Ce que le joueur reçoit aujourd'hui (0 si c'est déjà pris). `recompenses` vient de l'équilibrage du jeu :
// recompenses[0] le premier jour de la série, la dernière valeur se répète ensuite.
export function reclamerQuotidien(donnees: DonneesJoueur, recompenses: Array<number>, aujourdhui: number): number {
	const q = donnees.quotidien;
	if (q.jour === aujourdhui || recompenses.size() === 0) return 0;
	q.serie = q.jour === aujourdhui - 1 ? q.serie + 1 : 1;
	q.jour = aujourdhui;
	const gain = recompenses[math.min(q.serie, recompenses.size()) - 1];
	donnees.pieces += gain;
	return gain;
}
