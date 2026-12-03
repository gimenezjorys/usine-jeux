// Outils de test d'un jeu web : un petit panneau (temps × 1, × 10, × 60, absence de 2 h ou 24 h, essais du jeu)
// et window.__usine, qui donne la partie en lecture aux scripts de test.
// lancer.ts ne les branche qu'avec ?debug=1 et le portail local : ce fichier n'est jamais dans le zip
// d'un portail (npm run zips le vérifie). La logique est séparée du DOM pour se tester sans navigateur.
import type { Horloge } from "../coeur/index.ts";
import reglages from "./reglages.json" with { type: "json" };

// Ce que le jeu branche (une fois, dans create de sa scène).
export interface LiensDebug {
  lirePartie(): unknown; // l'état de la partie, tel que le jeu le tient
  reculerSauvegarde(secondes: number): void; // réécrit la sauvegarde comme si elle datait d'il y a `secondes`
  essais?: Record<string, () => void>; // des boutons du jeu pour tester un moment rare (une pépite forcée…)
}

// Ce que les scripts lisent : window.__usine.
export interface Usine {
  readonly portail: string;
  readonly relie: boolean; // le jeu a branché ses liens
  readonly horloge: { secondes: number; vitesse: number; enPause: boolean };
  readonly partie: unknown; // une copie : lire ne change jamais la partie
}

export interface Debug {
  relier(liens: LiensDebug): void;
  vitesse(facteur: number): void;
  absence(secondes: number): boolean; // vrai si la sauvegarde a été reculée : il reste à recharger la page
  essais(): string[]; // les noms des essais branchés par le jeu
  essayer(nom: string): boolean; // lance un essai ; faux s'il n'existe pas
  usine: Usine;
}

export function creerDebug(horloge: Horloge, portail: string): Debug {
  let liens: LiensDebug | undefined;
  const usine: Usine = {
    portail,
    get relie() { return liens !== undefined; },
    get horloge() { return { secondes: horloge.secondes, vitesse: horloge.vitesse, enPause: horloge.enPause }; },
    get partie() { return liens ? JSON.parse(JSON.stringify(liens.lirePartie())) as unknown : undefined; },
  };
  return {
    relier: (nouveaux) => { liens = nouveaux; },
    vitesse: (facteur) => { if (facteur > 0 && Number.isFinite(facteur)) horloge.vitesse = facteur; },
    absence: (secondes) => {
      if (!liens || !(secondes > 0)) return false;
      liens.reculerSauvegarde(secondes);
      return true;
    },
    essais: () => Object.keys(liens?.essais ?? {}),
    essayer: (nom) => {
      const essai = liens?.essais?.[nom];
      if (!essai) return false;
      essai();
      return true;
    },
    usine,
  };
}

// window.__usine : propriété en lecture seule, reposée à chaque lancement.
export function installer(cible: object, debug: Debug): void {
  Object.defineProperty(cible, "__usine", { value: debug.usine, configurable: true });
}

function bouton(doc: Document, texte: string, rappel: () => void): HTMLButtonElement {
  const b = doc.createElement("button");
  b.textContent = texte;
  b.style.cssText = "min-height:34px;min-width:44px;margin:2px;padding:0 8px;font:12px system-ui,sans-serif;color:#fff;background:#334;border:1px solid #889;border-radius:6px";
  b.addEventListener("click", rappel);
  return b;
}

// Le panneau : replié au départ (il cacherait le haut du jeu), s'ouvre avec le bouton « Test » en haut à gauche.
// Le bouton rappelle la vitesse choisie quand elle n'est pas × 1.
export function monterPanneau(debug: Debug, doc: Document, recharger: () => void): HTMLElement {
  const racine = doc.createElement("div");
  racine.id = "panneau-test";
  racine.style.cssText = "position:fixed;top:2px;left:2px;z-index:20;display:flex;flex-wrap:wrap;align-items:center;max-width:60vw;background:rgba(0,0,0,.6);border-radius:8px;padding:2px";
  const contenu = doc.createElement("div");
  contenu.style.cssText = "display:none;flex-wrap:wrap;align-items:center";
  const essais = doc.createElement("span");
  // Les essais sont branchés par le jeu après le panneau : la liste est refaite à chaque ouverture.
  const ouvrir = bouton(doc, reglages.debug.libelleTest, () => {
    contenu.style.display = contenu.style.display === "none" ? "flex" : "none";
    essais.replaceChildren(...debug.essais().map((nom) => {
      const b = bouton(doc, nom, () => debug.essayer(nom));
      b.dataset.essai = nom;
      return b;
    }));
  });
  const vitesses: HTMLButtonElement[] = [];
  for (const facteur of reglages.debug.vitesses) {
    const b = bouton(doc, `× ${facteur}`, () => {
      debug.vitesse(facteur);
      ouvrir.textContent = facteur === 1 ? reglages.debug.libelleTest : `${reglages.debug.libelleTest} × ${facteur}`;
      for (const autre of vitesses) autre.style.background = autre === b ? "#586" : "#334";
    });
    b.dataset.vitesse = String(facteur);
    b.style.background = facteur === 1 ? "#586" : "#334";
    vitesses.push(b);
    contenu.appendChild(b);
  }
  for (const heures of reglages.debug.absencesHeures) {
    const b = bouton(doc, `${reglages.debug.libelleAbsence} ${heures} h`, () => {
      if (debug.absence(heures * 3600)) recharger();
    });
    b.dataset.absenceHeures = String(heures);
    contenu.appendChild(b);
  }
  contenu.appendChild(essais);
  racine.append(ouvrir, contenu);
  doc.body.appendChild(racine);
  return racine;
}
