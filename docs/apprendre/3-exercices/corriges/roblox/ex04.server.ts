// Exercice 4, Roblox : la scierie tourne sur le serveur, à chaque image (Heartbeat donne dt en secondes).
import { creerHorloge } from "../../../../../commun/coeur/index.ts";
import { tourner } from "../coeur/ex04-production.ts";

const RunService = game.GetService("RunService");
const ReplicatedStorage = game.GetService("ReplicatedStorage");

const horloge = creerHorloge();
const scierie = { bois: 0, parSeconde: 2 }; // dans un vrai jeu : lu dans equilibrage.json

// Une valeur dans ReplicatedStorage est copiée chez tous les clients : c'est ainsi qu'ils voient le bois.
const affiche = new Instance("NumberValue");
affiche.Name = "Bois";
affiche.Parent = ReplicatedStorage;

RunService.Heartbeat.Connect((dt) => {
  tourner(scierie, horloge, dt);
  affiche.Value = scierie.bois;
});
