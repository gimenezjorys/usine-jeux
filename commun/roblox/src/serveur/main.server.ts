// Serveur de base : branche la sauvegarde, la récompense quotidienne, le classement et les achats.
// Chaque jeu copie ce fichier dans jeux/<nom>/roblox/ et remplace les réglages par les siens
// (ses chiffres viennent de jeux/<nom>/equilibrage.json, jamais du code).

import { creerHorloge } from "../../../coeur/index.ts";
import reglages from "./reglages.json";
import { demarrerAchats, verifierPasses } from "./achats";
import { demarrerClassement, envoyerScore, lireClassement } from "./classement";
import { jourDuServeur, reclamerQuotidien } from "./quotidien";
import { demarrerSauvegarde, partie } from "./sauvegarde";

const ReplicatedStorage = game.GetService("ReplicatedStorage");

// Les seules portes entre client et serveur. Le client demande ; le serveur décide.
const portes = new Instance("Folder");
portes.Name = "Portes";
const quotidien = new Instance("RemoteFunction");
quotidien.Name = "ReclamerQuotidien";
quotidien.Parent = portes;
const classement = new Instance("RemoteFunction");
classement.Name = "LireClassement";
classement.Parent = portes;
portes.Parent = ReplicatedStorage;

// Affiche les pièces dans la liste des joueurs de Roblox (leaderstats).
function afficherStats(joueur: Player) {
	const donnees = partie(joueur)!;
	const stats = new Instance("Folder");
	stats.Name = "leaderstats";
	const pieces = new Instance("IntValue");
	pieces.Name = "Pieces";
	pieces.Value = donnees.pieces;
	pieces.Parent = stats;
	stats.Parent = joueur;
}

demarrerSauvegarde(
	{
		nomStore: reglages.nomStore,
		depart: () => ({
			version: 1,
			pieces: 0,
			record: 0,
			quotidien: { jour: 0, serie: 0 },
			recus: [],
			jeu: { horloge: creerHorloge() },
		}),
		migrations: [],
		messages: reglages.messages,
	},
	(joueur) => {
		afficherStats(joueur);
		task.spawn(verifierPasses, joueur); // Roblox peut tarder à répondre : la partie commence sans attendre
	},
	// Le record part au classement au départ du joueur et à la fermeture du serveur.
	(joueur, donnees) => envoyerScore(joueur.UserId, donnees.record),
);
demarrerClassement(reglages.nomClassement);
demarrerAchats(reglages.passes);

quotidien.OnServerInvoke = (joueur) => {
	const donnees = partie(joueur);
	if (donnees === undefined) return 0;
	const gain = reclamerQuotidien(donnees, reglages.recompensesQuotidiennes, jourDuServeur());
	const pieces = joueur.FindFirstChild("leaderstats")?.FindFirstChild("Pieces") as IntValue | undefined;
	if (pieces) pieces.Value = donnees.pieces;
	return gain;
};

classement.OnServerInvoke = () => lireClassement();
