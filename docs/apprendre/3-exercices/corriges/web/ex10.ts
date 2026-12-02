// Exercice 10, web : le mini-jeu complet, sauvegardé dans le navigateur. Dans index.html :
// <button id="geste">Couper</button> <button id="vendre">Vendre</button> <button id="scierie">Scierie</button>
// <p id="absence"></p> <p id="etat"></p>
// (Dans un vrai jeu, les textes affichés viennent de textes.fr.json et textes.en.json.)
import { geste, vendreTout, ameliorer, collecter, quantite, niveau } from "../../../../../commun/coeur/index.ts";
import type { Equilibrage, SauvegardeBrute } from "../../../../../commun/coeur/index.ts";
import exemple from "../../../../../commun/coeur/equilibrage.exemple.json";
import { ouvrir, fermer } from "../coeur/ex10-minijeu.ts";

const CLE = "exercice10";
const eq: Equilibrage = exemple;

// localStorage peut refuser (navigation privée, stockage plein) : toujours dans try/catch.
function lire(): SauvegardeBrute | undefined {
  try {
    const texte = localStorage.getItem(CLE);
    return texte === null ? undefined : (JSON.parse(texte) as SauvegardeBrute);
  } catch {
    return undefined;
  }
}

function ecrire(): void {
  try {
    localStorage.setItem(CLE, JSON.stringify(fermer(etat, eq, Date.now() / 1000)));
  } catch {
    // stockage refusé : la partie continue sans sauvegarde
  }
}

const { etat, gainsAbsence } = ouvrir(lire(), eq, Date.now() / 1000); // Date.now() est en millisecondes
const texteEtat = document.querySelector<HTMLParagraphElement>("#etat");
const texteAbsence = document.querySelector<HTMLParagraphElement>("#absence");
if (texteAbsence !== null) {
  texteAbsence.textContent = gainsAbsence.map((g) => `+${Math.floor(g.quantite)} ${g.ressource}`).join(", ");
}

function afficher(): void {
  if (texteEtat === null) return;
  const bois = Math.floor(quantite(etat.stock, "bois"));
  const pieces = Math.floor(quantite(etat.stock, eq.monnaie));
  texteEtat.textContent = `bois ${bois} · pièces ${pieces} · scierie ${niveau(etat, "scierie")}`;
}

document.querySelector("#geste")?.addEventListener("click", () => geste(etat, eq, "hache"));
document.querySelector("#vendre")?.addEventListener("click", () => vendreTout(etat, eq));
document.querySelector("#scierie")?.addEventListener("click", () => ameliorer(etat, eq, "scierie"));

let avant = performance.now();
function image(maintenant: number): void {
  collecter(etat, eq, Math.min((maintenant - avant) / 1000, 0.25));
  avant = maintenant;
  afficher();
  requestAnimationFrame(image);
}
requestAnimationFrame(image);

setInterval(ecrire, 5000); // toutes les 5 secondes
window.addEventListener("pagehide", ecrire); // et quand on ferme l'onglet
