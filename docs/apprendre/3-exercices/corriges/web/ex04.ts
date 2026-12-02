// Exercice 4, web. Dans index.html : <p id="bois">0</p>
import { creerHorloge } from "../../../../../commun/coeur/index.ts";
import { tourner } from "../coeur/ex04-production.ts";

const horloge = creerHorloge();
const scierie = { bois: 0, parSeconde: 2 }; // dans un vrai jeu : lu dans equilibrage.json
const affichage = document.querySelector<HTMLParagraphElement>("#bois");
let avant = performance.now();

// requestAnimationFrame appelle image() à chaque image (environ 60 fois par seconde) avec l'heure en millisecondes.
function image(maintenant: number): void {
  const dt = Math.min((maintenant - avant) / 1000, 0.25); // plafonné : après un onglet caché, pas d'énorme bond
  avant = maintenant;
  tourner(scierie, horloge, dt);
  if (affichage !== null) affichage.textContent = String(Math.floor(scierie.bois)); // arrondi seulement à l'affichage
  requestAnimationFrame(image);
}
requestAnimationFrame(image);

// Onglet caché (ou pub) : le jeu se met en pause.
document.addEventListener("visibilitychange", () => {
  horloge.enPause = document.hidden;
});
