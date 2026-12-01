// Pour les tests : une copie neuve de equilibrage.exemple.json (lue comme le ferait l'affichage).
import { readFileSync } from "node:fs";
import type { Equilibrage } from "../index.ts";

export function exemple(): Equilibrage {
  return JSON.parse(readFileSync(new URL("../equilibrage.exemple.json", import.meta.url), "utf8")) as Equilibrage;
}
