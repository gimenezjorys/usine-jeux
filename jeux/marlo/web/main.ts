// Point d'entrée de Marlo et la pêche miraculeuse : la police du jeu d'abord (servie avec le jeu, jamais depuis Google),
// puis le socle (commun/web) démarre tout ; le jeu donne sa scène et ses textes.
import { lancerJeu } from "../../../commun/web/lancer.ts";
import "./format.ts";
import { SceneMarlo } from "./scene.ts";
import apparence from "./apparence.json" with { type: "json" };
import fr from "../textes.fr.json" with { type: "json" };
import en from "../textes.en.json" with { type: "json" };

// Une police qui manque n'arrête pas le jeu : les textes gardent la police de secours (apparence.theme.police).
async function chargerPolices(): Promise<void> {
  await Promise.all(apparence.theme.polices.map(async ({ fichier, graisse }) => {
    try {
      const police = new FontFace("Fredoka", `url(${fichier})`, { weight: graisse });
      document.fonts.add(await police.load());
    } catch {
      // police de secours
    }
  }));
}

void chargerPolices().then(() => lancerJeu({ scenes: [SceneMarlo], textes: { fr, en }, fond: apparence.fond }));
