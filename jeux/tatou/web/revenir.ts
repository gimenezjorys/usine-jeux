// Pourquoi revenir, à l'écran : les pastilles « Album » et « Défis » de la barre du haut, leurs fenêtres (album par
// couche, défis du jour et coffre doré), les moments de fête lus dans les résultats du cœur (nouveau minerai, étoile,
// couche complète, défi réussi, record), les coffres enterrés qui brillent puis éclatent, et la ligne de record du puits.
// Purement visuel : les règles sont dans ../coeur (revenir.ts). Les chiffres sont dans apparence.json, section revenir.
import Phaser from "phaser";
import type { Bouton } from "../../../commun/web/bouton.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import { albumDe, defisDuJour, etatCase, etatCoffreDore, pieces, reclamerCoffreDore, reclamerDefi } from "../coeur/index.ts";
import type { CarteAlbum, EquilibrageTatou, Evenements, Partie, RecompenseCoffre } from "../coeur/index.ts";
import apparence from "./apparence.json" with { type: "json" };
import { couleur, creerPlanche, dessinerCase, dessinerPastille, dessinerPlanche, styleTexte, texteBois } from "./bois.ts";
import { T, centreX, centreY, marge } from "./dessin.ts";
import { pluieDePieces } from "./effets.ts";
import type { Effets } from "./effets.ts";
import { PLACE_DYNAMITE, PLACE_VENDRE, aujourdhui } from "./ecran.ts";
import type { Tutoriel } from "./tutoriel.ts";

const R = apparence.revenir;
const B = apparence.bois;
const C = apparence.interface.boutons;
const L = reglages.largeur;
const H = reglages.hauteur;
const CLE_ALBUM_VU = "usine.tatou.albumVu";
// Les phrases du tutoriel (B3) montrées la première fois qu'une pastille apparaît.
const BULLE_ALBUM = 5;
const BULLE_DEFIS = 6;
type Point = { x: number; y: number };
type Fenetre = "album" | "defis";

// Ce que la scène prête.
export interface LiensRevenir {
  partie: () => Partie;
  fx: Effets;
  tutoriel: Tutoriel;
  ecranDe: (x: number, y: number) => Point; // un point du monde sur l'écran
  son: (nom: "clic" | "vente" | "minerai" | "defi" | "coffre" | "record") => void;
  enregistrer: () => void;
  quandChange: (ouverte: boolean) => void; // une fenêtre s'ouvre ou se ferme
}

// Fixe un objet et tous ses enfants (même ceux des conteneurs imbriqués) à l'écran : sinon leur zone de toucher suit la caméra.
function fixer(objet: Phaser.GameObjects.GameObject): void {
  (objet as unknown as Phaser.GameObjects.Components.ScrollFactor).setScrollFactor?.(0);
  if (objet instanceof Phaser.GameObjects.Container) for (const enfant of objet.list) fixer(enfant);
}

// Le coffre fermé, ouvert, et un bâton de dynamite : dessinés une fois, remplacés par les images des planches
// (icone-coffre, achat-dynamite) quand elles sont arrivées (apparence.images.liste).
function fabriquerTextures(scene: Phaser.Scene): void {
  const dessin = (cle: string, l: number, h: number, f: (g: Phaser.GameObjects.Graphics) => void): void => {
    if (scene.textures.exists(cle)) return;
    const g = scene.make.graphics({}, false);
    f(g);
    g.generateTexture(cle, l, h);
    g.destroy();
  };
  const corps = (g: Phaser.GameObjects.Graphics): void => {
    g.fillStyle(couleur(B.planche)).fillRoundedRect(2, 22, 60, 32, 6).lineStyle(3, couleur(apparence.contour)).strokeRoundedRect(2, 22, 60, 32, 6);
    g.fillStyle(couleur(B.or)).fillRect(28, 22, 8, 32);
  };
  dessin("revenir-coffre", 64, 56, (g) => {
    corps(g);
    g.fillStyle(couleur(B.veine)).fillRoundedRect(2, 6, 60, 18, 8).lineStyle(3, couleur(apparence.contour)).strokeRoundedRect(2, 6, 60, 18, 8);
    g.fillStyle(couleur(B.or)).fillRect(28, 6, 8, 18).fillRoundedRect(26, 18, 12, 12, 3);
  });
  dessin("revenir-coffre-ouvert", 64, 56, (g) => {
    g.fillStyle(couleur(B.veine)).fillRoundedRect(2, 0, 60, 12, 6).lineStyle(3, couleur(apparence.contour)).strokeRoundedRect(2, 0, 60, 12, 6);
    corps(g);
    g.fillStyle(0xfff0a0).fillRect(6, 18, 52, 8);
  });
  dessin("revenir-dynamite", 24, 44, (g) => {
    g.fillStyle(0xd8342c).fillRoundedRect(4, 12, 16, 30, 4).lineStyle(2, couleur(apparence.contour)).strokeRoundedRect(4, 12, 16, 30, 4);
    g.lineStyle(3, 0x5e3b1a).lineBetween(12, 12, 16, 2);
  });
}

export class Revenir {
  private scene: Phaser.Scene;
  private ctx: Contexte;
  private eq: EquilibrageTatou;
  private l: LiensRevenir;
  private pastilles: Record<Fenetre, Bouton>;
  private pointRouge: Phaser.GameObjects.Graphics;
  private panneau: Phaser.GameObjects.Container;
  private titre: Phaser.GameObjects.Text;
  private contenu: Phaser.GameObjects.Container;
  private masque: Phaser.Display.Masks.GeometryMask;
  private ouverte_: Fenetre | undefined;
  private fleche: Phaser.GameObjects.Text;
  private defilement = { decalage: 0, max: 0, doigt: undefined as number | undefined, depart: 0 };
  private ligne: Phaser.GameObjects.Graphics;
  private texteRecord: Phaser.GameObjects.Text;
  private recordLigne: number; // la rangée de la ligne de record (le record au début de la descente)
  private ligneDessinee = -2;
  private badge: Phaser.GameObjects.Text;
  private prochainScintillement = 0;
  private prochaineBanniere = 0;
  private enFile = 0; // les fêtes (bannières, cartes) à l'écran ou qui attendent leur tour
  private recordDit = false; // « Nouveau record ! » une seule fois par descente
  private faits = -1; // les défis faits déjà fêtés aujourd'hui
  private jour = -1;

  constructor(scene: Phaser.Scene, ctx: Contexte, eq: EquilibrageTatou, liens: LiensRevenir) {
    this.scene = scene;
    this.ctx = ctx;
    this.eq = eq;
    this.l = liens;
    fabriquerTextures(scene);
    const P = R.pastilles;
    const pastille = (nom: Fenetre, y: number): Bouton => {
      const image = nom === "album" ? "icone-album" : "icone-coffre";
      const b = creerPlanche(scene, { x: P.x, y, largeur: P.largeur, hauteur: P.hauteur, texte: "", teinte: C.sombre, taille: P.taille, image, rappel: () => this.toucherPastille(nom) });
      b.conteneur.setScrollFactor(0).setDepth(11).setVisible(false);
      return b;
    };
    this.pastilles = { album: pastille("album", P.album), defis: pastille("defis", P.defis) };
    this.pointRouge = scene.add.graphics().fillStyle(couleur(P.pointRouge)).fillCircle(P.largeur / 2 - 10, -P.hauteur / 2 + 8, 11)
      .lineStyle(3, 0xffffff).strokeCircle(P.largeur / 2 - 10, -P.hauteur / 2 + 8, 11);
    this.pastilles.album.conteneur.add(this.pointRouge);

    // La fenêtre (album ou défis), à la façon de la boutique : un voile, une planche, un titre, « Fermer ».
    const F = R.fenetre;
    const cx = L / 2;
    const voile = scene.add.rectangle(cx, H / 2, L, H, couleur(apparence.fond), 0.55).setInteractive();
    const planche = scene.add.graphics();
    dessinerPlanche(planche, cx - F.largeur / 2, F.haut, F.largeur, F.hauteur, 24);
    this.titre = texteBois(scene, cx, F.titreY, "", apparence.tailles.titre, B.or).setOrigin(0.5);
    this.contenu = scene.add.container(0, 0);
    const forme = scene.make.graphics({}, false).fillStyle(0xffffff).fillRect(cx - F.largeur / 2, F.vueHaut, F.largeur, F.vueBas - F.vueHaut);
    this.masque = forme.createGeometryMask();
    const fermer = creerPlanche(scene, { x: cx, y: F.fermerY, largeur: 240, hauteur: 64, texte: ctx.textes.t("boutons.fermer"), teinte: C.rouge, rappel: () => this.fermer() });
    // Une flèche qui bat en bas de l'album : il reste des couches plus bas, on peut faire défiler.
    this.fleche = texteBois(scene, cx + F.largeur / 2 - 44, F.vueBas - 22, "▼", apparence.tailles.titre, B.or).setOrigin(0.5);
    scene.tweens.add({ targets: this.fleche, y: F.vueBas - 10, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.panneau = scene.add.container(0, 0, [voile, planche, this.titre, this.contenu, this.fleche, fermer.conteneur]).setScrollFactor(0).setDepth(F.profondeur).setVisible(false);
    this.preparerDefilement();

    // La ligne de record, dans le monde.
    const D = R.record;
    this.ligne = scene.add.graphics().setDepth(D.profondeur).setAlpha(D.opacite);
    this.texteRecord = scene.add.text(marge(eq) + 8, 0, "", styleTexte(D.taille, D.couleur)).setStroke(apparence.contour, 4)
      .setOrigin(0, 1).setDepth(D.profondeur).setAlpha(D.opacite);
    this.recordLigne = liens.partie().record;
    this.badge = scene.add.text(PLACE_VENDRE.x + R.badgeVente.dx, PLACE_VENDRE.y + R.badgeVente.dy, "× 2", styleTexte(R.badgeVente.taille, B.or, "800"))
      .setStroke(apparence.contour, 6).setOrigin(0.5).setScrollFactor(0).setDepth(12).setVisible(false);
  }

  ouverte(): boolean {
    return this.ouverte_ !== undefined;
  }

  // Le joystick ne s'ouvre pas sur une pastille.
  surUnBouton(x: number, y: number): boolean {
    return Object.values(this.pastilles).some(({ conteneur: c }) =>
      c.visible && Math.abs(x - c.x) <= c.displayWidth / 2 && Math.abs(y - c.y) <= c.displayHeight / 2);
  }

  // ---- À chaque image ----

  actualiser(temps: number, haut: number): void {
    const p = this.l.partie();
    const cartes = albumDe(p, this.eq);
    const trouvees = cartes.filter((c) => c.decouvert).length;
    const defis = defisDuJour(p, this.eq, aujourdhui());
    const faits = defis.filter((d) => d.fait).length;
    const coffre = etatCoffreDore(p, this.eq, aujourdhui());
    const aReclamer = defis.some((d) => d.fait && !d.paye) || (coffre.pret && !coffre.paye);
    this.suivreDefis(faits);

    const { t } = this.ctx.textes;
    const album = this.pastilles.album;
    const montrerAlbum = trouvees > 0;
    if (montrerAlbum && !album.conteneur.visible) this.l.tutoriel.uneFois(BULLE_ALBUM);
    album.conteneur.setVisible(montrerAlbum);
    this.ecrire(album, `${t("album.bouton")} ${trouvees}/${cartes.length}`);
    this.pointRouge.setVisible(this.vus(cartes) > Number(this.ctx.portail.lire(CLE_ALBUM_VU) ?? 0));
    const defi = this.pastilles.defis;
    const montrerDefis = trouvees >= R.pastilles.defisApres && defis.length > 0;
    if (montrerDefis && !defi.conteneur.visible) this.l.tutoriel.uneFois(BULLE_DEFIS);
    defi.conteneur.setVisible(montrerDefis).setScale(aReclamer ? 1 + R.pastilles.pulse * Math.sin(temps / R.pastilles.pulseMs) : 1);
    this.ecrire(defi, `${t("defis.bouton")} ${faits}/${defis.length}`);

    this.badge.setVisible(p.venteDouble && p.lieu === "surface");
    if (p.lieu !== "fond") {
      this.recordLigne = p.record;
      this.recordDit = false;
    }
    this.dessinerLigne(p);
    if (temps >= this.prochainScintillement) {
      this.prochainScintillement = temps + R.coffres.scintillementMs;
      this.scintillerCoffres(p, haut);
    }
  }

  private ecrire(b: Bouton, texte: string): void {
    if (b.etiquette.text !== texte) b.etiquette.setText(texte);
  }

  // Ce qui compte pour le point rouge : chaque minerai trouvé et chaque étoile.
  private vus(cartes: CarteAlbum[]): number {
    return cartes.reduce((n, c) => n + (c.decouvert ? 1 : 0) + c.etoiles, 0);
  }

  // Un défi rempli sans événement (par une vente) se fête aussi ; un nouveau jour repart à zéro.
  private suivreDefis(faits: number): void {
    const jour = aujourdhui();
    if (jour !== this.jour) {
      this.jour = jour;
      this.faits = faits;
      return;
    }
    if (faits > this.faits) this.banniere(this.ctx.textes.t("defis.fait"), B.vert);
    this.faits = faits;
  }

  // La ligne pointillée à la rangée record, cachée quand Tatou la dépasse.
  private dessinerLigne(p: Partie): void {
    const rangee = this.recordLigne;
    const visible = rangee >= R.record.rangeeMin && p.y <= rangee;
    this.ligne.setVisible(visible);
    this.texteRecord.setVisible(visible);
    if (!visible || rangee === this.ligneDessinee) return;
    this.ligneDessinee = rangee;
    const D = R.record;
    const y = centreY(rangee) + T / 2;
    const fin = marge(this.eq) + this.eq.creusage.largeurPuits * T;
    this.ligne.clear().lineStyle(D.epaisseur, couleur(D.couleur));
    for (let x = marge(this.eq); x < fin; x += D.tiret + D.vide) this.ligne.lineBetween(x, y, Math.min(fin, x + D.tiret), y);
    this.texteRecord.setText(this.ctx.textes.t("record.ligne", { m: rangee + 1 })).setY(y - 4);
  }

  // Un éclat doré sur chaque case visible qui cache un coffre.
  private scintillerCoffres(p: Partie, haut: number): void {
    const zoom = this.scene.cameras.main.zoom;
    const premiere = Math.max(0, Math.floor(haut / T) - 1);
    const derniere = Math.floor((haut + H / zoom) / T) + 1;
    const S = R.coffres;
    for (let y = premiere; y <= derniere; y++) {
      for (let x = 0; x < this.eq.creusage.largeurPuits; x++) {
        if (!etatCase(p, this.eq, x, y).coffre) continue;
        for (let i = 0; i < S.eclats; i++) {
          this.l.fx.jet(true, {
            x: centreX(this.eq, x) + (Math.random() - 0.5) * T * 0.6, y: centreY(y) + (Math.random() - 0.5) * T * 0.6, texture: "fx-etoile",
            teinte: couleur(B.or), duree: S.eclatMs, echelle: S.eclatTaille[0], echelleFin: S.eclatTaille[1], vr: 180, fondu: "carre", profondeur: 6,
          });
        }
      }
    }
  }

  // ---- Les moments : lus dans le résultat d'un coup (x, y : la case du coup) ----

  moments(ev: Evenements, x: number, y: number): void {
    const { t } = this.ctx.textes;
    const depart = this.l.ecranDe(centreX(this.eq, x), centreY(y));
    if (ev.coffre) this.coffreEnterre(ev.coffre, depart);
    if (ev.decouverte) this.carteNouvelle(ev.decouverte);
    if (ev.etoile) this.etoile(ev.etoile.ressource, ev.etoile.etoiles, depart);
    if (ev.coucheComplete) {
      const c = ev.coucheComplete;
      const nom = t(`couches.${this.eq.creusage.couches[c.couche]?.zone ?? ""}`);
      this.banniere(t("album.coucheComplete", { nom, n: c.pieces }), B.or, c.pieces);
    }
    if (ev.defiFait) {
      this.faits += 1;
      this.banniere(t("defis.fait"), B.vert);
    }
    if (ev.nouveauRecord && !this.recordDit) {
      this.recordDit = true;
      this.banniere(t("record.nouveau"), B.or);
      this.l.son("record");
    }
    if (ev.palierRecord) this.banniere(t("record.palier", { m: ev.palierRecord.metres, n: ev.palierRecord.pieces }), B.or, ev.palierRecord.pieces);
  }

  // La file des fêtes : une seule à la fois (bannières et cartes). Le tutoriel se tait tant qu'il y en a une.
  private enfiler(duree: number, jouer: () => void): void {
    const maintenant = this.scene.time.now;
    const debut = Math.max(maintenant, this.prochaineBanniere);
    this.prochaineBanniere = debut + duree;
    this.enFile++;
    this.l.tutoriel.enFete(true);
    this.scene.time.delayedCall(debut - maintenant, jouer);
    this.scene.time.delayedCall(debut + duree - maintenant, () => {
      this.enFile--;
      this.l.tutoriel.enFete(this.enFile > 0);
    });
  }

  // Une bannière au milieu de l'écran ; plusieurs dans le même coup passent l'une après l'autre.
  // gain : des pièces déjà versées par le cœur, qui pleuvent de la bannière vers le compteur.
  private banniere(texte: string, teinte: string, gain = 0): void {
    const M = R.moments;
    const avant = pieces(this.l.partie(), this.eq) - gain;
    this.enfiler(M.ecartMs, () => {
      const objet = this.scene.add.text(L / 2, M.banniereY, texte, { ...styleTexte(M.banniereTaille, teinte, "800"), align: "center", wordWrap: { width: L - 200 } })
        .setStroke(apparence.contour, 8).setOrigin(0.5).setScrollFactor(0).setDepth(M.profondeur).setScale(0.4);
      this.scene.tweens.add({ targets: objet, scale: 1, duration: 280, ease: "Back.Out" });
      this.scene.tweens.add({ targets: objet, alpha: 0, y: M.banniereY - 40, delay: M.banniereMs, duration: 350, onComplete: () => objet.destroy() });
      if (gain > 0) pluieDePieces(this.l.fx, { x: L / 2, y: M.banniereY }, avant, avant + gain);
    });
  }

  // « Nouveau minerai ! » : une carte glisse en haut de l'écran, puis repart (dans la même file que les bannières).
  private carteNouvelle(id: string): void {
    this.enfiler(R.moments.carteMs, () => this.montrerCarte(id));
  }

  private montrerCarte(id: string): void {
    const M = R.moments;
    const { t } = this.ctx.textes;
    const fond = this.scene.add.graphics();
    dessinerPastille(fond, -M.carteL / 2, -M.carteH / 2, M.carteL, M.carteH);
    const image = this.scene.add.image(-M.carteL / 2 + 46, 0, `minerai-${id}`);
    const titre = texteBois(this.scene, -M.carteL / 2 + 90, -16, t("album.nouveau"), 24, B.or).setOrigin(0, 0.5);
    const nom = texteBois(this.scene, -M.carteL / 2 + 90, 16, t(`ressources.${id}`), 22).setOrigin(0, 0.5);
    const carte = this.scene.add.container(L / 2, -M.carteH, [fond, image, titre, nom]).setScrollFactor(0).setDepth(M.profondeur);
    fixer(carte);
    this.scene.tweens.add({ targets: carte, y: M.carteY, duration: 250, ease: "Back.Out" });
    this.scene.tweens.add({ targets: carte, y: -M.carteH, delay: M.carteMs - 250, duration: 250, ease: "Quad.In", onComplete: () => carte.destroy() });
    this.l.son("minerai");
  }

  // Une étoile gagnée : elle vole vers la pastille Album, qui gonfle.
  private etoile(id: string, n: number, depart: Point): void {
    const { t } = this.ctx.textes;
    const cible = this.pastilles.album.conteneur;
    this.l.fx.vol({
      texture: "fx-etoile", depart, cible: { x: cible.x, y: cible.y }, attente: 0, taille: R.moments.etoileTaille, vx: 0, vy: -500, rebonds: 0,
      trainee: couleur(B.or), etoile: true,
      arrive: () => {
        this.scene.tweens.add({ targets: cible, scale: 1.25, duration: 110, yoyo: true });
        this.l.fx.scintiller(cible.x, cible.y, couleur(B.or));
      },
    });
    this.banniere(t("album.etoile", { nom: t(`ressources.${id}`), n }), B.or);
  }

  // Le coffre enterré saute hors de sa case, s'ouvre, et sa récompense jaillit.
  private coffreEnterre(r: RecompenseCoffre, depart: Point): void {
    const S = R.coffres;
    const { t } = this.ctx.textes;
    const fx = this.l.fx;
    const avant = pieces(this.l.partie(), this.eq) - r.pieces;
    const coffre = this.scene.add.image(depart.x, depart.y, "revenir-coffre").setScrollFactor(0).setDepth(R.moments.profondeur).setScale(0.5);
    this.banniere(t("coffre.trouve"), B.or);
    this.scene.tweens.add({
      targets: coffre, y: depart.y - S.sautPx, scale: S.echelle, duration: S.sautMs, ease: "Back.Out",
      onComplete: () => {
        coffre.setTexture("revenir-coffre-ouvert");
        fx.jet(false, { x: coffre.x, y: coffre.y, texture: "fx-rayons", teinte: couleur(B.or), duree: S.ouvertMs, echelle: 0.2, echelleFin: 0.8, vr: 90, alpha: 0.7, fondu: "lineaire" });
        for (let i = 0; i < 3; i++) fx.scintiller(coffre.x + (Math.random() - 0.5) * 60, coffre.y + (Math.random() - 0.5) * 40, couleur(B.or));
        this.recompense(r, { x: coffre.x, y: coffre.y }, avant);
        this.scene.tweens.add({ targets: coffre, alpha: 0, delay: S.ouvertMs, duration: 300, onComplete: () => coffre.destroy() });
      },
    });
  }

  private recompense(r: RecompenseCoffre, ou: Point, avant: number): void {
    const { t } = this.ctx.textes;
    const fx = this.l.fx;
    if (r.genre === "pieces") {
      pluieDePieces(fx, ou, avant, avant + r.pieces);
      fx.texte(ou.x, ou.y - 50, t("coffre.pieces", { n: r.pieces }), B.or, 30);
    } else if (r.genre === "dynamite") {
      fx.vol({
        texture: "revenir-dynamite", depart: ou, cible: PLACE_DYNAMITE, attente: 0, taille: 44, vx: 60, vy: -420, rebonds: 0,
        arrive: () => fx.texte(PLACE_DYNAMITE.x - 60, PLACE_DYNAMITE.y - 70, t("coffre.dynamite"), B.or, 26),
      });
    } else {
      const deux = this.scene.add.text(ou.x, ou.y, "× 2", styleTexte(R.badgeVente.taille * 1.6, B.or, "800")).setStroke(apparence.contour, 6)
        .setOrigin(0.5).setScrollFactor(0).setDepth(R.moments.profondeur);
      this.scene.tweens.add({
        targets: deux, x: this.badge.x, y: this.badge.y, scale: 0.6, duration: R.badgeVente.volMs, ease: "Quad.InOut", onComplete: () => deux.destroy(),
      });
      fx.texte(ou.x, ou.y - 50, t("coffre.venteDouble"), B.or, 26);
    }
    this.l.son("coffre");
  }

  // ---- Les fenêtres ----

  private toucherPastille(nom: Fenetre): void {
    if (this.l.partie().lieu !== "surface" || this.ouverte()) return; // au fond, on ne coupe pas le joueur
    this.l.son("clic");
    this.ouvrir(nom);
  }

  ouvrir(nom: Fenetre): void {
    this.ouverte_ = nom;
    if (nom === "album") this.ctx.portail.ecrire(CLE_ALBUM_VU, String(this.vus(albumDe(this.l.partie(), this.eq))));
    this.remplir();
    this.panneau.setVisible(true);
    this.l.quandChange(true);
  }

  fermer(): void {
    if (!this.ouverte()) return;
    this.ouverte_ = undefined;
    this.panneau.setVisible(false);
    this.l.quandChange(false);
  }

  private remplir(): void {
    const { t } = this.ctx.textes;
    this.contenu.removeAll(true);
    this.defilement.decalage = 0;
    if (this.ouverte_ === "album") {
      this.titre.setText(t("album.titre"));
      this.remplirAlbum();
      this.contenu.setMask(this.masque);
    } else {
      this.titre.setText(t("defis.titre"));
      this.remplirDefis();
      this.contenu.clearMask();
    }
    this.placerContenu();
    fixer(this.panneau);
  }

  // Une rangée par couche (la pépite en dernier), une carte par minerai.
  private remplirAlbum(): void {
    const A = R.album;
    const { t } = this.ctx.textes;
    const p = this.l.partie();
    const cartes = albumDe(p, this.eq);
    const couches = this.eq.creusage.couches;
    const rangees: CarteAlbum[][] = [];
    for (const c of cartes) {
      const r = c.couche < 0 ? couches.length : c.couche;
      (rangees[r] ??= []).push(c);
    }
    const gauche = L / 2 - R.fenetre.largeur / 2 + 20;
    let y = A.rangee / 2;
    rangees.forEach((liste, r) => {
      const zone = couches[r]?.zone;
      const complete = zone !== undefined && p.couchesCompletes.includes(zone);
      const nom = zone !== undefined ? t(`couches.${zone}`) : t(`ressources.${this.eq.creusage.pepite.ressource}`);
      if (complete) {
        const ruban = this.scene.add.graphics().fillStyle(couleur(A.ruban)).fillRoundedRect(gauche, y - 22, A.etiquette - 14, 44, 10)
          .fillTriangle(gauche, y + 18, gauche + 22, y + 18, gauche + 11, y + 34);
        this.contenu.add(ruban);
      }
      this.contenu.add(texteBois(this.scene, gauche + (A.etiquette - 14) / 2, y, complete ? `${nom} ✓` : nom, 24, complete ? B.encre : B.texte).setOrigin(0.5));
      liste.forEach((c, i) => this.contenu.add(this.carte(c, gauche + A.etiquette + i * (A.carteL + A.ecart) + A.carteL / 2, y)));
      if (zone === undefined && liste[0]?.decouvert) {
        const x = gauche + A.etiquette + A.carteL + A.ecart;
        this.contenu.add(texteBois(this.scene, x, y, t("album.pepite"), A.taille + 2, B.texteDoux).setOrigin(0, 0.5).setWordWrapWidth(380));
      }
      y += A.rangee;
    });
    this.defilement.max = Math.max(0, y - A.rangee / 2 - (R.fenetre.vueBas - R.fenetre.vueHaut));
  }

  private carte(c: CarteAlbum, x: number, y: number): Phaser.GameObjects.Container {
    const A = R.album;
    const { t } = this.ctx.textes;
    const l = A.carteL;
    const h = A.carteH;
    // Une case creusée dans le bois, comme les lignes de la boutique ; dorée quand le minerai est complet.
    const fond = this.scene.add.graphics();
    if (c.doree && c.decouvert) {
      fond.fillStyle(couleur(A.doree)).fillRoundedRect(-l / 2, -h / 2, l, h, 14).fillStyle(0xffffff, 0.2).fillRoundedRect(-l / 2 + 6, -h / 2 + 5, l - 12, 16, 8)
        .lineStyle(3, couleur(apparence.contour)).strokeRoundedRect(-l / 2, -h / 2, l, h, 14);
    } else dessinerCase(fond, -l / 2, -h / 2, l, h);
    const image = this.scene.add.image(-l / 2 + 38, 0, `minerai-${c.ressource}`).setScale(A.image);
    if (!c.decouvert) image.setTintFill(couleur(A.silhouette));
    const x0 = -l / 2 + 76;
    const objets: Phaser.GameObjects.GameObject[] = [fond, image];
    objets.push(texteBois(this.scene, x0, -h / 2 + 18, c.decouvert ? t(`ressources.${c.ressource}`) : t("album.inconnu"), A.taille + 3).setOrigin(0, 0.5));
    if (c.decouvert) {
      const bonus = Math.round(this.eq.creusage.revenir.album.bonusParEtoile * 100 * c.etoiles);
      const max = this.eq.creusage.revenir.album.etoiles.length;
      objets.push(texteBois(this.scene, x0, -8, t("album.trouves", { n: c.trouves }), A.taille, B.texteDoux).setOrigin(0, 0.5));
      objets.push(texteBois(this.scene, x0, 16, "★".repeat(c.etoiles) + "☆".repeat(Math.max(0, max - c.etoiles)), A.taille + 4, B.or).setOrigin(0, 0.5));
      if (c.etoiles > 0) objets.push(texteBois(this.scene, x0, 40, t("album.bonus", { n: bonus }), A.taille - 1, B.vert).setOrigin(0, 0.5));
    }
    return this.scene.add.container(x, y, objets);
  }

  // Les trois défis (barre, récompense, « Récupérer »), puis le coffre doré.
  private remplirDefis(): void {
    const D = R.defis;
    const { t } = this.ctx.textes;
    const p = this.l.partie();
    const jour = aujourdhui();
    const gauche = L / 2 - R.fenetre.largeur / 2 + 40;
    defisDuJour(p, this.eq, jour).forEach((d, i) => {
      const y = D.premiereY + i * D.rangee - R.fenetre.vueHaut;
      const valeurs = { n: d.cible, m: p.defis.recordDebut + 1 + d.cible, nom: t(`ressources.${d.ressource ?? ""}`) };
      const casier = this.scene.add.graphics(); // chaque défi dans sa case creusée, comme la boutique
      dessinerCase(casier, L / 2 - R.fenetre.largeur / 2 + 24, y - 50, R.fenetre.largeur - 48, 100);
      this.contenu.add(casier);
      this.contenu.add(texteBois(this.scene, gauche, y - 20, t(`defis.${d.modele}`, valeurs), D.taille).setOrigin(0, 0.5));
      const part = d.cible > 0 ? Math.min(1, d.avance / d.cible) : 1;
      const barre = this.scene.add.graphics().fillStyle(0x000000, 0.5).fillRoundedRect(gauche, y + 12, D.barreL, D.barreH, D.barreH / 2);
      if (part > 0) barre.fillStyle(couleur(d.fait ? B.vert : B.or)).fillRoundedRect(gauche, y + 12, Math.max(D.barreH, D.barreL * part), D.barreH, D.barreH / 2);
      barre.lineStyle(3, couleur(apparence.contour)).strokeRoundedRect(gauche, y + 12, D.barreL, D.barreH, D.barreH / 2);
      this.contenu.add(barre);
      const compte = `${Math.min(d.avance, d.cible)}/${d.cible}   ${t("coffre.pieces", { n: d.recompense })}`;
      this.contenu.add(texteBois(this.scene, gauche + D.barreL + 16, y + 12 + D.barreH / 2, compte, D.taille - 4, B.texteDoux).setOrigin(0, 0.5));
      if (d.paye) this.contenu.add(texteBois(this.scene, L / 2 + 300, y, "✓", 44, B.vert).setOrigin(0.5));
      else if (d.fait) {
        const b = creerPlanche(this.scene, { x: L / 2 + 300, y, largeur: 190, hauteur: 70, texte: t("defis.reclamer"), teinte: C.vert, taille: 24, rappel: () => this.reclamer(d.id, { x: L / 2 + 300, y: y + R.fenetre.vueHaut }) });
        this.contenu.add(b.conteneur);
      }
    });
    const coffre = etatCoffreDore(p, this.eq, jour);
    const y = D.coffreY - R.fenetre.vueHaut;
    if (coffre.pret && !coffre.paye) {
      const b = creerPlanche(this.scene, { x: L / 2, y, largeur: 460, hauteur: 80, texte: t("defis.coffreDore"), teinte: C.or, taille: 26, rappel: () => this.coffreDore() });
      b.conteneur.add(this.scene.add.image(-200, -4, "revenir-coffre").setScale(0.85));
      this.contenu.add(b.conteneur);
    } else {
      const texte = coffre.paye ? t("defis.demain") : t("defis.coffreDore");
      this.contenu.add(this.scene.add.image(L / 2 - 250, y, "revenir-coffre").setAlpha(coffre.paye ? 1 : 0.5));
      this.contenu.add(texteBois(this.scene, L / 2 - 200, y, texte, D.taille, B.texteDoux).setOrigin(0, 0.5).setAlpha(coffre.paye ? 1 : 0.6));
    }
  }

  private reclamer(id: string, ou: Point): void {
    const avant = pieces(this.l.partie(), this.eq);
    const gain = reclamerDefi(this.l.partie(), this.eq, aujourdhui(), id);
    if (gain <= 0) return;
    pluieDePieces(this.l.fx, ou, avant, avant + gain);
    this.l.son("defi");
    this.l.enregistrer();
    this.remplir();
  }

  // Le coffre doré s'ouvre en gros au milieu : rayons, étincelles, pluie de pièces.
  private coffreDore(): void {
    const avant = pieces(this.l.partie(), this.eq);
    const gain = reclamerCoffreDore(this.l.partie(), this.eq, aujourdhui());
    if (gain <= 0) return;
    const K = R.coffreDore;
    const fx = this.l.fx;
    const centre = { x: L / 2, y: H / 2 };
    const coffre = this.scene.add.image(centre.x, centre.y, "revenir-coffre").setScrollFactor(0).setDepth(R.fenetre.profondeur + 1).setScale(0.5);
    this.scene.tweens.add({
      targets: coffre, scale: K.echelle, duration: 350, ease: "Back.Out",
      onComplete: () => {
        coffre.setTexture("revenir-coffre-ouvert");
        fx.jet(false, { x: centre.x, y: centre.y, texture: "fx-rayons", teinte: couleur(B.or), duree: K.ms, echelle: K.rayonsTaille[0], echelleFin: K.rayonsTaille[1], vr: 60, alpha: 0.8, fondu: "lineaire" });
        for (let i = 0; i < 6; i++) fx.scintiller(centre.x + (Math.random() - 0.5) * 220, centre.y + (Math.random() - 0.5) * 140, couleur(B.or));
        fx.texte(centre.x, centre.y - 110, this.ctx.textes.t("coffre.pieces", { n: gain }), B.or, 40);
        pluieDePieces(fx, centre, avant, avant + gain);
        this.scene.tweens.add({ targets: coffre, alpha: 0, delay: K.ms, duration: 300, onComplete: () => coffre.destroy() });
      },
    });
    this.l.son("coffre");
    this.l.enregistrer();
    this.remplir();
  }

  // ---- Le défilement de l'album, au doigt (ou à la molette) ----

  private preparerDefilement(): void {
    const F = R.fenetre;
    const dedans = (y: number): boolean => y >= F.vueHaut && y <= F.vueBas;
    const input = this.scene.input;
    input.on("pointerdown", (pointeur: Phaser.Input.Pointer) => {
      if (this.ouverte_ !== "album" || !dedans(pointeur.y)) return;
      this.defilement.doigt = pointeur.id;
      this.defilement.depart = pointeur.y + this.defilement.decalage;
    });
    input.on("pointermove", (pointeur: Phaser.Input.Pointer) => {
      if (this.defilement.doigt !== pointeur.id || !pointeur.isDown) return;
      this.defiler(this.defilement.depart - pointeur.y);
    });
    const lacher = (pointeur: Phaser.Input.Pointer): void => {
      if (this.defilement.doigt === pointeur.id) this.defilement.doigt = undefined;
    };
    input.on("pointerup", lacher);
    input.on("pointerupoutside", lacher);
    input.on("wheel", (_p: Phaser.Input.Pointer, _o: unknown, _dx: number, dy: number) => {
      if (this.ouverte_ === "album") this.defiler(this.defilement.decalage + dy);
    });
  }

  private defiler(decalage: number): void {
    this.defilement.decalage = Math.max(0, Math.min(this.defilement.max, decalage));
    this.placerContenu();
  }

  private placerContenu(): void {
    this.contenu.setY(R.fenetre.vueHaut - this.defilement.decalage);
    this.fleche.setVisible(this.ouverte_ === "album" && this.defilement.decalage < this.defilement.max - 4);
  }

  // Les essais du panneau Test (?debug=1) : les moments, sans rien changer à la partie.
  essais(): Record<string, () => void> {
    const ici = (): Point => ({ x: this.l.partie().x, y: this.l.partie().y + 1 });
    const album = albumDe(this.l.partie(), this.eq);
    const id = album[1]?.ressource ?? "cuivre";
    return {
      coffre: () => this.moments({ coffre: { genre: "pieces", pieces: 0 } }, ici().x, ici().y),
      coffreDynamite: () => this.moments({ coffre: { genre: "dynamite", pieces: 0 } }, ici().x, ici().y),
      defi: () => this.moments({ defiFait: "casser" }, ici().x, ici().y),
      etoile: () => this.moments({ decouverte: id, etoile: { ressource: id, etoiles: 1 } }, ici().x, ici().y),
      record: () => this.moments({ nouveauRecord: true, palierRecord: { metres: 125, pieces: 0 } }, ici().x, ici().y),
    };
  }
}
