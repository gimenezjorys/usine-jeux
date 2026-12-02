// Achats Robux : Developer Products (achetés plusieurs fois) et Game Passes (achetés une fois).
// Règles de Roblox respectées :
// - un seul ProcessReceipt pour tout le jeu, défini ici ;
// - PurchaseGranted seulement quand l'achat est donné ET sauvegardé ;
// - idempotent : un même reçu (PurchaseId) n'est jamais donné deux fois, même si Roblox le renvoie ;
// - le client ne dit jamais « j'ai acheté » : seul Roblox, côté serveur, le dit.

import { reessayer } from "./reessayer";
import { partie, sauverMaintenant } from "./sauvegarde";
import type { DonneesJoueur } from "./sauvegarde";

const MarketplaceService = game.GetService("MarketplaceService");
const Players = game.GetService("Players");

const RECUS_GARDES = 100; // on garde les derniers reçus traités, ça suffit à reconnaître un renvoi
const ATTENTE_PARTIE = 60; // secondes au plus pour que la partie du joueur se charge avant de traiter un reçu

// Ce que donne un Developer Product (ajoute des pièces, un objet...). Modifie seulement `donnees`.
export type EffetProduit = (joueur: Player, donnees: DonneesJoueur) => void;

const produits = new Map<number, EffetProduit>();
const passes = new Map<Player, Set<number>>();
let passesSuivis: Array<number> = [];

export function definirProduit(idProduit: number, effet: EffetProduit) {
	produits.set(idProduit, effet);
}

// Attend que la partie du joueur soit chargée. Un achat fait hors du jeu arrive justement pendant le
// chargement, et Roblox ne redonne un reçu refusé qu'à la visite suivante : on patiente donc ici.
function attendrePartie(joueur: Player): DonneesJoueur | undefined {
	const debut = os.clock();
	let donnees = partie(joueur);
	while (donnees === undefined && joueur.IsDescendantOf(Players) && os.clock() - debut < ATTENTE_PARTIE) {
		task.wait(1);
		donnees = partie(joueur);
	}
	return donnees;
}

function traiterRecu(recu: ReceiptInfo): Enum.ProductPurchaseDecision {
	const joueur = Players.GetPlayerByUserId(recu.PlayerId);
	const donnees = joueur && attendrePartie(joueur);
	// Joueur parti ou partie pas chargée à temps : Roblox redonnera le reçu à sa prochaine venue.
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

// Demande à Roblox si le joueur possède le pass (Roblox garde la réponse en cache), avec nouvelles tentatives.
function demanderPass(joueur: Player, idPass: number): boolean {
	const [ok, oui] = reessayer(() => MarketplaceService.UserOwnsGamePassAsync(joueur.UserId as unknown as User, idPass));
	return ok && oui === true;
}

// Vrai si le joueur possède le Game Pass. Un pass déjà vu reste vu ; sinon on redemande à Roblox,
// pour voir aussi un pass acheté hors du jeu pendant la partie. Peut attendre : appeler côté serveur.
export function possedePass(joueur: Player, idPass: number): boolean {
	const possedes = passes.get(joueur);
	if (possedes === undefined) return false; // joueur parti
	if (possedes.has(idPass)) return true;
	if (!demanderPass(joueur, idPass)) return false;
	possedes.add(idPass);
	return true;
}

// Lit les passes du joueur auprès de Roblox. À appeler quand il arrive.
export function verifierPasses(joueur: Player) {
	passes.set(joueur, new Set<number>());
	for (const idPass of passesSuivis) possedePass(joueur, idPass);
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
