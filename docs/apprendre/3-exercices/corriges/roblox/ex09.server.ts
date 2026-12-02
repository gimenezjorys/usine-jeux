// Exercice 9, Roblox (serveur) : le client envoie des intentions ; le serveur vérifie tout, puis appelle le cœur.
import { creerEtat, quantite } from "../../../../../commun/coeur/index.ts";
import type { Etat, Equilibrage } from "../../../../../commun/coeur/index.ts";
import exemple from "../../../../../commun/coeur/equilibrage.exemple.json";
import { traiter, creerLimiteur, autoriser } from "../coeur/ex09-intentions.ts";
import type { Intention, Limiteur } from "../coeur/ex09-intentions.ts";

const Players = game.GetService("Players");
const ReplicatedStorage = game.GetService("ReplicatedStorage");

const eq: Equilibrage = exemple;
const etats = new Map<Player, Etat>(); // l'état de chaque joueur n'existe QUE sur le serveur
const limiteurs = new Map<Player, Limiteur>();

const canal = new Instance("RemoteEvent");
canal.Name = "Intention";
canal.Parent = ReplicatedStorage; // le client le trouve ici

// Ce qui arrive du client peut être n'importe quoi (un tricheur envoie ce qu'il veut) : on vérifie chaque champ.
function lireIntention(brut: unknown): Intention | undefined {
  if (!typeIs(brut, "table")) return undefined;
  const champs = brut as { type?: unknown; objet?: unknown };
  if (champs.type === "vendreTout") return { type: "vendreTout" };
  if (!typeIs(champs.objet, "string")) return undefined;
  if (champs.type === "geste") return { type: "geste", objet: champs.objet };
  if (champs.type === "ameliorer") return { type: "ameliorer", objet: champs.objet };
  return undefined;
}

Players.PlayerAdded.Connect((joueur) => {
  etats.set(joueur, creerEtat(eq));
  limiteurs.set(joueur, creerLimiteur(12)); // 12 intentions par seconde au plus
});

Players.PlayerRemoving.Connect((joueur) => {
  etats.delete(joueur);
  limiteurs.delete(joueur);
});

// Le premier paramètre est ajouté par Roblox : c'est le vrai joueur, impossible à falsifier.
canal.OnServerEvent.Connect((joueur, brut) => {
  const etat = etats.get(joueur);
  const limiteur = limiteurs.get(joueur);
  const intention = lireIntention(brut);
  if (etat === undefined || limiteur === undefined || intention === undefined) return;
  if (!autoriser(limiteur, os.clock())) return;
  if (traiter(etat, eq, intention)) joueur.SetAttribute("pieces", quantite(etat.stock, eq.monnaie));
});
