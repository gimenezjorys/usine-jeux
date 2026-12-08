// Les fêtes et les premières fois, une à la fois (file d'attente) : jamais deux bannières l'une sur l'autre.
// Une fête : une bannière courte, des étincelles, un petit zoom, un son (sons.ts, J6). Un nouvel hybride montre
// sa carte « ? + ? » qui se retourne. Une première fois : une bulle qui explique, une seule fois par partie
// (gardée par le portail, comme le tutoriel). Purement visuel.
import Phaser from "phaser";
import type { Portail } from "../../../commun/portails/portail.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import apparence from "./apparence.json" with { type: "json" };
import { couleur, couleurPlante, etincelles } from "./dessin.ts";

const F = apparence.fetes;
const L = reglages.largeur;
const PROFONDEUR = 43;
const PROFONDEUR_JARDIN = 39; // sous les fenêtres (40)
const CLE = "usine.zou.premieres";

// Les premières fois expliquées (une bulle chacune).
export type Premiere = "croisement" | "pluie" | "orage" | "mutation" | "album" | "defis";

interface Entree {
  texte: string;
  bulle: boolean; // une première fois : bulle claire, plus longue
  teinte: string;
  son?: () => void;
  y?: number; // une bulle ailleurs qu'au milieu (au-dessus d'une fenêtre ouverte)
  carte?: { avant: string; apres: string; plante: string }; // la carte d'hybride qui se retourne
}

export class Fetes {
  private scene: Phaser.Scene;
  private portail: Portail;
  private file: Entree[] = [];
  private enCours = false;
  private bulleEnCours = false;
  quandBulle?: () => void; // une bulle de première fois paraît ou part (la scène cache alors l'aide du tutoriel)
  private vues: string[];

  constructor(scene: Phaser.Scene, portail: Portail) {
    this.scene = scene;
    this.portail = portail;
    this.vues = (portail.lire(CLE) ?? "").split(",").filter((v) => v !== "");
  }

  // Une fête (hybride, mutation, défi réussi, jardin complet) : à la suite des autres.
  feter(texte: string, teinte = "#ffe066", son?: () => void, carte?: Entree["carte"]): void {
    this.ajouter({ texte, bulle: false, teinte, son, carte });
  }

  // Une première fois : la bulle n'apparaît qu'une fois par partie.
  premiere(nom: Premiere, texte: string, y?: number): void {
    if (this.vues.includes(nom)) return;
    this.vues.push(nom);
    this.portail.ecrire(CLE, this.vues.join(","));
    this.ajouter({ texte, bulle: true, teinte: "#3b2a1a", y });
  }

  // Une bulle de première fois est à l'écran, à la place de l'aide du tutoriel.
  bulleAffichee(): boolean {
    return this.bulleEnCours;
  }

  dejaVue(nom: Premiere): boolean {
    return this.vues.includes(nom);
  }

  // La partie est effacée : les premières fois reviennent.
  effacer(): void {
    this.vues = [];
    this.file = [];
    this.portail.ecrire(CLE, "");
  }

  occupee(): boolean {
    return this.enCours || this.file.length > 0;
  }

  private bulleFenetre: Phaser.Tweens.Tween | undefined; // la disparition de la bulle posée sur une fenêtre

  private ajouter(entree: Entree): void {
    this.file.push(entree);
    if (!this.enCours) this.suivante();
  }

  private suivante(): void {
    const entree = this.file.shift();
    this.enCours = entree !== undefined;
    const bulle = entree?.bulle === true;
    if (bulle !== this.bulleEnCours) {
      this.bulleEnCours = bulle;
      this.quandBulle?.();
    }
    if (entree === undefined) return;
    const duree = entree.bulle ? F.dureeBulleMs : F.dureeMs;
    const objets = [this.banniere(entree)];
    if (entree.carte) objets.push(this.carte(entree.carte));
    if (!entree.bulle) {
      entree.son?.();
      etincelles(this.scene, L / 2, F.y, F.etincelles);
      const cam = this.scene.cameras.main;
      this.scene.tweens.add({ targets: cam, zoom: F.zoom, duration: 140, yoyo: true, ease: "Quad.easeOut" });
    }
    const fin = this.scene.tweens.add({
      targets: objets, alpha: 0, delay: duree, duration: 300,
      onComplete: () => {
        this.bulleFenetre = undefined;
        for (const o of objets) o.destroy();
        this.suivante();
      },
    });
    this.bulleFenetre = entree.bulle && entree.y !== undefined ? fin : undefined;
  }

  // Une fenêtre change : la bulle qui l'expliquait (album, défis) s'en va tout de suite, sans rester sur la suivante.
  finirBulleFenetre(): void {
    const fin = this.bulleFenetre;
    this.bulleFenetre = undefined;
    if (fin !== undefined && !fin.isFinished()) fin.complete();
  }

  private banniere(e: Entree): Phaser.GameObjects.Container {
    const texte = this.scene.add.text(0, 0, e.texte, {
      fontFamily: reglages.police, fontSize: e.bulle ? "27px" : "36px", color: e.bulle ? "#3b2a1a" : e.teinte, fontStyle: "bold",
      align: "center", wordWrap: { width: e.bulle ? 800 : 700 },
    }).setOrigin(0.5);
    if (!e.bulle) texte.setStroke(apparence.contour, 8);
    const l = Math.max(320, texte.width + 60);
    const h = texte.height + 34;
    const fond = this.scene.add.graphics();
    if (e.bulle) {
      fond.fillStyle(0x000000, 0.25).fillRoundedRect(-l / 2, -h / 2 + 5, l, h, 20).fillStyle(0xfffbe8).fillRoundedRect(-l / 2, -h / 2, l, h, 20)
        .lineStyle(4, parseInt(apparence.contour.slice(1), 16)).strokeRoundedRect(-l / 2, -h / 2, l, h, 20);
    }
    // Une bulle de première fois va au-dessus des parcelles, à la place de l'aide du tutoriel : elle ne cache aucune rangée.
    const yDefaut = e.bulle ? F.yBulle : F.y;
    const c = this.scene.add.container(L / 2, (e.y ?? yDefaut) + (e.carte ? 120 : 0), [fond, texte]).setScrollFactor(0).setScale(0.6)
      .setDepth(e.bulle && e.y === undefined ? PROFONDEUR_JARDIN : PROFONDEUR); // une bulle du jardin passe sous une fenêtre qui s'ouvre
    this.scene.tweens.add({ targets: c, scale: 1, duration: 260, ease: "Back.easeOut" });
    return c;
  }

  // La carte « ? + ? » qui se retourne et montre l'hybride.
  private carte(c: NonNullable<Entree["carte"]>): Phaser.GameObjects.Container {
    const fond = this.scene.add.graphics();
    const nom = this.scene.add.text(0, 48, c.avant, {
      fontFamily: reglages.police, fontSize: "22px", color: "#3b2a1a", fontStyle: "bold", align: "center", wordWrap: { width: 150 },
    }).setOrigin(0.5);
    const dessiner = (revelee: boolean): void => {
      fond.clear().fillStyle(0x000000, 0.25).fillRoundedRect(-80, -86, 160, 180, 18)
        .fillStyle(revelee ? 0xfff6e2 : 0xd9cbb0).fillRoundedRect(-80, -90, 160, 180, 18)
        .lineStyle(4, couleur(apparence.contour)).strokeRoundedRect(-80, -90, 160, 180, 18)
        .fillStyle(revelee ? couleurPlante(c.plante) : 0x8a7a66).fillCircle(0, -24, 38);
    };
    dessiner(false);
    const carte = this.scene.add.container(L / 2, F.y, [fond, nom]).setScrollFactor(0).setDepth(PROFONDEUR);
    this.scene.tweens.add({
      targets: carte, scaleX: 0, delay: 500, duration: 180, yoyo: true,
      onYoyo: () => {
        dessiner(true);
        nom.setText(c.apres);
      },
    });
    return carte;
  }
}
