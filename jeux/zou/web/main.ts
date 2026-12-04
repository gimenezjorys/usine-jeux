// Point d'entrée de Zou et le jardin fou : le socle (commun/web) démarre tout ; le jeu donne sa scène et ses textes.
// Les textes de J3 passent devant textes.complement.<langue>.json (les clés que J3 n'a pas encore).
import { lancerJeu } from "../../../commun/web/lancer.ts";
import type { Textes } from "../../../commun/web/textes.ts";
import { SceneZou } from "./scene.ts";
import apparence from "./apparence.json" with { type: "json" };
import fr from "../textes.fr.json" with { type: "json" };
import en from "../textes.en.json" with { type: "json" };
import frEnPlus from "./textes.complement.fr.json" with { type: "json" };
import enEnPlus from "./textes.complement.en.json" with { type: "json" };

// Fusion profonde : les sections présentes des deux côtés se complètent, la valeur de J3 gagne.
function completer(base: Textes, enPlus: Textes): Textes {
  const resultat: Textes = { ...enPlus };
  for (const [cle, valeur] of Object.entries(base)) {
    const autre = resultat[cle];
    const objet = (v: unknown): v is Textes => typeof v === "object" && v !== null && !Array.isArray(v);
    resultat[cle] = objet(valeur) && objet(autre) ? completer(valeur, autre) : valeur;
  }
  return resultat;
}

void lancerJeu({ scenes: [SceneZou], textes: { fr: completer(fr, frEnPlus), en: completer(en, enEnPlus) }, fond: apparence.fond });
