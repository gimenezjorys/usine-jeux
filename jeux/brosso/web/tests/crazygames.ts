// Le contrôle CrazyGames de Brosso (environ 40 s, hors de npm run verifier) :
//   node jeux/brosso/web/tests/crazygames.ts [dossier des captures]
// C'est le contrôle de Tatou (jeux/tatou/web/tests/crazygames.ts), lancé pour Brosso. La liste : jeux/brosso/promo/crazygames-controle.md.
process.argv.splice(2, 0, "brosso");
await import("../../../tatou/web/tests/crazygames.ts");
export {};
