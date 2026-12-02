// La boutique de la surface : les 5 améliorations (nom, effet, niveau, prix) et « Fermer ».
import Phaser from "phaser";
import { creerBouton } from "../../../commun/web/bouton.ts";
import type { Bouton } from "../../../commun/web/bouton.ts";
import type { Traducteur } from "../../../commun/web/textes.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import { coutTatou, niveauDe, niveauMax, pieces } from "../coeur/index.ts";
import type { EquilibrageTatou, Partie } from "../coeur/index.ts";

const IDS: string[] = ["griffes", "sac", "lampe", "dynamite", "robot"];

export interface Boutique {
  ouvrir(): void;
  fermer(): void;
  ouverte(): boolean;
  rafraichir(): void;
}

export function creerBoutique(
  scene: Phaser.Scene, textes: Traducteur, p: () => Partie, eq: EquilibrageTatou, acheter: (id: string) => void,
): Boutique {
  const { t } = textes;
  const police = reglages.police;
  const fond = scene.add.rectangle(640, 360, 800, 640, 0x14181f, 0.97).setStrokeStyle(4, 0xffd45c).setInteractive();
  const titre = scene.add.text(640, 80, t("boutons.boutique"), { fontFamily: police, fontSize: "34px", color: "#ffd45c", fontStyle: "bold" }).setOrigin(0.5);
  const panneau = scene.add.container(0, 0, [fond, titre]).setScrollFactor(0).setDepth(20).setVisible(false);
  const lignes: Array<{ id: string; niveau: Phaser.GameObjects.Text; bouton: Bouton }> = [];

  IDS.forEach((id, i) => {
    const y = 160 + i * 94;
    const nom = scene.add.text(270, y - 22, t(`ameliorations.${id}.nom`), { fontFamily: police, fontSize: "26px", color: "#ffffff", fontStyle: "bold" });
    const description = scene.add.text(270, y + 10, t(`ameliorations.${id}.description`), { fontFamily: police, fontSize: "18px", color: "#c8d0e0", wordWrap: { width: 360 } });
    const niveau = scene.add.text(700, y, "", { fontFamily: police, fontSize: "20px", color: "#c8d0e0" }).setOrigin(0.5);
    const bouton = creerBouton(scene, { x: 900, y, largeur: 230, hauteur: 78, couleur: 0x2369c4, texte: "", taille: 22, rappel: () => acheter(id) });
    panneau.add([nom, description, niveau, bouton.conteneur]);
    lignes.push({ id, niveau, bouton });
  });
  const fermer = creerBouton(scene, { x: 640, y: 638, largeur: 240, hauteur: 64, couleur: 0x555e6b, texte: t("boutons.fermer"), taille: 24, rappel: () => panneau.setVisible(false) });
  panneau.add(fermer.conteneur);
  // Tous les enfants fixés à l'écran : sinon leur zone de toucher suit la caméra et ne répond plus.
  panneau.setScrollFactor(0, 0, true);

  const rafraichir = (): void => {
    const partie = p();
    for (const ligne of lignes) {
      const niveau = niveauDe(partie, eq, ligne.id);
      const cout = coutTatou(partie, eq, ligne.id); // undefined au niveau maximum
      const auMax = cout === undefined || niveau >= niveauMax(eq, ligne.id);
      ligne.niveau.setText(t("affichage.niveau", { n: niveau }));
      ligne.bouton.etiquette.setText(auMax ? t("affichage.niveauMax") : `${t("boutons.ameliorer")}\n${t("affichage.prix", { n: cout })}`);
      ligne.bouton.activer(!auMax && pieces(partie, eq) >= cout);
    }
  };

  return {
    ouvrir: () => { rafraichir(); panneau.setVisible(true); },
    fermer: () => panneau.setVisible(false),
    ouverte: () => panneau.visible,
    rafraichir,
  };
}
