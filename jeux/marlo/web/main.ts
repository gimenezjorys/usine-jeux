// Point d'entrée de Marlo et la pêche miraculeuse : le socle (commun/web) démarre tout ; le jeu donne sa scène et ses textes.
import { lancerJeu } from "../../../commun/web/lancer.ts";
import "./format.ts";
import { SceneMarlo } from "./scene.ts";
import apparence from "./apparence.json" with { type: "json" };
import fr from "../textes.fr.json" with { type: "json" };
import en from "../textes.en.json" with { type: "json" };

void lancerJeu({ scenes: [SceneMarlo], textes: { fr, en }, fond: apparence.fond });
