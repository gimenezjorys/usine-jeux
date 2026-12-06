// Portail local (npm run dev) : simule les pubs par un écran noir de quelques secondes
// et écrit les événements dans la console, pour tester un jeu sans compte de portail.
// ?pub=… dans l'adresse simule les cas difficiles d'un vrai portail :
//   aucune   : pas de pub à montrer (adError sans adStarted, « unfilled » de CrazyGames)
//   coupee   : la pub commence puis tombe en erreur (adStarted puis adError)
//   bloqueur : bloqueur de pub (pubsDisponibles faux : aucun bouton de pub)
import type { Pilote } from "./portail.ts";
import { stockageNavigateur } from "./stockage.ts";

type CasPub = "" | "aucune" | "coupee" | "bloqueur";

function casDeLAdresse(): CasPub {
  const cas = typeof location === "undefined" ? "" : new URLSearchParams(location.search).get("pub") ?? "";
  return cas === "aucune" || cas === "coupee" || cas === "bloqueur" ? cas : "";
}

export function piloteLocal(dureePub: number, cas: CasPub = casDeLAdresse()): Pilote {
  const stockage = stockageNavigateur();
  return {
    nom: "local",
    init: async () => {},
    pubsDisponibles: () => cas !== "bloqueur",
    evenement: (nom) => console.info(`[portail local] ${nom}`),
    montrerPub: (type, debut) =>
      new Promise((fin) => {
        console.info(`[portail local] pub ${type}${cas ? ` (${cas})` : ""}`);
        if (cas === "aucune") return fin(false);
        debut();
        const ecran = document.createElement("div");
        ecran.style.cssText = "position:fixed;inset:0;background:#000;z-index:10;display:grid;place-items:center;color:#fff;font:24px sans-serif";
        ecran.textContent = `PUB (${type})`;
        document.body.appendChild(ecran);
        setTimeout(() => {
          ecran.remove();
          fin(cas !== "coupee");
        }, dureePub * 1000);
      }),
    lire: stockage.lire,
    ecrire: stockage.ecrire,
    ecouterSon: () => {},
    appareil: () => ({ pleinEcran: true }),
  };
}
