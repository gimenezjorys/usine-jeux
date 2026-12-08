// Pour les tests : une copie neuve de jeux/brosso/equilibrage.json (lu comme le ferait l'affichage).
import { readFileSync } from "node:fs";
import type { EquilibrageBrosso } from "../index.ts";

export function equilibrage(): EquilibrageBrosso {
  return JSON.parse(readFileSync(new URL("../../equilibrage.json", import.meta.url), "utf8")) as EquilibrageBrosso;
}

// Une heure réelle de départ fixe.
export const HEURE = 1_800_000_000;
