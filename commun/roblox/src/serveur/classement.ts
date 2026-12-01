// Classement : le record de chaque joueur dans un OrderedDataStore, et le top lu en cache.
// Le record n'est écrit que s'il a monté, et seulement par le serveur.

import { reessayer } from "./reessayer";

const DataStoreService = game.GetService("DataStoreService");

const TAILLE_TOP = 10;
const RAFRAICHIR = 120; // secondes entre deux lectures du top (le DataStore a un budget de requêtes)

export interface LigneClassement {
	userId: number;
	score: number;
}

let store: OrderedDataStore | undefined;
let top: Array<LigneClassement> = [];

export function demarrerClassement(nomStore: string) {
	store = DataStoreService.GetOrderedDataStore(nomStore);
	task.spawn(() => {
		while (true) {
			lireTop();
			task.wait(RAFRAICHIR);
		}
	});
}

// Envoie un score. Un OrderedDataStore ne garde que des entiers positifs.
export function envoyerScore(userId: number, score: number) {
	const entier = math.max(0, math.floor(score));
	reessayer(() =>
		store!.UpdateAsync(tostring(userId), (ancien) => (ancien !== undefined && ancien >= entier ? undefined : entier)),
	);
}

function lireTop() {
	const [ok, pages] = reessayer(() => store!.GetSortedAsync(false, TAILLE_TOP));
	if (!ok) return;
	const lignes: Array<LigneClassement> = [];
	for (const entree of (pages as DataStorePages).GetCurrentPage()) {
		const userId = tonumber(entree.key);
		if (userId !== undefined) lignes.push({ userId, score: entree.value as number });
	}
	top = lignes;
}

// Le top en mémoire, à envoyer aux clients pour l'affichage.
export function lireClassement(): Array<LigneClassement> {
	return top;
}
