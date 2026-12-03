// Le tutoriel : 3 bulles au plus (creuser, remonter et vendre, améliorer), prises dans les phrases
// « tutoriel » de textes.<langue>.json, une par une, dans une bulle de papier en bas, entre les panneaux
// (elle ne cache aucun bouton). Chacune passe quand le geste est fait (etapeFaite) ou d'un toucher sur la bulle ;
// l'étape est gardée par le portail : finie, l'aide ne revient plus.
import Phaser from "phaser";
import type { Portail } from "../../../commun/portails/portail.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import type { Traducteur } from "../../../commun/web/textes.ts";
import apparence from "./apparence.json" with { type: "json" };
import { couleur, styleTexte } from "./bois.ts";

const CLE_TUTORIEL = "usine.tatou.tutoriel";
// Les phrases montrées (numéros dans « tutoriel ») : creuser, remonter et vendre, améliorer.
export const BULLES = { creuser: 0, vendre: 1, ameliorer: 2 };
const PHRASES = [0, 2, 3];

export class Tutoriel {
  private textes: Traducteur;
  private portail: Portail;
  private bulle: Phaser.GameObjects.Container;
  private texte: Phaser.GameObjects.Text;
  private etape: number;
  private cachee = false;

  constructor(scene: Phaser.Scene, textes: Traducteur, portail: Portail, largeur: number) {
    this.textes = textes;
    this.portail = portail;
    this.etape = Number(portail.lire(CLE_TUTORIEL) ?? 0) || 0;
    const B = apparence.bois;
    const fond = scene.add.graphics().fillStyle(couleur(B.papier)).fillRoundedRect(-largeur / 2, -42, largeur, 84, 18)
      .lineStyle(3, couleur(apparence.contour)).strokeRoundedRect(-largeur / 2, -42, largeur, 84, 18);
    this.texte = scene.add.text(0, 0, "", { ...styleTexte(apparence.tailles.texte, B.encre), align: "center", wordWrap: { width: largeur - 40 } }).setOrigin(0.5);
    this.bulle = scene.add.container(reglages.largeur / 2, 150, [fond, this.texte]).setSize(largeur, 84).setScrollFactor(0).setDepth(22);
    this.bulle.setInteractive().on("pointerup", () => this.etapeFaite(this.etape));
    this.cachee = true; // montrée après l'écran titre (cacher(false))
    this.montrer();
  }

  // Le geste de l'étape n est fait : la phrase suivante (rien si ce n'était pas l'étape en cours).
  etapeFaite(n: number): void {
    if (this.etape !== n) return;
    this.etape += 1;
    this.portail.ecrire(CLE_TUTORIEL, String(this.etape));
    this.montrer();
  }

  // Cachée pendant l'écran titre et la boutique (elle couvrait « Fermer »), elle revient ensuite.
  cacher(oui: boolean): void {
    this.cachee = oui;
    this.montrer();
  }

  private montrer(): void {
    const fini = this.etape >= PHRASES.length;
    this.bulle.setVisible(!fini && !this.cachee);
    if (!fini) this.texte.setText(this.textes.t(`tutoriel.${PHRASES[this.etape]}`));
  }
}
