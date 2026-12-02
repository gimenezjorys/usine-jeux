// npm run dev -- <jeu> : lance un jeu dans le navigateur (par défaut « exemple »).
// Marche sous Windows comme sous Linux, sans JEU=… devant la commande. Ajouter --host pour le téléphone.
import { createServer } from "vite";

const args = process.argv.slice(2);
process.env.JEU = args.find((a) => !a.startsWith("-")) ?? process.env.JEU ?? "exemple";
const serveur = await createServer({ server: { host: args.includes("--host") } });
await serveur.listen();
serveur.printUrls();
