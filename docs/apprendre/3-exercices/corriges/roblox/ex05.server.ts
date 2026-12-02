// Exercice 5, Roblox : un coffre qu'on ouvre en s'approchant (ProximityPrompt), tiré sur le serveur.
import { creerHasard } from "../../../../../commun/coeur/index.ts";
import { ouvrirCoffre } from "../coeur/ex05-coffre.ts";
import type { Lot } from "../coeur/ex05-coffre.ts";

const Workspace = game.GetService("Workspace");

const lots: Lot[] = [
  { objet: "bois", poids: 6 },
  { objet: "pierre", poids: 3 },
  { objet: "gemme", poids: 1 },
]; // dans un vrai jeu : lu dans equilibrage.json

const hasard = creerHasard(os.time()); // la graine vient de l'heure du serveur : le cœur, lui, ne lit pas l'heure

const coffre = new Instance("Part");
coffre.Anchored = true;
coffre.Position = new Vector3(8, 2, 0);
coffre.Parent = Workspace;

const invite = new Instance("ProximityPrompt"); // la touche E sur ordinateur, un bouton sur téléphone
invite.Parent = coffre;

invite.Triggered.Connect((joueur) => {
  const lot = ouvrirCoffre(hasard, lots);
  if (lot !== undefined) joueur.SetAttribute("dernierLot", lot);
});
