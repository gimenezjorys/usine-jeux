// Le contrôle CrazyGames de Zou (environ 40 s, hors de npm run verifier) :
//   node jeux/zou/web/tests/crazygames.ts [dossier des captures]
// C'est le contrôle de Tatou (jeux/tatou/web/tests/crazygames.ts), lancé pour Zou. La liste : jeux/zou/promo/crazygames-controle.md.
process.argv.splice(2, 0, "zou");
await import("../../../tatou/web/tests/crazygames.ts");
export {};
