// La scène de Brosso : la ferme vue de côté, le grenier et l'étal à gauche, les plants au milieu, la forêt à droite.
// Le jour on cueille (toucher ou glisser), on vend, on achète ; les champs se suivent (glisser ou flèches). Le soir,
// le ciel rougit puis bleuit, le chemin et ses emplacements de lanterne apparaissent ; la nuit, les Grignotes sortent
// de la forêt et marchent vers le grenier : on les touche pour les éclairer. Le web ne décide de rien : il passe les
// touchers au cœur et dessine ce que le cœur dit (position des Grignotes lue à chaque image).
import Phaser from "phaser";
import { avancer } from "../../../commun/coeur/index.ts";
import { creerBouton } from "../../../commun/web/bouton.ts";
import type { Bouton } from "../../../commun/web/bouton.ts";
import { creerBulles } from "../../../commun/web/bulles.ts";
import type { Bulles } from "../../../commun/web/bulles.ts";
import { creerBarreCompteurs } from "../../../commun/web/compteurs.ts";
import type { BarreCompteurs } from "../../../commun/web/compteurs.ts";
import { contexte } from "../../../commun/web/lancer.ts";
import type { Contexte } from "../../../commun/web/lancer.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import { reveillerAuToucher } from "../../../commun/web/son.ts";
import { creerSauvegarde } from "../../../commun/web/sauvegarde.ts";
import type { Sauvegarde } from "../../../commun/web/sauvegarde.ts";
import {
  VERSION_BROSSO, creerPartie, avancerTemps, sauvegarderPartie, chargerPartie, cueillir, vendrePanier, capacitePanier,
  remplissagePanier, changerChamp, momentDuCycle, appelerNuit, toucherNuit, grignotesVisibles, lumieresVisibles, emplacements,
  deplacerLanterne, coffreDisponible, champDe, lireEvenements, fruitDuJour, prochainChamp, prixChamp,
} from "../coeur/index.ts";
import type { EquilibrageBrosso, Partie, Resultat, SauvegardeBrosso, SauvegardeBrossoBrute, Evenement } from "../coeur/index.ts";
import donnees from "../equilibrage.json" with { type: "json" };
import apparence from "./apparence.json" with { type: "json" };
import {
  CONTOUR, hex, dessinerBrosso, dessinerChemin, dessinerDecor, dessinerGrignote, dessinerLanterne, dessinerPlaceVide, dessinerPlant, flottant, voler,
} from "./dessin.ts";
import { Fenetres } from "./fenetres.ts";
import { court } from "./format.ts";

const eq = donnees as unknown as EquilibrageBrosso;
const L = reglages.largeur;
const H = reglages.hauteur;
const T = apparence.terrain;
const I = apparence.interface;
const C = apparence.couleurs;
const X0 = T.grenierX;
const X1 = L - T.foretMarge;
const px = (x: number): number => X0 + x * (X1 - X0);
const py = (y: number): number => T.sol - y * T.ciel;
let decalageHeure = 0; // secondes ajoutées à l'heure réelle (essais de test seulement)
const maintenant = (): number => Date.now() / 1000 + decalageHeure;
const CLE = "usine.brosso";
const CLE_MUSIQUE = "usine.brosso.musique";

type NomAction = "boutique" | "lanternes" | "coffre";

interface VuePlant {
  g: Phaser.GameObjects.Graphics;
  x: number;
  y: number;
  cle: string;
}

// Le mélange de deux couleurs (part de 0 à 1).
function melange(a: number, b: number, part: number): number {
  const k = Math.max(0, Math.min(1, part));
  const canal = (d: number): number => Math.round(((a >> d) & 255) * (1 - k) + ((b >> d) & 255) * k);
  return (canal(16) << 16) | (canal(8) << 8) | canal(0);
}

export class SceneBrosso extends Phaser.Scene {
  private ctx!: Contexte;
  private p!: Partie;
  private sauvegarde!: Sauvegarde<SauvegardeBrosso>;
  private fenetres!: Fenetres;
  private compteurs!: BarreCompteurs;
  private bulles!: Bulles;
  private ciel!: Phaser.GameObjects.Rectangle;
  private voile!: Phaser.GameObjects.Rectangle;
  private chemin!: Phaser.GameObjects.Graphics;
  private lumieres!: Phaser.GameObjects.Graphics;
  private plants: VuePlant[] = [];
  private lanternes: Record<number, { g: Phaser.GameObjects.Graphics; cle: string }> = {};
  private places: Phaser.GameObjects.Arc[] = [];
  private grignotes = new Map<number, Phaser.GameObjects.Container>();
  private actions!: Record<NomAction, Bouton>;
  private boutonVendre!: Bouton;
  private boutonAppeler!: Bouton;
  private boutonReglages!: Bouton;
  private nav!: { gauche: Bouton; droite: Bouton; nom: Phaser.GameObjects.Text };
  private cycle!: Phaser.GameObjects.Text;
  private message!: Phaser.GameObjects.Text;
  private banniere!: Phaser.GameObjects.Text;
  private brosso!: Phaser.GameObjects.Container;
  private glisse = { x: 0, y: 0, actif: false, cueilli: false, vus: new Set<number>() };
  private deplacement: number | undefined; // la place de la lanterne à déplacer
  private figee = false;
  private cleChemin = -1;
  private bullesMasquees = false;
  private dernierRafraichi = 0;
  private musiqueCoupee = false;
  essaisVus: string[] = []; // les événements lus (pour les tests)

  constructor() {
    super("brosso");
  }

  create(): void {
    this.ctx = contexte(this);
    const { t } = this.ctx.textes;
    const tourner = document.getElementById("tourner");
    if (tourner) tourner.textContent = t("messages.tourner");
    this.sauvegarde = creerSauvegarde<SauvegardeBrosso>(this.ctx.portail, { cle: CLE, version: VERSION_BROSSO, migrer: (a) => a as SauvegardeBrosso });
    const charge = chargerPartie(eq, this.sauvegarde.charger() as SauvegardeBrossoBrute | undefined, maintenant())
      ?? { partie: creerPartie(eq, Math.floor(Math.random() * 1e9), maintenant()), gainHorsLigne: 0, absence: 0 };
    this.p = charge.partie;
    this.musiqueCoupee = this.ctx.portail.lire(CLE_MUSIQUE) === "coupee";
    reveillerAuToucher(this.game);

    this.ciel = this.add.rectangle(0, 0, L, H, hex(C.cielJour)).setOrigin(0, 0).setDepth(0);
    dessinerDecor(this.add.graphics().setDepth(1), L, H);
    this.chemin = this.add.graphics().setDepth(2).setAlpha(0);
    this.creerPlants();
    const b = this.add.graphics();
    dessinerBrosso(b);
    this.brosso = this.add.container(T.brosso.x, T.brosso.y, [b]).setDepth(4);
    this.tweens.add({ targets: this.brosso, y: T.brosso.y - 6, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.voile = this.add.rectangle(0, 0, L, H, 0x0b0a2a, 1).setOrigin(0, 0).setDepth(5).setAlpha(0);
    this.lumieres = this.add.graphics().setDepth(6).setBlendMode(Phaser.BlendModes.ADD);
    this.creerPlaces();
    this.creerInterface();
    this.fenetres = new Fenetres(this, this.ctx, eq, {
      partie: () => this.p,
      resultat: (r, reussite) => this.resultat(r, reussite),
      enregistrer: () => this.enregistrer(),
      effacer: () => this.effacer(),
      deplacer: (place) => { this.deplacement = place; this.dire(t("lanternes.ici")); },
      musique: () => ({ coupee: this.musiqueCoupee, basculer: () => this.basculerMusique() }),
      quandChange: () => { this.majPartie(); this.rafraichir(); },
    });
    this.bulles = creerBulles(this, this.ctx.portail, {
      cle: `${CLE}.tutoriel`, phrases: [0, 1, 2, 3, 4, 5].map((i) => t(`tutoriel.${i}`)), y: I.bulles,
    });
    this.brancherToucher();
    this.brancherDebug();
    this.game.events.on(Phaser.Core.Events.HIDDEN, () => { this.enregistrer(); this.majPartie(); });
    this.game.events.on(Phaser.Core.Events.VISIBLE, () => this.majPartie());
    window.addEventListener("pagehide", () => this.enregistrer());
    const sauver = window.setInterval(() => this.enregistrer(), reglages.intervalleSauvegarde * 1000);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => window.clearInterval(sauver));
    this.ctx.portail.chargementFin();
    this.rafraichir();
    if (charge.gainHorsLigne >= 1) {
      this.fenetres.retour = charge.gainHorsLigne;
      this.fenetres.ouvrir("retour");
    } else if (coffreDisponible(this.p) && this.p.tempsJeu > 0) this.fenetres.ouvrir("coffre");
    this.majPartie();
  }

  // gameplayStart et gameplayStop du portail : en partie seulement sans fenêtre ouverte et onglet visible.
  private majPartie(): void {
    if (this.fenetres.ouverte() === undefined && !document.hidden) this.ctx.portail.partieDebut();
    else this.ctx.portail.partieFin();
  }

  update(_temps: number, delta: number): void {
    // Le vrai temps écoulé (rawDelta), plafonné : un retour d'onglet ne fait pas sauter le temps.
    const pas = Math.min(this.game.loop.rawDelta, I.pasMaxMs) / 1000;
    const ecoule = avancer(this.ctx.horloge, pas);
    // Le temps du jeu s'arrête tant qu'une fenêtre est ouverte (poser une lanterne sans stress).
    if (this.fenetres.ouverte() === undefined && ecoule > 0) avancerTemps(this.p, eq, ecoule, maintenant());
    for (const e of lireEvenements(this.p)) this.lire(e);
    this.majCiel();
    this.majGrignotes();
    this.majLumieres();
    const masque = this.fenetres.ouverte() !== undefined;
    if (masque !== this.bullesMasquees) {
      this.bullesMasquees = masque;
      this.bulles.cacher(masque);
    }
    this.dernierRafraichi += delta;
    if (this.dernierRafraichi >= I.rafraichirMs) {
      this.dernierRafraichi = 0;
      this.rafraichir();
    }
  }

  // --- Le décor qui bouge : ciel, plants, lanternes, Grignotes ----------------------------------------------------

  private creerPlants(): void {
    const P = T.plants;
    const pas = (L - P.marge - P.gauche) / (P.parRang - 1);
    for (let i = 0; i < eq.ferme.placesParChamp; i++) {
      const x = P.gauche + (i % P.parRang) * pas;
      const y = P.rangs[Math.floor(i / P.parRang)] ?? 0;
      this.plants.push({ g: this.add.graphics().setPosition(x, y).setDepth(3), x, y, cle: "" });
    }
  }

  private majPlants(): void {
    const champ = this.p.champs.find((c) => c.id === this.p.champ);
    const c = champDe(eq, this.p.champ);
    if (!champ || !c) return;
    const couleur = hex((apparence.fruits as Record<string, string>)[c.fruit] ?? C.rouge);
    this.plants.forEach((v, i) => {
      const plant = champ.plants[i];
      const progres = plant ? Math.round((1 - plant.progres / Math.max(0.1, c.pousseSecondes)) * 4) / 4 : 0;
      const cle = plant ? `${champ.id}-${plant.murs}-${plant.ors}-${progres}` : "vide";
      if (cle === v.cle) return;
      v.cle = cle;
      if (plant) dessinerPlant(v.g, champ.id, couleur, plant.murs, plant.ors, progres);
      else dessinerPlaceVide(v.g);
    });
  }

  private creerPlaces(): void {
    const R = I.emplacement;
    for (let i = 0; i < eq.nuit.emplacementsMax; i++) {
      const rond = this.add.circle(0, R.y, R.rayon, 0xfff27a, 0.25).setStrokeStyle(4, 0xfff27a, 0.9).setDepth(8).setVisible(false);
      rond.setInteractive({ useHandCursor: true }).on("pointerup", () => this.toucherPlace(i));
      this.tweens.add({ targets: rond, scale: 1.12, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      this.places.push(rond);
    }
  }

  private toucherPlace(place: number): void {
    if (this.fenetres.ouverte() !== undefined) return;
    if (this.deplacement !== undefined) {
      const de = this.deplacement;
      this.deplacement = undefined;
      if (de !== place) this.resultat(deplacerLanterne(this.p, eq, de, place));
      this.enregistrer();
      return;
    }
    this.fenetres.ouvrirLanternes(place);
  }

  // Les emplacements et les lanternes posées (le Feu de camp magique au milieu du chemin, place -1).
  private majLanternes(): void {
    const xs = emplacements(this.p, eq);
    if (this.cleChemin !== xs.length) {
      this.cleChemin = xs.length;
      dessinerChemin(this.chemin, X0, X1, xs.map(px));
    }
    const phase = this.p.phase;
    const soir = phase === "crepuscule" || phase === "nuit";
    this.places.forEach((rond, i) => {
      const x = xs[i];
      const libre = !this.p.lanternes.some((l) => l.place === i);
      rond.setVisible(soir && x !== undefined && (libre || this.deplacement !== undefined || phase === "crepuscule"));
      if (x !== undefined) rond.setX(px(x));
      rond.setFillStyle(0xfff27a, libre ? 0.25 : 0.05);
    });
    const vues = new Set<number>();
    for (const l of lumieresVisibles(this.p, eq)) {
      vues.add(l.place);
      const cle = `${l.sorte}-${l.eteinte}`;
      let v = this.lanternes[l.place];
      if (!v) {
        v = { g: this.add.graphics().setDepth(7), cle: "" };
        this.lanternes[l.place] = v;
      }
      v.g.setPosition(px(l.x), T.sol + 10).setVisible(true);
      if (v.cle !== cle) {
        v.cle = cle;
        dessinerLanterne(v.g, l.sorte, l.eteinte);
      }
    }
    for (const [place, v] of Object.entries(this.lanternes)) if (!vues.has(Number(place))) v.g.setVisible(false);
  }

  // Le ciel : jour bleu, crépuscule qui rougit puis bleuit, nuit sombre, aube qui revient.
  private majCiel(): void {
    const m = momentDuCycle(this.p, eq);
    const jour = hex(C.cielJour);
    const soir = hex(C.cielSoir);
    const nuit = hex(C.cielNuit);
    let couleur = jour;
    let voile = 0;
    if (m.phase === "crepuscule") {
      const k = 1 - m.reste / eq.cycle.crepusculeSecondes;
      couleur = k < 0.5 ? melange(jour, soir, k * 2) : melange(soir, nuit, (k - 0.5) * 2);
      voile = 0.5 * k;
    } else if (m.phase === "nuit") {
      couleur = nuit;
      voile = 0.5;
    } else if (m.phase === "aube") {
      const k = m.reste / eq.cycle.aubeSecondes;
      couleur = melange(jour, soir, k);
      voile = 0.5 * k;
    }
    this.ciel.setFillStyle(couleur);
    this.voile.setAlpha(voile);
    this.chemin.setAlpha(m.phase === "jour" ? 0 : Math.min(1, voile * 2 + 0.3));
  }

  private majLumieres(): void {
    const g = this.lumieres.clear();
    const force = this.voile.alpha * 2;
    if (force <= 0) return;
    for (const l of lumieresVisibles(this.p, eq)) {
      if (l.eteinte) continue;
      const r = l.rayon * (X1 - X0);
      const couleur = hex((apparence.lanternes as Record<string, string>)[l.sorte] ?? C.or);
      g.fillStyle(couleur, 0.16 * force).fillCircle(px(l.x), T.sol - 30, r * 1.25);
      g.fillStyle(couleur, 0.22 * force).fillCircle(px(l.x), T.sol - 30, r);
    }
  }

  // Les Grignotes : position lue dans le cœur à chaque image ; plus pâles quand la lumière les ronge.
  private majGrignotes(): void {
    const vues = new Set<number>();
    for (const v of grignotesVisibles(this.p, eq)) {
      vues.add(v.id);
      let c = this.grignotes.get(v.id);
      if (!c) {
        const g = this.add.graphics();
        dessinerGrignote(g, v.sorte);
        c = this.add.container(px(v.x), py(v.y), [g]).setDepth(9).setScale(v.petite ? 0.6 : 1);
        this.grignotes.set(v.id, c);
      }
      const sautille = Math.abs(Math.sin(this.time.now / 140 + v.id)) * 8;
      c.setPosition(px(v.x), py(v.y) - sautille - 20);
      c.setAlpha(v.visible ? 0.3 + 0.7 * v.ombre : 0);
    }
    for (const [id, c] of this.grignotes) {
      if (vues.has(id)) continue;
      c.destroy();
      this.grignotes.delete(id);
    }
  }

  // --- L'interface : compteurs, boutons, messages ---------------------------------------------------------------

  private creerInterface(): void {
    const { t } = this.ctx.textes;
    this.compteurs = creerBarreCompteurs(this, [
      { id: "pieces", x: 16, largeur: 250, couleur: 0xffc83d },
      { id: "lucioles", x: 282, largeur: 200, couleur: 0xfff27a },
      { id: "panier", x: 498, largeur: 210, couleur: 0xc98b4a },
    ]);
    this.cycle = this.add.text(L - 330, I.cycle.y, "", { fontFamily: reglages.police, fontSize: "30px", color: "#ffffff", fontStyle: "bold" })
      .setOrigin(0.5).setStroke("#3b2a1a", 7).setDepth(31);
    this.boutonReglages = creerBouton(this, { x: L - 56, y: 50, largeur: 84, hauteur: 84, couleur: 0x7a6f66, texte: "⚙", taille: 40, rappel: () => this.fenetres.ouvrir("reglages") });
    this.boutonReglages.conteneur.setDepth(32);
    const V = T.vendre;
    this.boutonVendre = creerBouton(this, { x: V.x, y: V.y, largeur: 210, hauteur: 84, couleur: hex(C.orange), texte: t("boutons.vendre"), taille: 32, rappel: () => this.vendre() });
    this.boutonVendre.conteneur.setDepth(32);
    this.boutonAppeler = creerBouton(this, {
      x: L - I.colonne.marge, y: 140, largeur: I.colonne.largeur, hauteur: 70, couleur: hex(C.violet), texte: t("nuit.appeler"), taille: 22,
      rappel: () => this.resultat(appelerNuit(this.p, eq)),
    });
    this.boutonAppeler.conteneur.setDepth(32);
    const colonne = (i: number, texte: string, couleur: number, rappel: () => void): Bouton => {
      const K = I.colonne;
      const b = creerBouton(this, { x: L - K.marge, y: K.haut + i * K.pas, largeur: K.largeur, hauteur: K.hauteur, couleur, texte, taille: 26, rappel });
      b.conteneur.setDepth(32);
      return b;
    };
    this.actions = {
      boutique: colonne(0, t("boutons.boutique"), hex(C.vert), () => this.fenetres.ouvrir("boutique")),
      lanternes: colonne(1, t("boutons.lanternes"), 0xe0a020, () => this.fenetres.ouvrirLanternes()),
      coffre: colonne(4, t("boutons.coffre"), hex(C.orange), () => this.fenetres.ouvrir("coffre")),
    };
    const N = I.nav;
    const fleche = (sens: number): Bouton => {
      const b = creerBouton(this, { x: L / 2 - 60 + sens * N.ecart, y: N.y, largeur: 84, hauteur: 76, couleur: hex(C.bleu), texte: sens < 0 ? "‹" : "›", taille: 48, rappel: () => this.changer(sens) });
      b.conteneur.setDepth(32);
      return b;
    };
    this.nav = {
      gauche: fleche(-1),
      droite: fleche(1),
      nom: this.add.text(L / 2 - 60, N.y, "", { fontFamily: reglages.police, fontSize: "30px", color: "#ffffff", fontStyle: "bold", align: "center" })
        .setOrigin(0.5).setStroke("#3b2a1a", 7).setDepth(31),
    };
    this.message = this.add.text(L / 2, 250, "", { fontFamily: reglages.police, fontSize: "34px", color: "#ffffff", fontStyle: "bold", align: "center", wordWrap: { width: 900 } })
      .setOrigin(0.5).setStroke("#3b2a1a", 8).setDepth(50).setAlpha(0);
    this.banniere = this.add.text(L / 2, 330, "", { fontFamily: reglages.police, fontSize: "60px", color: "#fff27a", fontStyle: "bold", align: "center" })
      .setOrigin(0.5).setStroke("#2c2350", 12).setDepth(50).setAlpha(0);
  }

  private rafraichir(): void {
    const { t } = this.ctx.textes;
    const p = this.p;
    this.compteurs.ecrire("pieces", court(this.ctx.textes, p.pieces));
    this.compteurs.ecrire("lucioles", court(this.ctx.textes, p.lucioles));
    this.compteurs.ecrire("panier", t("panier.contenu", { n: remplissagePanier(p), max: capacitePanier(p, eq) }));
    const m = momentDuCycle(p, eq);
    const jour = m.phase === "jour";
    const mm = Math.floor(m.reste / 60);
    const ss = String(Math.floor(m.reste % 60)).padStart(2, "0");
    this.cycle.setText(m.phase === "nuit" ? t("nuit.nuit", { n: m.nuit }) : m.phase === "aube" ? t("nuit.aube") : m.phase === "crepuscule" ? t("nuit.nuit", { n: m.nuit }) : m.annonce ? t("nuit.bientot", { n: Math.ceil(m.reste) }) : `☀ ${mm}:${ss}`);
    this.boutonAppeler.conteneur.setVisible(jour && remplissagePanier(p) === 0 && !p.premiere.active);
    this.boutonVendre.conteneur.setVisible(m.phase !== "nuit");
    this.boutonVendre.conteneur.setAlpha(remplissagePanier(p) > 0 ? 1 : 0.6);
    this.actions.coffre.conteneur.setVisible(coffreDisponible(p) && jour);
    const index = eq.zones.findIndex((z) => z.id === p.champ);
    const ouverts = p.champs.length;
    const suivant = prochainChamp(p, eq);
    this.nav.gauche.conteneur.setVisible(jour && index > 0);
    this.nav.droite.conteneur.setVisible(jour && (index < ouverts - 1 || suivant !== undefined));
    const nom = t(`champs.${p.champ}`);
    const fruit = fruitDuJour(p, eq);
    this.nav.nom.setVisible(jour).setText(`${nom}\n${t("panier.fruitDuJour", { fruit: t(`fruits.${fruit}`) })}`).setFontSize(24);
    this.majPlants();
    this.majLanternes();
    this.fenetres.rafraichir();
    this.bulles.cacher(this.fenetres.ouverte() !== undefined);
  }

  // Un mot au milieu de l'écran, puis il s'efface.
  private dire(texte: string): void {
    this.tweens.killTweensOf(this.message);
    this.message.setText(texte).setAlpha(1);
    this.tweens.add({ targets: this.message, alpha: 0, delay: 1600, duration: 400 });
  }

  private annoncer(texte: string): void {
    this.tweens.killTweensOf(this.banniere);
    this.banniere.setText(texte).setAlpha(1).setScale(0.6);
    this.tweens.add({ targets: this.banniere, scale: 1, duration: 300, ease: "Back.easeOut" });
    this.tweens.add({ targets: this.banniere, alpha: 0, delay: 2000, duration: 500 });
  }

  // Un refus dit sa raison en une ligne ; une réussite peut dire un mot.
  private resultat(r: Resultat, reussite?: string): void {
    if (!r.ok) this.dire(this.ctx.textes.t(`raisons.${r.raison ?? "inconnu"}`));
    else if (reussite) this.dire(reussite);
    this.rafraichir();
  }

  // --- Les gestes : cueillir (toucher ou glisser), changer de champ, éclairer la nuit ------------------------------

  private brancherToucher(): void {
    this.input.on("pointerdown", (ptr: Phaser.Input.Pointer, objets: Phaser.GameObjects.GameObject[]) => {
      if (objets.length > 0 || this.fenetres.ouverte() !== undefined) return;
      if (this.p.phase === "nuit") {
        this.eclairer(ptr.worldX, ptr.worldY);
        return;
      }
      this.glisse = { x: ptr.worldX, y: ptr.worldY, actif: true, cueilli: false, vus: new Set() };
      this.cueillirSous(ptr.worldX, ptr.worldY);
    });
    this.input.on("pointermove", (ptr: Phaser.Input.Pointer) => {
      if (this.glisse.actif && ptr.isDown) this.cueillirSous(ptr.worldX, ptr.worldY);
    });
    this.input.on("pointerup", (ptr: Phaser.Input.Pointer) => {
      if (!this.glisse.actif) return;
      this.glisse.actif = false;
      const dx = ptr.worldX - this.glisse.x;
      const dy = ptr.worldY - this.glisse.y;
      if (!this.glisse.cueilli && Math.abs(dx) > I.glisserChamp && Math.abs(dy) < Math.abs(dx)) this.changer(dx < 0 ? 1 : -1);
    });
  }

  // Le plant sous le doigt donne un fruit (une fois par passage en glissant).
  private cueillirSous(x: number, y: number): void {
    const P = T.plants;
    const i = this.plants.findIndex((v) => Math.abs(v.x - x) < P.toucher && y < v.y + 20 && y > v.y - P.rayon * 2.6);
    if (i < 0 || this.glisse.vus.has(i)) return;
    this.glisse.vus.add(i);
    const r = cueillir(this.p, eq, this.p.champ, i);
    if (r.ok) {
      this.glisse.cueilli = true;
      this.bulles.etapeFaite(0);
    } else if (r.raison === "panierPlein") this.dire(this.ctx.textes.t("panier.plein"));
  }

  private eclairer(x: number, y: number): void {
    const cx = (x - X0) / (X1 - X0);
    const cy = Math.max(0, Math.min(1, (T.sol - 20 - y) / T.ciel));
    toucherNuit(this.p, eq, cx, cy);
  }

  private changer(sens: number): void {
    const index = eq.zones.findIndex((z) => z.id === this.p.champ);
    const cible = eq.zones[index + sens];
    if (!cible || this.p.phase === "nuit") return;
    if (!this.p.champs.some((c) => c.id === cible.id)) {
      this.dire(this.ctx.textes.t("messages.champSuivant", { champ: this.ctx.textes.t(`champs.${cible.id}`), n: court(this.ctx.textes, prixChamp(eq, cible.id) ?? 0) }));
      this.fenetres.ouvrir("boutique");
      return;
    }
    changerChamp(this.p, cible.id);
    this.cameras.main.flash(150, 255, 255, 255);
    this.rafraichir();
  }

  private vendre(): void {
    const r = vendrePanier(this.p, eq);
    this.resultat(r);
    if (r.ok) {
      this.bulles.etapeFaite(1);
      this.enregistrer();
    }
  }

  // --- Ce que le cœur raconte ----------------------------------------------------------------------------------

  private lire(e: Evenement): void {
    const { t } = this.ctx.textes;
    this.essaisVus.push(e.type);
    if (this.essaisVus.length > 60) this.essaisVus.shift();
    if (e.type === "cueilli") {
      const v = this.plants[e.place];
      const c = champDe(eq, e.champ);
      if (v && e.champ === this.p.champ) {
        const couleur = e.dore ? hex(C.or) : hex((apparence.fruits as Record<string, string>)[c?.fruit ?? ""] ?? C.rouge);
        voler(this, { x: v.x, y: v.y - T.plants.rayon * 1.5 }, this.compteurs.place("panier"), couleur, 16);
      }
      if (e.dore) flottant(this, v?.x ?? L / 2, (v?.y ?? 300) - 140, t("fruits.or", { fruit: t(`fruits.${e.fruit}`) }), "#ffd23f", 28);
      this.compteurs.sauter("panier");
    } else if (e.type === "vente") {
      for (let i = 0; i < 8; i++) voler(this, { x: T.vendre.x + (i % 4) * 12, y: T.vendre.y - 40 }, this.compteurs.place("pieces"), 0xffc83d, 12, i * 50);
      flottant(this, T.vendre.x, T.vendre.y - 80, `+${court(this.ctx.textes, e.gain)}`, "#ffd23f");
      this.compteurs.sauter("pieces");
    } else if (e.type === "crepuscule") {
      this.annoncer(e.pleineLune ? t("nuit.pleineLune") : t("nuit.crepuscule"));
    } else if (e.type === "nuit") {
      this.annoncer(t("nuit.nuit", { n: e.nuit }));
    } else if (e.type === "eclair") {
      const rond = this.add.circle(px(e.x), T.sol - 20 - e.y * T.ciel, 40, 0xffffff, e.touchee ? 0.8 : 0.35).setDepth(20).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: rond, scale: 2, alpha: 0, duration: 260, onComplete: () => rond.destroy() });
    } else if (e.type === "chassee") {
      const de = { x: px(e.x), y: py(e.y) - 20 };
      const n = Math.min(12, Math.max(1, Math.round(e.lucioles)));
      for (let i = 0; i < n; i++) voler(this, { x: de.x + (i % 3) * 10, y: de.y - (i % 2) * 10 }, this.compteurs.place("lucioles"), 0xfff27a, 8, i * 40);
      flottant(this, de.x, de.y - 30, `+${e.lucioles}`, "#fff27a", 30);
      this.compteurs.sauter("lucioles");
      this.bulles.etapeFaite(3);
    } else if (e.type === "grignote") {
      flottant(this, T.grenier.x, T.grenier.y - 230, t("nuit.miam"), "#ffffff", 34);
      if (e.fruits > 0) flottant(this, T.grenier.x + 60, T.grenier.y - 180, `-${e.fruits}`, "#ff5a5a", 32);
      this.cameras.main.shake(120, 0.004);
    } else if (e.type === "lanterneEteinte") {
      this.dire(t("nuit.eteinte"));
    } else if (e.type === "aube") {
      this.bulles.etapeFaite(4);
      this.fenetres.ouvrir("bilan");
      this.enregistrer();
    } else if (e.type === "champOuvert") {
      this.cameras.main.flash(300, 255, 255, 255);
      this.enregistrer();
    } else if (e.type === "nouvelleGrignote") {
      this.dire(t("carnet.nouveau"));
    } else if (e.type === "fruitOr" && e.nouveau) {
      this.dire(t("carnet.fruitOr"));
    } else if (e.type === "defiFait") {
      this.dire(t("defis.reussi"));
    } else if (e.type === "finDuJeu") {
      this.annoncer(t("messages.fin"));
    }
    if (this.p.lanternes.length > 0) this.bulles.etapeFaite(2);
  }

  private basculerMusique(): void {
    this.musiqueCoupee = !this.musiqueCoupee;
    this.ctx.portail.ecrire(CLE_MUSIQUE, this.musiqueCoupee ? "coupee" : "ouverte");
  }

  private enregistrer(): void {
    if (this.figee) return;
    this.sauvegarde.enregistrer(sauvegarderPartie(this.p, maintenant()));
  }

  private effacer(): void {
    this.figee = true;
    this.ctx.portail.ecrire(CLE, "");
    this.bulles.effacer();
    location.reload();
  }

  // window.__usine.partie (avec ?debug=1) : la partie, et les places à toucher pour les tests au doigt.
  private brancherDebug(): void {
    this.ctx.debug?.relier({
      lirePartie: () => ({ ...this.p, moment: momentDuCycle(this.p, eq), vues: grignotesVisibles(this.p, eq), ecran: this.placesPourTests() }),
      reculerSauvegarde: (secondes) => {
        this.figee = true;
        this.sauvegarde.enregistrer(sauvegarderPartie(this.p, maintenant() - secondes));
      },
      // « soir » : la fin du jour tout de suite ; « lent », « normal », « rapide » : la vitesse du temps ;
      // « riche » : de quoi tout acheter (tests de la boutique et des lanternes).
      essais: {
        soir: () => { this.p.tempsDansJour = Math.max(this.p.tempsDansJour, momentDuCycle(this.p, eq).reste + this.p.tempsDansJour - 1); },
        lent: () => { this.ctx.horloge.vitesse = 0.3; },
        normal: () => { this.ctx.horloge.vitesse = 1; },
        rapide: () => { this.ctx.horloge.vitesse = 10; },
        riche: () => { this.p.pieces += 1e6; this.p.lucioles += 5000; this.rafraichir(); },
        demain: () => { decalageHeure += 86400; },
      },
    });
  }

  private placesPourTests(): Record<string, unknown> {
    const place = (c: Phaser.GameObjects.Container): number[] => [Math.round(c.x + (c.parentContainer?.x ?? 0)), Math.round(c.y + (c.parentContainer?.y ?? 0))];
    const ouverte = this.fenetres.ouverte();
    const fenetre = ouverte ? this.fenetres.f[ouverte] : undefined;
    return {
      plants: this.plants.map((v) => [Math.round(v.x), Math.round(v.y - T.plants.rayon * 1.5)]),
      vendre: place(this.boutonVendre.conteneur),
      appeler: this.boutonAppeler.conteneur.visible ? place(this.boutonAppeler.conteneur) : [],
      reglages: place(this.boutonReglages.conteneur),
      actions: Object.fromEntries(Object.entries(this.actions).map(([nom, b]) => [nom, b.conteneur.visible ? place(b.conteneur) : []])),
      nav: { gauche: place(this.nav.gauche.conteneur), droite: this.nav.droite.conteneur.visible ? place(this.nav.droite.conteneur) : [] },
      emplacements: this.places.map((r) => (r.visible ? [Math.round(r.x), Math.round(r.y)] : [])),
      grignotes: [...this.grignotes.entries()].map(([id, c]) => ({ id, x: Math.round(c.x), y: Math.round(c.y), visible: c.alpha > 0 })),
      fenetre: ouverte ?? "",
      boutonsFenetre: fenetre ? fenetre.boutons().map((b) => place(b.conteneur)) : [],
      fermer: fenetre ? place(fenetre.boutonFermer.conteneur) : [],
      message: this.message.alpha > 0 ? this.message.text : "",
      vus: this.essaisVus,
    };
  }
}
