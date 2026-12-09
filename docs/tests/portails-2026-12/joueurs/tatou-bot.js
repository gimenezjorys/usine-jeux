// Joue à Tatou comme un joueur, longtemps : creuser, remonter, vendre, acheter, briser les dalles.
// usage : node tatou-bot.js <url> <dossier> <cycles>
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
  const cdp = await ctx.newCDPSession(p);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const tenir = async (ms, dx, dy) => { await touch('touchStart', 115, 300); await p.waitForTimeout(60); await touch('touchMove', 115 + dx, 300 + dy); await p.waitForTimeout(ms); await touch('touchEnd'); await p.waitForTimeout(250); };
  const tap = async (x, y, w = 600) => { await p.touchscreen.tap(x, y); await p.waitForTimeout(w); };
  let n = 0;
  const shot = async (nom) => { n++; await p.screenshot({ path: `${out}/${String(n).padStart(3, '0')}-${nom}.png` }); };
  const etat = async () => p.evaluate(() => {
    const s = window.__cg.donnees['usine.tatou'];
    let e = {}; try { e = JSON.parse(s); } catch {}
    const brut = JSON.stringify(e, (k, v) => (k === 'trous' ? undefined : v)).slice(0, 400);
    return { brut, pub: document.getElementById('fausse-pub') !== null, journal: window.__cg.journal.slice(-4) };
  });
  const pendantPub = async (nom) => {
    if (await p.evaluate(() => document.getElementById('fausse-pub') !== null)) {
      await shot('pub-' + nom);
      await tap(422, 195, 200); await tap(820, 22, 200); // essayer de passer la pub ou de jouer dessous
      await p.waitForFunction(() => !document.getElementById('fausse-pub'), null, { timeout: 15000 });
      await p.waitForTimeout(500); await shot('apres-pub-' + nom);
    }
  };
  await tap(422, 293, 1200); // écran titre
  const debut = Date.now();
  for (let c = 1; c <= cycles; c++) {
    // Creuser : en bas, puis en zigzag, en essayant de briser la dalle quand le bouton est là.
    for (let i = 0; i < 4; i++) {
      await tenir(3500, 0, 40);
      await tap(773, 239, 400); // « Briser la dalle » s'il est là
      await tenir(1200, i % 2 ? 40 : -40, 0);
      await pendantPub('fond');
    }
    await shot(`c${c}-fond`);
    await tap(773, 297, 10000); // Remonter (attendre la montée)
    await p.waitForTimeout(3500);
    await shot(`c${c}-surface`);
    await pendantPub('surface');
    if (c % 2 === 0) { await tap(493, 357, 600); await pendantPub('vente-x2'); } // « Vente × 2 » (pub choisie)
    await tap(592, 358, 1200); // Tout vendre
    if (c === 1) { await tap(490, 305, 1500); await shot('coffre'); await tap(500, 200, 600); await pendantPub('coffre'); await shot('apres-coffre'); }
    await pendantPub('vente');
    await tap(690, 358, 1000); // Boutique
    for (const y of [80, 133, 187, 240, 293]) await tap(575, y, 350);
    await shot(`c${c}-boutique`);
    await tap(421, 350, 800); // Fermer
    await tap(790, 358, 1200); // Creuser !
    await pendantPub('redescente');
    const e = await etat();
    console.log(`cycle ${c} t=${Math.round((Date.now() - debut) / 1000)}s`, JSON.stringify(e));
  }
  console.log('JOURNAL', JSON.stringify(await p.evaluate(() => window.__cg.journal)));
  console.log('LOGS', JSON.stringify(logs.slice(0, 20)));
  await b.close();
})();
