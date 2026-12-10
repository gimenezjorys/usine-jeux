// Joue à Zou comme un joueur, longtemps : planter, récolter, vendre, acheter, améliorer, ouvrir les jardins.
// usage : node zou-bot.js <url> <dossier> <cycles>
const { chromium } = require('playwright');
const fs = require('fs');
const [url, out, cyclesTxt] = process.argv.slice(2);
const cycles = Number(cyclesTxt || 12);
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const logs = [];
  p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GL Driver|AudioContext/.test(m.text())) logs.push(m.type() + ': ' + m.text()); });
  p.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));
  await p.route('https://sdk.crazygames.com/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(require('path').join(__dirname, 'sdk-pub.js'), 'utf8') }));
  await p.goto(url);
  await p.waitForTimeout(3000);
  const tap = async (x, y, w = 350) => { await p.touchscreen.tap(x, y); await p.waitForTimeout(w); };
  let n = 0;
  const shot = async (nom) => { n++; await p.screenshot({ path: `${out}/${String(n).padStart(3, '0')}-${nom}.png` }); };
  const pendantPub = async (nom) => {
    if (await p.evaluate(() => document.getElementById('fausse-pub') !== null)) {
      await shot('pub-' + nom);
      await tap(422, 195, 200);
      await p.waitForFunction(() => !document.getElementById('fausse-pub'), null, { timeout: 15000 });
      await p.waitForTimeout(500); await shot('apres-pub-' + nom);
    }
  };
  const parcelles = [];
  for (const y of [140, 210, 280]) for (const x of [185, 255, 325, 395]) parcelles.push([x, y]);
  const debut = Date.now();
  await tap(422, 293, 800);
  for (let c = 1; c <= cycles; c++) {
    await tap(35, 365, 300); // graine 1
    for (const [x, y] of parcelles) await tap(x, y, 150);
    await tap(88, 365, 300); // graine 2 sur ce qui reste
    for (const [x, y] of parcelles) await tap(x, y, 150);
    await shot(`c${c}-plante`);
    await p.waitForTimeout(20000);
    await pendantPub('pousse');
    for (const [x, y] of parcelles) await tap(x, y, 150); // récolter
    await shot(`c${c}-recolte`);
    await tap(652, 81, 2500); // Vendre
    await pendantPub('vente');
    await shot(`c${c}-vendu`);
    await tap(635, 132, 900); // Boutique
    // La boutique a la taille de ses lignes (3 graines + la ligne de pub) : lignes et « Fermer » plus bas qu'avant.
    for (let i = 0; i < 6; i++) await tap(630, 117, 200); // carottes
    for (let i = 0; i < 2; i++) await tap(630, 167, 200); // tomates
    await tap(630, 217, 200); // fraise
    await shot(`c${c}-boutique`);
    await tap(421, 329, 700);
    if (c % 3 === 0) {
      await tap(635, 184, 900); // Améliorer
      for (const y of [95, 145, 195, 245, 295]) await tap(630, y, 250);
      await shot(`c${c}-ameliorer`);
      await tap(421, 351, 700);
      await tap(635, 235, 900); // Jardins
      await tap(630, 135, 400);
      await shot(`c${c}-jardins`);
      await tap(421, 351, 700);
    }
    await pendantPub('fin');
    const e = await p.evaluate(() => { const s = window.__cg.donnees['usine.zou']; return (s || '').slice(0, 300); });
    console.log(`cycle ${c} t=${Math.round((Date.now() - debut) / 1000)}s`, e);
  }
  console.log('JOURNAL', JSON.stringify(await p.evaluate(() => window.__cg.journal)));
  console.log('LOGS', JSON.stringify(logs.slice(0, 20)));
  await b.close();
})();
