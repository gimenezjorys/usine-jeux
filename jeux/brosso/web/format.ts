// Les nombres courts de Brosso : 1 234, 12,5 M, 3,2 Md (jamais plus que ce qu'on a).
import type { Traducteur } from "../../../commun/web/textes.ts";

export function court(textes: Traducteur, n: number): string {
  if (n >= 1e9) return textes.t("messages.milliards", { n: Math.floor(n / 1e8) / 10 });
  if (n >= 1e6) return textes.t("messages.millions", { n: Math.floor(n / 1e5) / 10 });
  return textes.nombre(n);
}
