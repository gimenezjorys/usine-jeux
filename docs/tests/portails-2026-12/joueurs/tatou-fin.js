// Tatou, fin de partie : une sauvegarde riche, puis descendre couche après couche jusqu'au fond, et la renaissance.
const { chromium } = require('playwright');
const fs = require('fs');
const out = process.argv[3] || 'captures-tatou-fin';
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  let p = await ctx.newPage();
  const logs = [];
  p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GL Driver|AudioContext/.test(m.text())) logs.push(m.type() + ': ' + m.text()); });
  p.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));
  const url = 'http://localhost:5173/?debug=1';
  await p.goto(url); await p.waitForTimeout(3000);
  await p.touchscreen.tap(422, 293); await p.waitForTimeout(11000);
  const brut = await p.evaluate(() => localStorage.getItem('usine.tatou'));
  const s = JSON.parse(brut);
  s.donnees.pieces = 3000000;
  for (const k of Object.keys(s.donnees.niveaux)) s.donnees.niveaux[k] = 6;
  await p.close();
  const p2 = await ctx.newPage();
  await ctx.addInitScript((v) => { if (!sessionStorage.getItem('pose')) { localStorage.setItem('usine.tatou', v); sessionStorage.setItem('pose', '1'); } }, JSON.stringify(s));
  p = p2;
  p.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));
  await p.goto(url); await p.waitForTimeout(3000);
  await p.touchscreen.tap(422, 293); await p.waitForTimeout(1000);
  const cdp = await ctx.newCDPSession(p);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const tenir = async (ms, dx, dy) => { await touch('touchStart', 115, 300); await p.waitForTimeout(60); await touch('touchMove', 115 + dx, 300 + dy); await p.waitForTimeout(ms); await touch('touchEnd'); await p.waitForTimeout(250); };
  let n = 0;
  const shot = async (nom) => { n++; await p.screenshot({ path: `${out}/${String(n).padStart(3, '0')}-${nom}.png` }); };
  await shot('riche');
  const partie = () => p.evaluate(() => { const e = window.__usine?.partie; return e ? { y: e.y, x: e.x, lieu: e.lieu, couches: e.couches ?? e.couchesOuvertes, pieces: e.etat?.stock?.pieces ?? e.pieces } : null; });
  let derniere = -1;
  for (let i = 0; i < 70; i++) {
    await tenir(2500, 0, 40);
    await p.touchscreen.tap(773, 239); await p.waitForTimeout(500); // briser la dalle
    const e = await partie();
    const couche = Math.floor((e?.y ?? 0) / 10);
    if (i % 6 === 0 || couche !== derniere) { await shot(`descente-${e?.y}m`); derniere = couche; }
    if (i % 10 === 9) console.log('etape', i, JSON.stringify(e));
  }
  await shot('fin-descente');
  console.log('PARTIE', JSON.stringify(await partie()));
  console.log('LOGS', JSON.stringify(logs.slice(0, 20)));
  await b.close();
})();
