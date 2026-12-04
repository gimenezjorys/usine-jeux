// Point d'entrée de Zou et le jardin fou : le socle (commun/web) démarre tout ; le jeu donne sa scène et ses textes.
// Textes provisoires (mêmes clés que J3) : quand jeux/zou/textes.<langue>.json existera, importer ceux-là.
import { lancerJeu } from "../../../commun/web/lancer.ts";
import { SceneZou } from "./scene.ts";
import apparence from "./apparence.json" with { type: "json" };
import fr from "./textes.provisoire.fr.json" with { type: "json" };
import en from "./textes.provisoire.en.json" with { type: "json" };

void lancerJeu({ scenes: [SceneZou], textes: { fr, en }, fond: apparence.fond });
