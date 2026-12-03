// La boutique de la surface : les 5 améliorations (nom, effet, niveau, prix) et « Fermer », sur une planche de bois.
import Phaser from "phaser";
import type { Bouton } from "../../../commun/web/bouton.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import type { Traducteur } from "../../../commun/web/textes.ts";
import { coutTatou, niveauDe, niveauMax, pieces } from "../coeur/index.ts";
import type { EquilibrageTatou, Partie } from "../coeur/index.ts";
import apparence from "./apparence.json" with { type: "json" };
import { creerPlanche, dessinerPlanche, texteBois } from "./bois.ts";
import { enImage } from "./textures.ts";

export interface Boutique {
  ouvrir(): void;
  fermer(): void;
  ouverte(): boolean;
  rafraichir(): void;
  carte(id: string): { objets: Phaser.GameObjects.Components.Transform[]; x: number; y: number } | undefined; // pour effetAchat
}

// Les améliorations de Tatou, puis les objets du cœur commun (le robot), dans l'ordre de l'équilibrage.
function identifiants(eq: EquilibrageTatou): string[] {
  return [...eq.creusage.ameliorations.map((a) => a.id), ...eq.objets.map((o) => o.id)];
}

export function creerBoutique(
  scene: Phaser.Scene, textes: Traducteur, p: () => Partie, eq: EquilibrageTatou,
  acheter: (id: string) => void, quandChange: (ouverte: boolean) => void,
): Boutique {
  const { t } = textes;
  const tailles = apparence.tailles;
  const cx = reglages.largeur / 2;
  const voile = scene.add.rectangle(cx, reglages.hauteur / 2, reglages.largeur, reglages.hauteur, couleurFond(), 0.55).setInteractive();
  const planche = scene.add.graphics();
  dessinerPlanche(planche, cx - 430, 16, 860, 688, 24);
  const titre = texteBois(scene, cx, 62, t("boutons.boutique"), tailles.titre, apparence.bois.or).setOrigin(0.5);
  const panneau = scene.add.container(0, 0, [voile, planche, titre]).setScrollFactor(0).setDepth(20).setVisible(false);
  const lignes: Array<{ id: string; niveau: Phaser.GameObjects.Text; bouton: Bouton; objets: Phaser.GameObjects.Components.Transform[]; y: number }> = [];

  identifiants(eq).forEach((id, i) => {
    const y = 148 + i * 98;
    // L'image de l'objet (planche ChatGPT), s'il y en a une ; sinon le texte prend toute la place.
    const image = enImage(`achat-${id}`);
    const gauche = image ? cx - 310 : cx - 390;
    const dessin = image ? scene.add.image(cx - 360, y, `achat-${id}`) : undefined;
    if (dessin) panneau.add(dessin);
    const nom = texteBois(scene, gauche, y - 30, t(`ameliorations.${id}.nom`), 28);
    const description = texteBois(scene, gauche, y + 2, t(`ameliorations.${id}.description`), tailles.texte, apparence.bois.texteDoux)
      .setWordWrapWidth(image ? 360 : 420).setLineSpacing(-6);
    const niveau = texteBois(scene, cx + 90, y, "", tailles.texte, apparence.bois.texteDoux).setOrigin(0.5);
    const bouton = creerPlanche(scene, { x: cx + 285, y, largeur: 230, hauteur: 82, texte: "", teinte: apparence.interface.boutons.vert, rappel: () => acheter(id) });
    panneau.add([nom, description, niveau, bouton.conteneur]);
    lignes.push({ id, niveau, bouton, objets: [nom, description, niveau, bouton.conteneur, ...(dessin ? [dessin] : [])], y });
  });
  const fermer = (): void => {
    panneau.setVisible(false);
    quandChange(false);
  };
  const boutonFermer = creerPlanche(scene, { x: cx, y: 646, largeur: 240, hauteur: 64, texte: t("boutons.fermer"), teinte: apparence.interface.boutons.rose, rappel: fermer });
  panneau.add(boutonFermer.conteneur);
  // Tous les enfants fixés à l'écran : sinon leur zone de toucher suit la caméra et ne répond plus.
  panneau.setScrollFactor(0, 0, true);

  const rafraichir = (): void => {
    const partie = p();
    const argent = pieces(partie, eq);
    for (const ligne of lignes) {
      const cout = coutTatou(partie, eq, ligne.id);
      const auMax = cout === undefined || niveauDe(partie, eq, ligne.id) >= niveauMax(eq, ligne.id);
      ligne.niveau.setText(t("affichage.niveau", { n: niveauDe(partie, eq, ligne.id) }));
      const prix = cout ?? 0;
      ligne.bouton.etiquette.setText(auMax ? t("affichage.niveauMax") : `${t("boutons.ameliorer")}\n${t("affichage.prix", { n: prix })}`);
      ligne.bouton.activer(!auMax && argent >= prix);
    }
  };

  return {
    ouvrir: () => {
      rafraichir();
      panneau.setVisible(true);
      quandChange(true);
    },
    fermer,
    ouverte: () => panneau.visible,
    rafraichir,
    carte: (id) => {
      const ligne = lignes.find((l) => l.id === id);
      return ligne ? { objets: ligne.objets, x: cx + 285, y: ligne.y } : undefined;
    },
  };
}

function couleurFond(): number {
  return parseInt(apparence.fond.slice(1), 16);
}
