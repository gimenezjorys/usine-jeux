// Sauvegarde du joueur dans un DataStore.
// - Un seul serveur à la fois écrit la partie d'un joueur (verrou de session) : pas de duplication d'objets
//   quand le joueur change vite de serveur.
// - Chaque partie a un numéro de version ; une ancienne partie est migrée, jamais perdue.
// - Tout passe par UpdateAsync (jamais SetAsync) : on lit et on écrit d'un seul coup.
// - Le client ne touche jamais aux données : il demande, le serveur vérifie et modifie.

import { reessayer } from "./reessayer";

const DataStoreService = game.GetService("DataStoreService");
const Players = game.GetService("Players");
const RunService = game.GetService("RunService");

const SAUVEGARDE_AUTO = 60; // secondes entre deux sauvegardes automatiques
// Un serveur vivant rafraîchit son verrou à chaque sauvegarde automatique : un verrou plus vieux que
// trois sauvegardes vient d'un serveur mort, on le reprend.
const VERROU_PERIME = 3 * SAUVEGARDE_AUTO; // secondes
const ESSAIS_VERROU = 6; // tentatives pour prendre un verrou tenu par un autre serveur
const ATTENTE_VERROU = 5; // secondes entre deux tentatives

// Ce que tout jeu sauvegarde. La partie propre au jeu (état du cœur) va dans `jeu`.
export interface DonneesJoueur {
	version: number;
	pieces: number;
	record: number;
	quotidien: { jour: number; serie: number };
	recus: Array<string>; // achats déjà donnés (PurchaseId), pour ne jamais donner deux fois
	jeu: object;
}

// Ce qui est vraiment écrit dans le DataStore : les données et le verrou.
interface Enregistrement {
	donnees: DonneesJoueur;
	verrou?: { serveur: string; heure: number };
}

// Une migration transforme une partie de la version n en version n + 1.
export type Migration = (ancienne: DonneesJoueur) => DonneesJoueur;

export interface ReglagesSauvegarde {
	nomStore: string; // un nom par jeu, par exemple "joueurs_v1"
	depart: () => DonneesJoueur; // une partie neuve, déjà à la dernière version
	migrations: Array<Migration>; // migrations[0] : version 1 vers 2, migrations[1] : 2 vers 3...
	messages: { verrouTenu: string; storeMuet: string }; // expulsion quand la partie ne se charge pas
}

// Pourquoi une partie n'a pas pu être chargée.
type Echec = "verrouTenu" | "storeMuet";

let reglages: ReglagesSauvegarde | undefined;
let store: DataStore | undefined;
const parties = new Map<Player, DonneesJoueur>();
const serveur = RunService.IsStudio() ? "studio" : game.JobId;

function cle(joueur: Player): string {
	return `joueur_${joueur.UserId}`;
}

function versionActuelle(r: ReglagesSauvegarde): number {
	return r.migrations.size() + 1;
}

// Amène une partie à la dernière version, une migration après l'autre.
function migrer(r: ReglagesSauvegarde, donnees: DonneesJoueur): DonneesJoueur {
	let resultat = donnees;
	while (resultat.version < versionActuelle(r)) {
		resultat = r.migrations[resultat.version - 1](resultat);
		resultat.version += 1;
	}
	return resultat;
}

function verrouLibre(enr: Enregistrement | undefined): boolean {
	if (enr === undefined || enr.verrou === undefined) return true;
	if (enr.verrou.serveur === serveur) return true;
	return os.time() - enr.verrou.heure > VERROU_PERIME;
}

// Une tentative : prend le verrou si possible et renvoie la partie, sinon undefined.
function tenterCharger(joueur: Player): [boolean, DonneesJoueur | undefined] {
	const r = reglages!;
	let lue: DonneesJoueur | undefined;
	const [ok] = reessayer(() =>
		store!.UpdateAsync<Enregistrement, Enregistrement>(cle(joueur), (ancien) => {
			lue = undefined;
			if (!verrouLibre(ancien)) return $tuple(undefined); // annule l'écriture
			const donnees = ancien === undefined ? r.depart() : migrer(r, ancien.donnees);
			lue = donnees;
			return $tuple({ donnees, verrou: { serveur, heure: os.time() } }, [joueur.UserId]);
		}),
	);
	return [ok, lue];
}

// Charge la partie au moment où le joueur arrive. Renvoie la partie, ou la raison de l'échec.
function charger(joueur: Player): DonneesJoueur | Echec {
	for (let tentative = 1; tentative <= ESSAIS_VERROU; tentative++) {
		const [ok, donnees] = tenterCharger(joueur);
		if (!ok) return "storeMuet"; // le DataStore ne répond pas
		if (donnees !== undefined) return donnees;
		task.wait(ATTENTE_VERROU); // un autre serveur finit d'écrire : on attend
	}
	return "verrouTenu";
}

// Écrit la partie, seulement si ce serveur tient toujours le verrou. `liberer` rend le verrou (départ du joueur).
function ecrire(joueur: Player, donnees: DonneesJoueur, liberer: boolean): boolean {
	let refuse = false;
	const [ok] = reessayer(() =>
		store!.UpdateAsync<Enregistrement, Enregistrement>(cle(joueur), (ancien) => {
			refuse = ancien !== undefined && ancien.verrou !== undefined && ancien.verrou.serveur !== serveur;
			if (refuse) return $tuple(undefined); // un autre serveur a la main : on n'écrase rien
			// Joueur parti : seule l'écriture de départ passe, sinon une sauvegarde automatique en retard
			// reprendrait le verrou et bloquerait le joueur sur son nouveau serveur.
			if (!liberer && !parties.has(joueur)) return $tuple(undefined);
			const verrou = liberer ? undefined : { serveur, heure: os.time() };
			return $tuple({ donnees, verrou }, [joueur.UserId]);
		}),
	);
	if (refuse) warn(`[usine] verrou perdu pour ${joueur.UserId} : sauvegarde refusée`);
	return ok && !refuse;
}

// La partie en mémoire du joueur (undefined tant qu'elle n'est pas chargée).
export function partie(joueur: Player): DonneesJoueur | undefined {
	return parties.get(joueur);
}

// Sauvegarde tout de suite (après un achat, par exemple). Vrai si c'est écrit.
export function sauverMaintenant(joueur: Player): boolean {
	const donnees = parties.get(joueur);
	if (donnees === undefined) return false;
	return ecrire(joueur, donnees, false);
}

// Reçoit le joueur et sa partie au moment où il part (ou à la fermeture du serveur), pour envoyer son record par exemple.
export type QuandPart = (joueur: Player, donnees: DonneesJoueur) => void;

// À appeler une fois, au démarrage du serveur. `quandCharge` reçoit chaque joueur dont la partie est prête,
// `quandPart` chaque joueur qui s'en va, toujours avant que sa partie quitte la mémoire.
export function demarrerSauvegarde(
	r: ReglagesSauvegarde,
	quandCharge: (joueur: Player) => void,
	quandPart: QuandPart = () => {},
) {
	reglages = r;
	store = DataStoreService.GetDataStore(r.nomStore);

	const arrivee = (joueur: Player) => {
		const donnees = charger(joueur);
		if (!joueur.IsDescendantOf(Players)) return; // parti pendant le chargement
		if (!typeIs(donnees, "table")) {
			joueur.Kick(r.messages[donnees]);
			return;
		}
		parties.set(joueur, donnees);
		quandCharge(joueur);
	};
	Players.PlayerAdded.Connect(arrivee);
	for (const joueur of Players.GetPlayers()) task.spawn(arrivee, joueur);

	Players.PlayerRemoving.Connect((joueur) => {
		const donnees = parties.get(joueur);
		if (donnees === undefined) return;
		task.spawn(quandPart, joueur, donnees); // en parallèle : un classement lent ne retarde pas la sauvegarde
		parties.delete(joueur); // avant l'écriture : les sauvegardes automatiques en cours s'annulent
		ecrire(joueur, donnees, true);
	});

	// Sauvegarde automatique : on perd au plus une minute si le serveur tombe.
	task.spawn(() => {
		while (true) {
			task.wait(SAUVEGARDE_AUTO);
			for (const [joueur, donnees] of parties) task.spawn(ecrire, joueur, donnees, false);
		}
	});

	// Fermeture du serveur : on sauvegarde tout le monde en parallèle avant de partir (30 secondes au plus).
	game.BindToClose(() => {
		let restants = 0;
		for (const [joueur, donnees] of parties) {
			restants += 2;
			task.spawn(() => {
				quandPart(joueur, donnees);
				restants -= 1;
			});
			parties.delete(joueur);
			task.spawn(() => {
				ecrire(joueur, donnees, true);
				restants -= 1;
			});
		}
		while (restants > 0) task.wait();
	});
}
