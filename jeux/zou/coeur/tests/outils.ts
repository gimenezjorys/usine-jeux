// Pour les tests : une copie neuve de jeux/zou/equilibrage.json (lu comme le ferait l'affichage).
import { readFileSync } from "node:fs";
import type { EquilibrageZou } from "../index.ts";

export function equilibrage(): EquilibrageZou {
  return JSON.parse(readFileSync(new URL("../../equilibrage.json", import.meta.url), "utf8")) as EquilibrageZou;
}
