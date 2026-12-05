// Pour les tests : une copie neuve de jeux/marlo/equilibrage.json (lu comme le ferait l'affichage).
import { readFileSync } from "node:fs";
import type { EquilibrageMarlo } from "../index.ts";

export function equilibrage(): EquilibrageMarlo {
  return JSON.parse(readFileSync(new URL("../../equilibrage.json", import.meta.url), "utf8")) as EquilibrageMarlo;
}

// Une heure réelle de départ fixe (les tests rejouent toujours la même météo).
export const HEURE = 1_800_000_000;
