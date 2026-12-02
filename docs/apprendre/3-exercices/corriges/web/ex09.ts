// Exercice 9, web. Dans index.html : <button data-intention="geste">Couper</button>
// <button data-intention="ameliorer">Scierie</button> <button data-intention="vendreTout">Vendre</button> <p id="pieces"></p>
// Sur le web, tout tourne chez le joueur ; on passe quand même par des intentions : c'est le même code que le serveur Roblox.
import { creerEtat, quantite } from "../../../../../commun/coeur/index.ts";
import type { Equilibrage } from "../../../../../commun/coeur/index.ts";
import exemple from "../../../../../commun/coeur/equilibrage.exemple.json";
import { traiter } from "../coeur/ex09-intentions.ts";
import type { Intention } from "../coeur/ex09-intentions.ts";

const eq: Equilibrage = exemple;
const etat = creerEtat(eq);
const pieces = document.querySelector<HTMLParagraphElement>("#pieces");

function intentionDe(nom: string | undefined): Intention | undefined {
  if (nom === "geste") return { type: "geste", objet: "hache" };
  if (nom === "ameliorer") return { type: "ameliorer", objet: "scierie" };
  if (nom === "vendreTout") return { type: "vendreTout" };
  return undefined;
}

for (const bouton of document.querySelectorAll<HTMLButtonElement>("[data-intention]")) {
  bouton.addEventListener("click", () => {
    const intention = intentionDe(bouton.dataset["intention"]);
    if (intention !== undefined && traiter(etat, eq, intention) && pieces !== null) {
      pieces.textContent = String(Math.floor(quantite(etat.stock, eq.monnaie)));
    }
  });
}
