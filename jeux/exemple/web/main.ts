// Point d'entrée du jeu d'exemple : le socle démarre tout, le jeu donne ses scènes et ses textes.
import { lancerJeu } from "../../../commun/web/lancer.ts";
import { SceneExemple } from "./scene.ts";
import fr from "./provisoire/textes.fr.json" with { type: "json" };
import en from "./provisoire/textes.en.json" with { type: "json" };

void lancerJeu({ scenes: [SceneExemple], textes: { fr, en }, fond: "#1b2230" });
