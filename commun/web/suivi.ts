// Où partent les joueurs (même idée que l'onglet « Où partent les joueurs » du Jeu du Royaume) : le jeu note les
// étapes qu'un joueur atteint (« jalons ») et les envoie, par petits paquets, au petit serveur de l'usine
// (serveur/, page « Où partent les joueurs »). Le serveur ne garde que des compteurs : combien de joueurs ont
// atteint chaque étape, et en combien de temps de jeu. Ni compte, ni pseudo, ni adresse ; le numéro de partie
// (tiré au hasard) ne sert qu'à ne pas compter deux fois la même étape.
// Trois sortes de jalons :
//   - automatiques (ici) : « ouvert » (le jeu démarre), « affiche » (premier dessin), le temps de jeu cumulé
//     (« jeu-1min », « jeu-5min »…, horloge du cœur : arrêtée pendant une pub ou onglet caché), le retour
//     (« session-2 », « session-5 » : le joueur revient après une vraie pause) ;
//   - le tutoriel : « tuto-1 », « tuto-2 »… (commun/web/bulles.ts, et le tutoriel de Tatou) ;
//   - ceux du jeu : jalon("vente"), jalon("fin")… appelés par la scène aux moments clés.
// Un jalon n'est compté qu'une fois par joueur : appeler jalon() à chaque vente ne coûte rien.
// Réglages : commun/web/reglages.json, section « suivi » (adresse du serveur, portails où il est actif).
import type { Horloge } from "../coeur/index.ts";
import type { Portail } from "../portails/portail.ts";
import reglages from "./reglages.json" with { type: "json" };

const R = reglages.suivi;

export interface MemoireSuivi {
  partie: string; // numéro tiré au hasard (hexadécimal)
  vus: string[]; // jalons déjà atteints (envoyés ou en attente)
  attente: { jalon: string; secondes: number }[]; // pas encore reçus par le serveur
  secondes: number; // temps de jeu cumulé, toutes sessions
  sessions: number;
  derniere: number; // Date.now() du dernier passage (pour reconnaître une vraie nouvelle session)
}

export interface OptionsSuivi {
  jeu: string;
  portail: Portail;
  horloge: Horloge;
  maintenant?: () => number; // Date.now par défaut
  envoyer?: (corps: string, garder: boolean) => Promise<boolean>; // fetch par défaut ; vrai si le serveur a reçu
  hasard?: () => number; // Math.random par défaut
}

export interface Suivi {
  jalon(nom: string): void;
  seconde(): void; // une seconde de vie du jeu (appelée chaque seconde ; compte seulement si l'horloge tourne)
  envoyer(garder?: boolean): Promise<void>;
  memoire(): MemoireSuivi;
}

let actif: Suivi | undefined;

// Note une étape atteinte par le joueur. Sans suivi branché (portail local, tests), ne fait rien.
export function jalon(nom: string): void {
  actif?.jalon(nom);
}

const NOM = /^[a-z0-9-]{1,40}$/;

function numero(hasard: () => number): string {
  let s = "";
  for (let i = 0; i < 16; i++) s += Math.floor(hasard() * 16).toString(16);
  return s;
}

function lireMemoire(texte: string | undefined, hasard: () => number): MemoireSuivi {
  try {
    const m = JSON.parse(texte ?? "") as Partial<MemoireSuivi>;
    if (typeof m.partie === "string" && Array.isArray(m.vus)) {
      return {
        partie: m.partie, vus: m.vus.filter((v) => typeof v === "string"),
        attente: Array.isArray(m.attente) ? m.attente : [],
        secondes: Number(m.secondes) || 0, sessions: Number(m.sessions) || 0, derniere: Number(m.derniere) || 0,
      };
    }
  } catch {
    // rien de gardé, ou illisible : on repart d'une mémoire neuve
  }
  return { partie: numero(hasard), vus: [], attente: [], secondes: 0, sessions: 0, derniere: 0 };
}

function envoyerParFetch(corps: string, garder: boolean): Promise<boolean> {
  // text/plain : une « demande simple », sans demande préalable du navigateur (CORS).
  return fetch(`${R.adresse}/compter`, { method: "POST", body: corps, headers: { "Content-Type": "text/plain" }, keepalive: garder })
    .then((r) => r.ok)
    .catch(() => false);
}

export function creerSuivi(options: OptionsSuivi): Suivi {
  const maintenant = options.maintenant ?? Date.now;
  const hasard = options.hasard ?? Math.random;
  const envoi = options.envoyer ?? envoyerParFetch;
  const cle = `usine.${options.jeu}.suivi`;
  const m = lireMemoire(options.portail.lire(cle), hasard);
  let minuteur: ReturnType<typeof setTimeout> | undefined;
  let enCours = false;

  const garder = (): void => {
    m.derniere = maintenant();
    options.portail.ecrire(cle, JSON.stringify(m));
  };

  const envoyer = async (garderOuvert = false): Promise<void> => {
    if (minuteur !== undefined) clearTimeout(minuteur);
    minuteur = undefined;
    if (enCours || m.attente.length === 0) return;
    enCours = true;
    const paquet = m.attente.slice(0, R.jalonsParPaquet);
    const corps = JSON.stringify({ jeu: options.jeu, portail: options.portail.nom, partie: m.partie, jalons: paquet });
    const recu = await envoi(corps, garderOuvert);
    enCours = false;
    if (!recu) return; // raté (hors ligne, serveur absent) : le paquet repartira au prochain jalon ou au prochain lancement
    m.attente = m.attente.filter((j) => !paquet.includes(j));
    garder();
    if (m.attente.length > 0) void envoyer(garderOuvert);
  };

  const noter = (nom: string): void => {
    if (!NOM.test(nom) || m.vus.includes(nom)) return;
    m.vus.push(nom);
    if (m.attente.length < R.attenteMax) m.attente.push({ jalon: nom, secondes: Math.floor(m.secondes) });
    garder();
    if (minuteur === undefined) minuteur = setTimeout(() => void envoyer(), R.envoiApresMs);
  };

  // Une nouvelle session : la première, ou un retour après une vraie pause (pas un simple rechargement).
  if (m.sessions === 0 || maintenant() - m.derniere > R.pauseSessionMinutes * 60000) {
    m.sessions += 1;
    garder();
  }
  noter("ouvert");
  for (const n of R.sessions) if (m.sessions >= n) noter(`session-${n}`);

  return {
    jalon: noter,
    seconde: () => {
      if (options.horloge.enPause) return;
      m.secondes += 1;
      for (const minutes of R.minutes) if (m.secondes >= minutes * 60) noter(`jeu-${minutes}min`);
      if (m.secondes % R.gardeSecondes === 0) garder();
    },
    envoyer,
    memoire: () => m,
  };
}

// Branche le suivi au lancement d'un jeu (lancer.ts) : seulement sur les portails de reglages.suivi.portails.
export function brancherSuivi(jeu: string, portail: Portail, horloge: Horloge): void {
  if (!R.portails.includes(portail.nom) || typeof window === "undefined") return;
  const suivi = creerSuivi({ jeu, portail, horloge });
  actif = suivi;
  setInterval(() => suivi.seconde(), 1000);
  // Le joueur quitte ou cache l'onglet : ce qui attend part tout de suite (keepalive : même si la page se ferme).
  document.addEventListener("visibilitychange", () => { if (document.hidden) void suivi.envoyer(true); });
  window.addEventListener("pagehide", () => void suivi.envoyer(true));
  void suivi.envoyer();
}

// Pour les tests : retire le suivi branché.
export function debrancherSuivi(): void {
  actif = undefined;
}
