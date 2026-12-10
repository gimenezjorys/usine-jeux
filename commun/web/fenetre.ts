// Une fenêtre par-dessus le jeu : voile sombre, cadre, titre, sous-titre, une liste de lignes et « Fermer ».
// Copiée de la boutique de Tatou (qui garde la sienne) pour servir à tous les jeux.
// Mode d'emploi :
//   const f = creerFenetre(scene, { titre: "Graines", fermer: t("boutons.fermer"), quandChange: (ouverte) => … });
//   f.lignes([{ texte: "Carotte", detail: "2 pièces", bouton: "Acheter", actif: true, rappel: () => … }]);
//   (une ligne peut porter icone: "plante-carotte-2" : l'image est posée à gauche, le texte se décale)
//   f.sousTitre("Réassort dans 3:12"); f.ouvrir(); f.fermer(); f.ouverte();
// lignes() refait la liste (ou la met à jour sur place si sa forme n'a pas changé) ; plus de 5 lignes : 2 ou 3 colonnes.
// Tout est fixé à l'écran (la caméra peut défiler dessous) ; les boutons font 84 de haut (44 px sur un téléphone).
import Phaser from "phaser";
import { creerBouton } from "./bouton.ts";
import type { Bouton, OptionsBouton } from "./bouton.ts";
import reglages from "./reglages.json" with { type: "json" };

export interface LigneFenetre {
  texte: string;
  detail?: string; // une seconde ligne plus petite (effet, prix, stock)
  bouton?: string; // pas de bouton : une ligne d'information
  actif?: boolean;
  couleur?: number; // la couleur du bouton
  rappel?: () => void;
  icone?: string; // une image du jeu (clé de texture) posée à gauche de la ligne, si elle est chargée
}

export interface CouleursFenetre {
  voile: number;
  cadre: number;
  bord: number;
  texte: string;
  doux: string;
  bouton: number;
  fermer: number;
}

export interface OptionsFenetre {
  titre: string;
  fermer: string; // le texte du bouton « Fermer »
  largeur?: number;
  hauteur?: number;
  profondeur?: number;
  couleurs?: Partial<CouleursFenetre>;
  quandChange?: (ouverte: boolean) => void;
  bouton?: (scene: Phaser.Scene, options: OptionsBouton) => Bouton; // les boutons au style du jeu (creerBouton par défaut)
  ajuster?: boolean; // la fenêtre prend la hauteur de ses lignes (hauteur devient un maximum), au lieu d'un grand vide
  lisere?: boolean; // un liseré blanc à l'intérieur du cadre (le style de Zou)
}

export interface Fenetre {
  conteneur: Phaser.GameObjects.Container;
  ouvrir(): void;
  fermer(): void;
  ouverte(): boolean;
  titre(texte: string): void;
  sousTitre(texte: string): void;
  lignes(lignes: LigneFenetre[]): void;
  boutons(): Bouton[]; // les boutons des lignes, dans l'ordre (les tests les retrouvent)
  boutonFermer: Bouton;
}

const DEFAUT: CouleursFenetre = {
  voile: 0x000000, cadre: 0xfff6e2, bord: 0x6b4a2b, texte: "#3b2a1a", doux: "#7a6450", bouton: 0x3fa45b, fermer: 0xd9566b,
};
const MAX_PAR_COLONNE = 5;
const HAUTEUR_MIN = 330; // une fenêtre ajustée : le titre, une ligne et « Fermer »
const PAS = 92;

export function creerFenetre(scene: Phaser.Scene, options: OptionsFenetre): Fenetre {
  const c = { ...DEFAUT, ...options.couleurs };
  const L = reglages.largeur;
  const H = reglages.hauteur;
  const largeur = options.largeur ?? 1080;
  const hauteur = options.hauteur ?? 690;
  const haut = (H - hauteur) / 2;
  const style = (taille: number, couleur: string, gras = true): Phaser.Types.GameObjects.Text.TextStyle =>
    ({ fontFamily: reglages.police, fontSize: `${taille}px`, color: couleur, fontStyle: gras ? "bold" : "normal" });

  const voile = scene.add.rectangle(L / 2, H / 2, L, H, c.voile, 0.55).setInteractive();
  const cadre = scene.add.graphics();
  const dessinerCadre = (h: number): void => {
    cadre.clear().fillStyle(c.cadre).fillRoundedRect((L - largeur) / 2, haut, largeur, h, 28)
      .lineStyle(6, c.bord).strokeRoundedRect((L - largeur) / 2, haut, largeur, h, 28);
    if (options.lisere) cadre.lineStyle(3, 0xffffff, 0.8).strokeRoundedRect((L - largeur) / 2 + 10, haut + 10, largeur - 20, h - 20, 20);
  };
  dessinerCadre(hauteur);
  const titre = scene.add.text(L / 2, haut + 44, options.titre, style(38, c.texte)).setOrigin(0.5);
  const sousTitre = scene.add.text(L / 2, haut + 92, "", style(28, c.doux, false)).setOrigin(0.5);
  const liste = scene.add.container(0, 0);
  const conteneur = scene.add.container(0, 0, [voile, cadre, titre, sousTitre, liste]).setDepth(options.profondeur ?? 40).setVisible(false);
  let boutons: Bouton[] = [];

  const fermer = (): void => {
    if (!conteneur.visible) return;
    conteneur.setVisible(false);
    options.quandChange?.(false);
  };
  const fabrique = options.bouton ?? creerBouton;
  const boutonFermer = fabrique(scene, {
    x: L / 2, y: haut + hauteur - 56, largeur: 260, hauteur: 84, couleur: c.fermer, texte: options.fermer, taille: 30, rappel: fermer,
  });
  conteneur.add(boutonFermer.conteneur);

  // ajuster : la fenêtre a la hauteur de ses lignes, centrée à l'ouverture. Ouverte, elle ne fait que grandir vers
  // le bas, sans bouger : un bouton ne glisse jamais sous le doigt (un réassort qui ajoute une graine, par exemple).
  let hauteurActuelle = hauteur;
  const ajusterA = (rangees: number): void => {
    if (!options.ajuster) return;
    const besoin = Math.min(hauteur, Math.max(HAUTEUR_MIN, 160 + (rangees - 1) * PAS + 170));
    const h = conteneur.visible ? Math.max(hauteurActuelle, besoin) : besoin;
    if (h === hauteurActuelle && conteneur.visible) return;
    hauteurActuelle = h;
    dessinerCadre(h);
    boutonFermer.conteneur.y = haut + h - 56;
    if (!conteneur.visible) conteneur.y = (hauteur - h) / 2;
    conteneur.y = Math.min(conteneur.y, H - 10 - haut - h); // grandie ouverte : le bas reste à l'écran
    voile.y = H / 2 - conteneur.y;
  };

  // Une liste de même forme (même nombre de lignes, boutons aux mêmes places) est mise à jour sur place :
  // un bouton n'est jamais détruit entre l'appui et le lever du doigt.
  let forme: string | undefined; // aucune liste encore : même une seule ligne sans détail ni bouton se dessine
  let vues: Array<{ nom: Phaser.GameObjects.Text; detail?: Phaser.GameObjects.Text; bouton?: Bouton; image?: Phaser.GameObjects.Image }> = [];
  const ICONES = [64, 48, 40]; // la taille de l'icône d'une ligne, selon le nombre de colonnes
  let ICONE = 64;
  const aIcone = (l: LigneFenetre): boolean => l.icone !== undefined && scene.textures.exists(l.icone);
  let rappels: Array<() => void> = [];
  const lignes = (contenu: LigneFenetre[]): void => {
    const nouvelleForme = contenu.map((l) => `${l.detail !== undefined ? "d" : ""}${l.bouton !== undefined ? "b" : ""}${aIcone(l) ? "i" : ""}`).join(",");
    rappels = contenu.map((l) => l.rappel ?? ((): void => undefined));
    if (nouvelleForme === forme) {
      contenu.forEach((ligne, i) => {
        const vue = vues[i];
        if (!vue) return;
        if (vue.nom.text !== ligne.texte) vue.nom.setText(ligne.texte);
        if (vue.image && ligne.icone !== undefined && vue.image.texture.key !== ligne.icone) {
          vue.image.setTexture(ligne.icone).setScale(ICONE / Math.max(vue.image.width, vue.image.height));
        }
        if (vue.detail && vue.detail.text !== ligne.detail) vue.detail.setText(ligne.detail ?? "");
        if (vue.bouton && ligne.bouton !== undefined) {
          if (vue.bouton.etiquette.text !== ligne.bouton) vue.bouton.etiquette.setText(ligne.bouton);
          vue.bouton.activer(ligne.actif ?? true);
        }
      });
      return;
    }
    forme = nouvelleForme;
    liste.removeAll(true);
    boutons = [];
    vues = [];
    const colonnes = Math.min(3, Math.max(1, Math.ceil(contenu.length / MAX_PAR_COLONNE)));
    const parColonne = Math.ceil(contenu.length / colonnes);
    const largeurColonne = (largeur - 40) / colonnes;
    const largeurBouton = colonnes === 1 ? 240 : colonnes === 2 ? 190 : 150;
    ICONE = ICONES[colonnes - 1] ?? 40;
    ajusterA(parColonne);
    contenu.forEach((ligne, i) => {
      const col = Math.floor(i / parColonne);
      const bord = (L - largeur) / 2 + 20 + col * largeurColonne + 16;
      const gauche = bord + (aIcone(ligne) ? ICONE + 12 : 0);
      const droite = bord + largeurColonne - 32;
      const y = haut + 160 + (i % parColonne) * PAS;
      const place = droite - gauche - (ligne.bouton !== undefined ? largeurBouton + 12 : 0);
      // tailles lisibles sur un téléphone (le jeu y est réduit à ~0,54) : jamais moins de ~11 px à l'écran
      const taille = colonnes === 3 ? 26 : 30;
      const tailleDetail = colonnes === 3 ? 22 : 25;
      const nom = scene.add.text(gauche, ligne.detail !== undefined ? y - 16 : y, ligne.texte, style(taille, c.texte))
        .setOrigin(0, 0.5).setWordWrapWidth(place);
      // un nom trop long pour une ligne rapetisse au lieu de passer sur son détail
      for (let t = taille - 2; ligne.detail !== undefined && nom.height > taille * 1.6 && t >= 18; t -= 2) nom.setFontSize(t);
      liste.add(nom);
      const vue: (typeof vues)[number] = { nom };
      if (aIcone(ligne)) {
        vue.image = scene.add.image(bord + ICONE / 2, y, ligne.icone ?? "");
        liste.add(vue.image.setScale(ICONE / Math.max(vue.image.width, vue.image.height)));
      }
      vues.push(vue);
      if (ligne.detail !== undefined) {
        vue.detail = scene.add.text(gauche, y + 18, ligne.detail, style(tailleDetail, c.doux, false)).setOrigin(0, 0.5).setWordWrapWidth(place);
        // un détail trop long rapetisse un peu plutôt que de déborder sur la ligne suivante
        // (à côté d'une icône, la place est plus courte : le détail reste sur une ligne)
        const trop = (t: number): boolean => (aIcone(ligne) ? (vue.detail?.height ?? 0) > t * 1.5 && t >= 16 : (vue.detail?.height ?? 0) > tailleDetail * 2.6 && t >= 20);
        for (let t = tailleDetail - 1; trop(t); t -= 1) vue.detail.setFontSize(t);
        liste.add(vue.detail);
      }
      if (ligne.bouton === undefined) return;
      const bouton = fabrique(scene, {
        x: droite - largeurBouton / 2, y, largeur: largeurBouton, hauteur: 84, couleur: ligne.couleur ?? c.bouton,
        texte: ligne.bouton, taille: colonnes === 3 ? 24 : 28, rappel: () => rappels[i]?.(),
      });
      bouton.activer(ligne.actif ?? true);
      liste.add(bouton.conteneur);
      boutons.push(bouton);
      vue.bouton = bouton;
    });
    liste.setScrollFactor(0, 0, true); // les enfants de la liste aussi : sinon leur zone de toucher suit la caméra
  };
  conteneur.setScrollFactor(0, 0, true);

  return {
    conteneur,
    ouvrir: () => {
      if (conteneur.visible) return;
      conteneur.setVisible(true);
      options.quandChange?.(true);
    },
    fermer,
    ouverte: () => conteneur.visible,
    titre: (texte) => { titre.setText(texte); },
    sousTitre: (texte) => { sousTitre.setText(texte); },
    lignes,
    boutons: () => boutons,
    boutonFermer,
  };
}
