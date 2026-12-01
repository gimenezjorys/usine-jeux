// Achats Robux : Developer Products (achetés plusieurs fois) et Game Passes (achetés une fois).
// Règles de Roblox respectées :
// - un seul ProcessReceipt pour tout le jeu, défini ici ;
// - PurchaseGranted seulement quand l'achat est donné ET sauvegardé ;
// - idempotent : un même reçu (PurchaseId) n'est jamais donné deux fois, même si Roblox le renvoie ;
// - le client ne dit jamais « j'ai acheté » : seul Roblox, côté serveur, le dit.

import { partie, sauverMaintenant } from "./sauvegarde";
import type { DonneesJoueur } from "./sauvegarde";

const MarketplaceService = game.GetService("MarketplaceService");
const Players = game.GetService("Players");

const RECUS_GARDES = 100; // on garde les derniers reçus traités, ça suffit à reconnaître un renvoi

// Ce que donne un Developer Product (ajoute des pièces, un objet...). Modifie seulement `donnees`.
export type EffetProduit = (joueur: Player, donnees: DonneesJoueur) => void;

const produits = new Map<number, EffetProduit>();
const passes = new Map<Player, Set<number>>();
let passesSuivis: Array<number> = [];

export function definirProduit(idProduit: number, effet: EffetProduit) {
	produits.set(idProduit, effet);
}

function traiterRecu(recu: ReceiptInfo): Enum.ProductPurchaseDecision {
	const joueur = Players.GetPlayerByUserId(recu.PlayerId);
	const donnees = joueur && partie(joueur);
	// Joueur parti ou partie pas encore chargée : Roblox redonnera le reçu à sa prochaine venue.
	if (joueur === undefined || donnees === undefined) return Enum.ProductPurchaseDecision.NotProcessedYet;
	if (!donnees.recus.includes(recu.PurchaseId)) {
		const effet = produits.get(recu.ProductId);
		if (effet === undefined) {
			warn(`[usine] produit inconnu ${recu.ProductId}`);
			return Enum.ProductPurchaseDecision.NotProcessedYet;
		}
		effet(joueur, donnees);
		donnees.recus.push(recu.PurchaseId);
		while (donnees.recus.size() > RECUS_GARDES) donnees.recus.remove(0);
	}
	// Le reçu et son effet sont dans la même sauvegarde : soit les deux sont écrits, soit aucun.
	return sauverMaintenant(joueur) ? Enum.ProductPurchaseDecision.PurchaseGranted : Enum.ProductPurchaseDecision.NotProcessedYet;
}

// Vrai si le joueur possède le Game Pass (vérifié par Roblox à son arrivée ou à l'achat).
export function possedePass(joueur: Player, idPass: number): boolean {
	return passes.get(joueur)?.has(idPass) ?? false;
}

// Lit les passes du joueur auprès de Roblox. À appeler quand il arrive.
export function verifierPasses(joueur: Player) {
	const possedes = new Set<number>();
	for (const idPass of passesSuivis) {
		const [ok, oui] = pcall(() => MarketplaceService.UserOwnsGamePassAsync(joueur.UserId as unknown as User, idPass));
		if (ok && oui) possedes.add(idPass);
	}
	passes.set(joueur, possedes);
}

// À appeler une fois au démarrage, avec la liste des Game Passes du jeu.
export function demarrerAchats(idsPasses: Array<number>) {
	passesSuivis = idsPasses;
	MarketplaceService.ProcessReceipt = traiterRecu;
	// Achat d'un pass pendant la partie : l'évènement serveur vient de Roblox, on peut le croire.
	MarketplaceService.PromptGamePassPurchaseFinished.Connect((joueur, idPass, achete) => {
		if (achete) passes.get(joueur)?.add(idPass);
	});
	Players.PlayerRemoving.Connect((joueur) => passes.delete(joueur));
}
