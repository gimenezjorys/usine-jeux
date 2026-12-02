// Exercice 1, web. Dans index.html : <button id="bouton">Clique</button> <p id="total">0</p>
import { creerCompteur, cliquer } from "../coeur/ex01-compteur.ts";

const compteur = creerCompteur();
const bouton = document.querySelector<HTMLButtonElement>("#bouton");
const total = document.querySelector<HTMLParagraphElement>("#total");

// querySelector renvoie null si l'élément n'existe pas : TypeScript oblige à le vérifier (null est permis hors du cœur).
if (bouton !== null && total !== null) {
  bouton.addEventListener("click", () => {
    total.textContent = String(cliquer(compteur)); // le cœur calcule, l'affichage montre
  });
}
