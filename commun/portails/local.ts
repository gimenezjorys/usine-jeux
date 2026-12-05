// Portail local (npm run dev) : simule les pubs par un écran noir de quelques secondes
// et écrit les événements dans la console, pour tester un jeu sans compte de portail.
import type { Pilote } from "./portail.ts";
import { stockageNavigateur } from "./stockage.ts";

export function piloteLocal(dureePub: number): Pilote {
  const stockage = stockageNavigateur();
  return {
    nom: "local",
    init: async () => {},
    pubsDisponibles: () => true,
    evenement: (nom) => console.info(`[portail local] ${nom}`),
    montrerPub: (type, debut) =>
      new Promise((fin) => {
        console.info(`[portail local] pub ${type}`);
        debut();
        const ecran = document.createElement("div");
        ecran.style.cssText = "position:fixed;inset:0;background:#000;z-index:10;display:grid;place-items:center;color:#fff;font:24px sans-serif";
        ecran.textContent = `PUB (${type})`;
        document.body.appendChild(ecran);
        setTimeout(() => {
          ecran.remove();
          fin(true);
        }, dureePub * 1000);
      }),
    lire: stockage.lire,
    ecrire: stockage.ecrire,
    ecouterSon: () => {},
    appareil: () => ({ pleinEcran: true }),
  };
}
