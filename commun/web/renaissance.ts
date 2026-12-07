// La fenêtre de la renaissance, la même pour tous les jeux (règle de l'usine : CLAUDE.md, « Renaissance »).
// En haut : les gemmes et le bonus de gains. Puis « Renaître » (deux appuis : le second confirme) et un boost par ligne.
// Le jeu donne ses textes (section `renaissance` de textes.<langue>.json, mêmes clés partout), l'état de sa renaissance
// et ce qu'il fait en renaissant (remettre sa partie à zéro, sauvegarder). Mode d'emploi :
//   const r = creerFenetreRenaissance(scene, { textes, reglage, etat: () => p.renaissance, pieces: () => …,
//     peutRenaitre: () => …, renaitre: () => …, quandAchat: () => sauvegarder() });
//   r.ouvrir(); r.rafraichir();
import Phaser from "phaser";
import {
  coutBoost, effetBoost, gemmesARecevoir, multiplicateurRenaissance, niveauBoost, peutAcheterBoost, acheterBoost,
} from "../coeur/index.ts";
import type { EtatRenaissance, ReglageRenaissance } from "../coeur/index.ts";
import { creerFenetre } from "./fenetre.ts";
import type { Fenetre, LigneFenetre, OptionsFenetre } from "./fenetre.ts";
import type { Traducteur } from "./textes.ts";

export interface OptionsRenaissance {
  textes: Traducteur;
  reglage: ReglageRenaissance;
  etat: () => EtatRenaissance;
  pieces: () => number; // les pièces du joueur (elles donnent des gemmes en plus)
  peutRenaitre: () => boolean; // le jeu est fini
  renaitre: () => void; // le jeu appelle renaitre() du cœur, remet sa partie à zéro et sauvegarde
  quandAchat: () => void; // un boost vient d'être acheté : le jeu sauvegarde (et joue un son)
  quandChange?: (ouverte: boolean) => void;
  fenetre?: Partial<OptionsFenetre>; // couleurs et boutons au style du jeu
}

export interface FenetreRenaissance {
  ouvrir(): void;
  fermer(): void;
  ouverte(): boolean;
  rafraichir(): void;
  fenetre: Fenetre;
}

const VIOLET = 0x8a5cd6;
const ROUGE = 0xd9566b;

// Un multiplicateur lisible : 1,25 → « 1,25 », 2 → « 2 ».
function enFois(textes: Traducteur, x: number): string {
  return new Intl.NumberFormat(textes.langue, { maximumFractionDigits: 2 }).format(x);
}

export function creerFenetreRenaissance(scene: Phaser.Scene, options: OptionsRenaissance): FenetreRenaissance {
  const { t } = options.textes;
  let confirmer = false;
  const fenetre = creerFenetre(scene, {
    titre: t("renaissance.titre"), fermer: t("boutons.fermer"), ...options.fenetre,
    quandChange: (ouverte) => {
      confirmer = false;
      options.quandChange?.(ouverte);
    },
  });

  const ligneRenaitre = (): LigneFenetre => {
    const etat = options.etat();
    const pret = options.peutRenaitre();
    const gemmes = gemmesARecevoir(options.reglage, options.pieces());
    const apres = { ...etat, nombre: etat.nombre + 1 };
    return {
      texte: t("renaissance.renaitre"),
      detail: pret
        ? t("renaissance.detailPret", { gemmes, bonus: enFois(options.textes, multiplicateurRenaissance(apres, options.reglage)) })
        : t("renaissance.detailPasEncore"),
      bouton: confirmer ? t("renaissance.confirmer") : t("renaissance.renaitre"),
      couleur: confirmer ? ROUGE : VIOLET,
      actif: pret,
      rappel: () => {
        if (!options.peutRenaitre()) return;
        if (!confirmer) {
          confirmer = true;
          rafraichir();
          return;
        }
        confirmer = false;
        options.renaitre();
        rafraichir();
      },
    };
  };

  const ligneBoost = (id: string, max: number): LigneFenetre => {
    const etat = options.etat();
    const cout = coutBoost(etat, options.reglage, id);
    // l'effet qu'on achète (le niveau suivant), et l'effet atteint une fois au maximum : jamais « +0 % » à l'achat
    const parNiveau = options.reglage.boosts.find((b) => b.id === id)?.effetParNiveau ?? 0;
    const effet = effetBoost(etat, options.reglage, id) + (cout === undefined ? 0 : parNiveau);
    const valeur = id === "depart" ? options.textes.nombre(effet) : `${Math.round(effet * 100)}`;
    return {
      texte: `${t(`renaissance.boosts.${id}.nom`)} · ${t("renaissance.niveau", { n: niveauBoost(etat, id), max })}`,
      detail: t(`renaissance.boosts.${id}.effet`, { n: valeur }),
      bouton: cout === undefined ? t("renaissance.max") : t("renaissance.prix", { n: cout }),
      actif: peutAcheterBoost(etat, options.reglage, id),
      rappel: () => {
        if (!acheterBoost(options.etat(), options.reglage, id)) return;
        options.quandAchat();
        rafraichir();
      },
    };
  };

  const rafraichir = (): void => {
    const etat = options.etat();
    fenetre.sousTitre(t("renaissance.sousTitre", {
      gemmes: etat.gemmes, n: etat.nombre, bonus: enFois(options.textes, multiplicateurRenaissance(etat, options.reglage)),
    }));
    fenetre.lignes([ligneRenaitre(), ...options.reglage.boosts.map((b) => ligneBoost(b.id, b.niveauMax))]);
  };

  return {
    ouvrir: () => {
      confirmer = false;
      rafraichir();
      fenetre.ouvrir();
    },
    fermer: () => fenetre.fermer(),
    ouverte: () => fenetre.ouverte(),
    rafraichir,
    fenetre,
  };
}
