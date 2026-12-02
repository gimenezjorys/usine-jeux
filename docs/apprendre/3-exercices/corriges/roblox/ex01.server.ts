// Exercice 1, Roblox : une pièce qu'on clique. Le compteur de chaque joueur vit sur le serveur.
import { creerCompteur, cliquer } from "../coeur/ex01-compteur.ts";
import type { Compteur } from "../coeur/ex01-compteur.ts";

const Players = game.GetService("Players");
const Workspace = game.GetService("Workspace");

const compteurs = new Map<Player, Compteur>(); // un compteur par joueur

const bouton = new Instance("Part");
bouton.Anchored = true;
bouton.Position = new Vector3(0, 3, 0);
bouton.Parent = Workspace;

const detecteur = new Instance("ClickDetector"); // MouseClick marche à la souris et au doigt
detecteur.Parent = bouton;

detecteur.MouseClick.Connect((joueur) => {
  let compteur = compteurs.get(joueur);
  if (compteur === undefined) {
    compteur = creerCompteur();
    compteurs.set(joueur, compteur);
  }
  joueur.SetAttribute("clics", cliquer(compteur)); // un attribut est copié chez le client : son écran peut l'afficher
});

Players.PlayerRemoving.Connect((joueur) => compteurs.delete(joueur)); // sinon la Map grossit sans fin
