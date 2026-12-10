// Tournage de Tatou pour les vidéos courtes : node outils/videos-courtes/filmer-tatou.ts
// Une partie avancée (puits creusé jusqu'à 60 m, sac plein) : au marchand vendre, améliorer les griffes, redescendre,
// creuser au joystick, la dalle, la dynamite, creuser encore. Places des boutons : docs/tests/tatou-au-doigt.ts.
import { partie, tenir, toucher, tourner } from "./commun.ts";

const donnees = {
  version: 2, pieces: 2600, sac: { ambre: 8, cuivre: 6, fossile: 1 }, niveaux: { griffes: 6, sac: 12, lampe: 2, dynamite: 2, robot: 6 },
  couches: ["prairie", "argile"], x: 5, y: 60, record: 60, charges: 2, trous: {}, graine: 7,
  dernierJourCoffre: Math.floor(Date.now() / 86400000), serie: 3, recharge: 0, venteDouble: false, attentePubVente: 0, instant: Date.now() / 1000,
};
const { page, marque, fin } = await tourner("tatou", {
  "usine.tatou": JSON.stringify({ version: 2, donnees }),
  "usine.tatou.tutoriel": "9",
});
// En 16:9 le jeu fait 1280 de large : aucun surplus à droite.
const B = { dynamite: [1150, 654], remonter: [1150, 548], dalle: [1150, 442], redescendre: [1180, 662], boutique: [998, 662], vendre: [816, 662], fermer: [640, 646], griffes: [925, 148] };
const ou = async (): Promise<string> => { const p = await partie(page); return `${p.lieu}, ${p.y + 1} m, sac ${Object.values(p.sac ?? {}).reduce((a: number, b: any) => a + b, 0)}`; };

await toucher(page, [640, 360], 600); // l'écran titre
marque(`partie (${await ou()})`);
const surface = "window.__usine.partie.lieu === 'surface'";
if (!(await tenir(page, "droite", surface, 5000))) await tenir(page, "gauche", surface, 9000);
marque(`chez le marchand (${await ou()})`);
await toucher(page, B.vendre, 1500);
marque(`vendu (${await ou()})`);
await toucher(page, B.boutique, 900);
await toucher(page, B.griffes, 700);
await toucher(page, B.griffes, 700);
await toucher(page, B.fermer, 400);
marque("griffes");
await toucher(page, B.redescendre, 300);
await page.waitForFunction("window.__usine.partie.lieu === 'fond'", null, { timeout: 8000 }).catch(() => undefined);
marque(`en bas (${await ou()})`);
for (let tour = 0; tour < 5; tour++) {
  const y = (await partie(page)).y;
  const avance = await tenir(page, "bas", `window.__usine.partie.y >= ${y + 8}`, 6000);
  marque(`creuse (${await ou()})`);
  if (!avance) { await toucher(page, B.dalle, 1800); marque(`dalle (${await ou()})`); }
  await toucher(page, B.dynamite, 1200);
  marque(`dynamite (${await ou()})`);
}
await tenir(page, "gauche", "false", 1500);
await tenir(page, "bas", "false", 3000);
marque(`fin (${await ou()})`);
console.log(await fin("tatou-brut.webm"));
