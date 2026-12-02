// Exercice 5, web. Dans index.html : <button id="coffre">Ouvrir</button> <p id="lot"></p>
import { creerHasard } from "../../../../../commun/coeur/index.ts";
import { ouvrirCoffre } from "../coeur/ex05-coffre.ts";
import type { Lot } from "../coeur/ex05-coffre.ts";

const lots: Lot[] = [
  { objet: "bois", poids: 6 },
  { objet: "pierre", poids: 3 },
  { objet: "gemme", poids: 1 },
];
// L'affichage a le droit de lire l'heure : il s'en sert comme graine. Pour reproduire un bug, on met une graine fixe.
const hasard = creerHasard(Date.now());
const bouton = document.querySelector<HTMLButtonElement>("#coffre");
const lot = document.querySelector<HTMLParagraphElement>("#lot");

if (bouton !== null && lot !== null) {
  bouton.addEventListener("click", () => {
    lot.textContent = ouvrirCoffre(hasard, lots) ?? "";
  });
}
