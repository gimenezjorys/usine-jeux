// Appelle une fonction Roblox qui peut échouer (DataStore, achats) et réessaie avec une attente qui grandit.
// Les services Roblox échouent parfois sans raison : on ne fait jamais un seul essai.

const ESSAIS = 5; // nombre d'essais avant d'abandonner
const ATTENTE_DE_DEPART = 1; // secondes, doublées à chaque échec

// Renvoie [true, résultat] si un essai a marché, [false, message] sinon.
export function reessayer<T>(action: () => T): [boolean, T | string] {
	let attente = ATTENTE_DE_DEPART;
	let dernierMessage = "";
	for (let essai = 1; essai <= ESSAIS; essai++) {
		const [ok, resultat] = pcall(action);
		if (ok) return [true, resultat as T];
		dernierMessage = tostring(resultat);
		if (essai < ESSAIS) {
			task.wait(attente);
			attente *= 2;
		}
	}
	warn(`[usine] échec après ${ESSAIS} essais : ${dernierMessage}`);
	return [false, dernierMessage];
}
