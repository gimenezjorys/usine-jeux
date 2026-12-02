// Exercice 10, Roblox : le mini-jeu avec sauvegarde dans un DataStore.
// Version courte pour apprendre ; la vraie (verrou, réessais) est dans commun/roblox/src/serveur/sauvegarde.ts.
import { collecter } from "../../../../../commun/coeur/index.ts";
import type { Etat, Equilibrage, SauvegardeBrute } from "../../../../../commun/coeur/index.ts";
import exemple from "../../../../../commun/coeur/equilibrage.exemple.json";
import { ouvrir, fermer } from "../coeur/ex10-minijeu.ts";

const Players = game.GetService("Players");
const RunService = game.GetService("RunService");
const DataStoreService = game.GetService("DataStoreService");

const eq: Equilibrage = exemple;
const magasin = DataStoreService.GetDataStore("exercice10");
const parties = new Map<Player, Etat>();

function cle(joueur: Player): string {
  return `joueur_${joueur.UserId}`;
}

Players.PlayerAdded.Connect((joueur) => {
  // Tout appel au DataStore peut échouer (réseau, limites) : toujours dans pcall.
  const [reussi, brute] = pcall(() => magasin.GetAsync(cle(joueur))[0]);
  if (!reussi) {
    warn(`Lecture impossible pour ${joueur.Name} : on ne charge pas, pour ne jamais écraser sa vraie partie.`);
    return;
  }
  const { etat } = ouvrir(brute as SauvegardeBrute | undefined, eq, os.time()); // os.time : secondes, comme instant
  parties.set(joueur, etat);
});

RunService.Heartbeat.Connect((dt) => {
  for (const [, etat] of parties) collecter(etat, eq, dt);
});

function enregistrer(joueur: Player): void {
  const etat = parties.get(joueur);
  if (etat === undefined) return; // partie jamais chargée : on n'écrit rien
  const sauvegarde = fermer(etat, eq, os.time());
  const [reussi] = pcall(() => magasin.SetAsync(cle(joueur), sauvegarde));
  if (!reussi) warn(`Sauvegarde ratée pour ${joueur.Name}`);
}

Players.PlayerRemoving.Connect((joueur) => {
  enregistrer(joueur);
  parties.delete(joueur);
});

game.BindToClose(() => {
  for (const [joueur] of parties) enregistrer(joueur); // le serveur s'éteint : on sauve tout le monde
});
