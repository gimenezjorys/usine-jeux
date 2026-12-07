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
const CLE_VUES = "usine.tatou.tutoriel.vues"; // les bulles uniques déjà montrées (uneFois)

export class Tutoriel {
  private textes: Traducteur;
  private portail: Portail;
  private bulle: Phaser.GameObjects.Container;
  private texte: Phaser.GameObjects.Text;
  private etape: number;
  private cachee = false;
  private fete = false; // une fête (bannière, carte) est à l'écran ou en file : la bulle attend
  private message = false; // un message du jeu est à l'écran, au même endroit : la bulle attend
  private scene: Phaser.Scene;
  private vues: string[];
  private unique: number | undefined; // une bulle montrée une seule fois (une pastille qui apparaît), avant l'étape en cours
  private minuteur: Phaser.Time.TimerEvent | undefined;

  constructor(scene: Phaser.Scene, textes: Traducteur, portail: Portail, largeur: number) {
    this.textes = textes;
    this.portail = portail;
    this.scene = scene;
    this.vues = (portail.lire(CLE_VUES) ?? "").split(",").filter((v) => v !== "");
    this.etape = Number(portail.lire(CLE_TUTORIEL) ?? 0) || 0;
    const B = apparence.bois;
    const fond = scene.add.graphics().fillStyle(couleur(B.papier)).fillRoundedRect(-largeur / 2, -42, largeur, 84, 18)
      .lineStyle(3, couleur(apparence.contour)).strokeRoundedRect(-largeur / 2, -42, largeur, 84, 18);
    this.texte = scene.add.text(0, 0, "", { ...styleTexte(apparence.tailles.texte, B.encre), align: "center", wordWrap: { width: largeur - 40 } }).setOrigin(0.5);
    this.bulle = scene.add.container(reglages.largeur / 2, 150, [fond, this.texte]).setSize(largeur, 84).setScrollFactor(0).setDepth(22);
    this.bulle.setInteractive().on("pointerup", () => {
      if (this.unique !== undefined) this.finUnique();
      else this.etapeFaite(this.etape);
    });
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

  // Une fête arrive ou finit : la bulle se cache pendant, et revient après.
  enFete(oui: boolean): void {
    this.fete = oui;
    this.montrer();
  }

  // Un message du jeu s'affiche ou s'efface (appelé à chaque image : rien ne change sans changement).
  enMessage(oui: boolean): void {
    if (this.message === oui) return;
    this.message = oui;
    this.montrer();
  }

  // La phrase n, une seule fois dans la vie du joueur (gardée par le portail) ; elle passe d'un toucher ou seule.
  uneFois(n: number): void {
    if (this.vues.includes(String(n))) return;
    this.vues.push(String(n));
    this.portail.ecrire(CLE_VUES, this.vues.join(","));
    this.unique = n;
    this.minuteur?.remove();
    this.minuteur = undefined;
    this.montrer();
  }

  private finUnique(): void {
    this.unique = undefined;
    this.minuteur?.remove();
    this.minuteur = undefined;
    this.montrer();
  }

  private montrer(): void {
    if (this.unique !== undefined) {
      const visible = !this.cachee && !this.fete && !this.message;
      this.bulle.setVisible(visible);
      this.texte.setText(this.textes.t(`tutoriel.${this.unique}`));
      // Le temps ne court que bulle visible : cachée par l'écran titre ou une fête, elle attend.
      if (visible && !this.minuteur) this.minuteur = this.scene.time.delayedCall(apparence.revenir.tutorielMs, () => this.finUnique());
      return;
    }
    const fini = this.etape >= PHRASES.length;
    this.bulle.setVisible(!fini && !this.cachee && !this.fete && !this.message);
    if (!fini) this.texte.setText(this.textes.t(`tutoriel.${PHRASES[this.etape]}`));
  }
}
