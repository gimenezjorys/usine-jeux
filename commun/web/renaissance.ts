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
import reglages from "./reglages.json" with { type: "json" };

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
const CONFETTIS = [0xffcf4a, 0xff4f8b, 0x4cc93a, 0x3a9bff, 0x9b5cf0, 0xffffff];
const FETE = { confettis: 70, dureeMs: 2600, profondeur: 95 };

// La fête après « Renaître » : une pluie de confettis et le nouveau bonus de gains en grand, puis tout s'efface.
// Rien n'est touchable : le jeu continue dessous.
export function feterRenaissance(scene: Phaser.Scene, titre: string, bonus: string): void {
  const L = reglages.largeur;
  const H = reglages.hauteur;
  const fete = scene.add.container(0, 0).setDepth(FETE.profondeur).setScrollFactor(0);
  const lueur = scene.add.circle(L / 2, H / 2, 260, 0xffe28a, 0.35).setScale(0.2);
  const style = (taille: number): Phaser.Types.GameObjects.Text.TextStyle => ({
    fontFamily: reglages.police, fontSize: `${taille}px`, fontStyle: "bold", color: "#fff6d8", stroke: "#3a2410", strokeThickness: taille / 6,
  });
  const grand = scene.add.text(L / 2, H / 2 - 36, titre, style(76)).setOrigin(0.5).setScale(0);
  const gain = scene.add.text(L / 2, H / 2 + 50, `× ${bonus}`, style(60)).setOrigin(0.5).setScale(0).setColor("#ffcf4a");
  fete.add([lueur, grand, gain]);
  scene.tweens.add({ targets: lueur, scale: 1.6, alpha: 0, duration: 900, ease: "Cubic.easeOut" });
  scene.tweens.add({ targets: grand, scale: 1, duration: 420, ease: "Back.easeOut" });
  scene.tweens.add({ targets: gain, scale: 1, duration: 420, delay: 220, ease: "Back.easeOut" });
  for (let i = 0; i < FETE.confettis; i++) {
    const x = L / 2 + Phaser.Math.Between(-120, 120);
    const bout = scene.add.rectangle(x, H / 2, Phaser.Math.Between(10, 18), Phaser.Math.Between(6, 10), CONFETTIS[i % CONFETTIS.length]);
    bout.setAngle(Phaser.Math.Between(0, 360));
    fete.add(bout);
    scene.tweens.add({
      targets: bout, x: Phaser.Math.Between(40, L - 40), y: { from: H / 2, to: H + 30 }, angle: bout.angle + Phaser.Math.Between(-540, 540),
      duration: Phaser.Math.Between(1400, FETE.dureeMs), ease: "Quad.easeIn",
    });
  }
  scene.tweens.add({ targets: [grand, gain], alpha: 0, delay: FETE.dureeMs - 600, duration: 500 });
  scene.time.delayedCall(FETE.dureeMs + 100, () => fete.destroy());
}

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
        feterRenaissance(scene, t("renaissance.titre"), enFois(options.textes, multiplicateurRenaissance(options.etat(), options.reglage)));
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
