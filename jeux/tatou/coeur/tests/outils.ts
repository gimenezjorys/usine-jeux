// Pour les tests : une copie neuve de jeux/tatou/equilibrage.json (lu comme le ferait l'affichage).
import { readFileSync } from "node:fs";
import type { EquilibrageTatou } from "../index.ts";

export function equilibrage(): EquilibrageTatou {
  return JSON.parse(readFileSync(new URL("../../equilibrage.json", import.meta.url), "utf8")) as EquilibrageTatou;
}
