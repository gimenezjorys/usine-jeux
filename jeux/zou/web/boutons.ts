// Les boutons de Zou, au style du jeu : des cartes douces comme les bulles et la barre des graines
// (fond clair teinté, contour brun, texte brun), avec l'icône peinte du jeu à gauche quand il y en a une.
// Même forme que les boutons du socle (commun/web/bouton.ts) : le dessus s'enfonce, déclenché au lever du doigt.
import Phaser from "phaser";
import { dessinerBonbon, nuance } from "../../../commun/web/bouton.ts";
import type { Bouton, OptionsBouton } from "../../../commun/web/bouton.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import apparence from "./apparence.json" with { type: "json" };
import { aImage } from "./images.ts";

const B = apparence.boutons;
const CONTOUR = parseInt(apparence.contour.slice(1), 16);
const ENFONCE = 6;
const ETEINT = parseInt(B.eteint.slice(1), 16);
const ETEINT_DESSOUS = parseInt(B.eteintDessous.slice(1), 16);

export interface OptionsBoutonZou extends OptionsBouton {
  icone?: string; // une image du jeu (objet-piece, objet-coffre…), posée à gauche
}

// Le dessus d'une carte : fond clair, reflet, liseré blanc, contour brun.
function dessinerCarte(g: Phaser.GameObjects.Graphics, l: number, h: number, fond: number): void {
  const r = Math.min(B.rayon, h / 2);
  g.fillStyle(fond).fillRoundedRect(-l / 2, -h / 2, l, h, r);
  g.fillStyle(0xffffff, 0.45).fillRoundedRect(-l / 2 + 8, -h / 2 + 5, l - 16, h * 0.3, Math.min(r - 4, h * 0.15));
  g.lineStyle(2, 0xffffff, 0.7).strokeRoundedRect(-l / 2 + 5, -h / 2 + 5, l - 10, h - 10, Math.max(4, r - 5));
  g.lineStyle(4, CONTOUR).strokeRoundedRect(-l / 2, -h / 2, l, h, r);
}

export function creerBoutonZou(scene: Phaser.Scene, o: OptionsBoutonZou): Bouton {
  const { largeur: l, hauteur: h } = o;
  const fond = nuance(o.couleur, B.clair);
  const dessous = scene.add.graphics();
  const corps = scene.add.graphics();
  // Actif : la couleur du bouton ; éteint : la même carte en gris-beige, opaque (rien du décor ne passe à travers).
  const peindre = (allume: boolean): void => {
    dessous.clear();
    corps.clear();
    dessinerBonbon(dessous, l, h, allume ? nuance(o.couleur, B.epaisseur) : ETEINT_DESSOUS, CONTOUR, true);
    dessinerCarte(corps, l, h, allume ? fond : ETEINT);
  };
  peindre(true);
  let image: Phaser.GameObjects.Image | undefined;
  const dessus = scene.add.container(0, 0, [corps]);
  let gauche = -l / 2 + 12;
  if (o.icone && aImage(scene, o.icone)) {
    const taille = h * (o.texte === "" ? B.iconeSeule : B.icone);
    image = scene.add.image(o.texte === "" ? 0 : -l / 2 + 10 + taille / 2, 0, o.icone); // sans texte : l'icône au milieu
    dessus.add(image.setScale(taille / Math.max(image.width, image.height)));
    gauche = -l / 2 + 14 + taille;
  }
  const etiquette = scene.add.text((gauche + l / 2 - 10) / 2, 0, o.texte, {
    fontFamily: reglages.police, fontSize: `${o.taille}px`, color: B.texte, fontStyle: "bold", align: "center",
    wordWrap: { width: l / 2 - 10 - gauche },
  }).setOrigin(0.5).setLineSpacing(-4);
  dessus.add(etiquette);
  const conteneur = scene.add.container(o.x, o.y, [dessous, dessus]).setSize(l, h + ENFONCE);
  conteneur.setData("dessus", dessus);
  conteneur.setData("icone", image);
  conteneur.setInteractive({ useHandCursor: true });
  let actif = true;
  const lever = (): void => { dessus.y = 0; };
  conteneur.on("pointerdown", () => { if (actif) dessus.y = ENFONCE; });
  conteneur.on("pointerout", lever);
  conteneur.on("pointerup", () => {
    lever();
    if (actif) o.rappel();
  });
  return {
    conteneur,
    etiquette,
    activer: (oui) => {
      if (oui === actif) return;
      actif = oui;
      peindre(oui);
      etiquette.setColor(oui ? B.texte : B.texteEteint);
      if (image) image.setAlpha(oui ? 1 : 0.5);
    },
  };
}
