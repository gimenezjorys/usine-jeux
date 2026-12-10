// Vrai plein écran : sur un écran plus large que 16:9, ce qui est calé à droite (étal, colonne de boutons,
// navigation des eaux, boutons de pub et de défis) suit le bord droit. Importé par main.ts juste après lancer.ts,
// avant que les scènes lisent apparence.json.
import { LARGEUR_BASE } from "../../../commun/web/lancer.ts";
import reglages from "../../../commun/web/reglages.json" with { type: "json" };
import apparence from "./apparence.json" with { type: "json" };

const ecart = reglages.largeur - LARGEUR_BASE;
for (const place of [apparence.etal, apparence.colonne, apparence.pubs.barre, apparence.pubs.vente, apparence.defis]) place.x += ecart;
// La carte de la prise est au milieu : son coin ne bouge que de la moitié (M21 : le record montait sur « Défis »).
apparence.message.coinCarte.x += ecart / 2;
apparence.nav.gauche += ecart;
apparence.nav.droite += ecart;
