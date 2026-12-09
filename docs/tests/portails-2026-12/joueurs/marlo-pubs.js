// Pubs de Marlo sur le vrai zip CrazyGames (faux SDK : pub noire de 8 s sans bouton pour passer).
const { chromium } = require('playwright'); const fs = require('fs');
const [url, out, etape] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, locale: 'fr-FR' });
  const p = await ctx.newPage(); const logs = [];
  p.on('console', m => { if (['error','warning'].includes(m.type()) && !/GL Driver|AudioContext/.test(m.text())) logs.push(m.text()); });
  p.on('pageerror', e => logs.push('PAGEERROR ' + e.message));
  const sauve = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'marlo-save.json'),'utf8')); sauve.donnees.instant = Date.now()/1000 - 60;
  const sdk = fs.readFileSync(require('path').join(__dirname, 'sdk-pub.js'),'utf8') + `\nwindow.__cg.donnees['usine.marlo'] = ${JSON.stringify(JSON.stringify(sauve))}; window.__cg.donnees['usine.marlo.tutoriel'] = '9';`;
  await p.route('https://sdk.crazygames.com/**', r => r.fulfill({ contentType: 'text/javascript', body: sdk }));
  await p.goto(url); await p.waitForTimeout(4000);
  let n = 0; const shot = async (nom) => { n++; await p.screenshot({ path: `${out}/${n}-${nom}.png` }); };
  const tap = async (x, y, w = 800) => { await p.touchscreen.tap(x, y); await p.waitForTimeout(w); };
  const pieces = async () => { try { return Math.round(JSON.parse(JSON.parse(await p.evaluate(() => window.__cg.donnees['usine.marlo'])).donnees.pieces)); } catch { return '?'; } };
  const pub = async (nom) => { const v = await p.evaluate(() => !!document.getElementById('fausse-pub')); if (!v) return false; await shot('pub-'+nom); const s = await p.evaluate(()=>JSON.stringify(window.__cg.donnees['usine.marlo']).length); await tap(422,195,200); await tap(810,24,200); await tap(790,80,200); await p.waitForFunction(() => !document.getElementById('fausse-pub'), null, { timeout: 15000 }); await p.waitForTimeout(800); await shot('apres-pub-'+nom); return true; };
  await shot('debut');
  const plan = JSON.parse(etape);
  for (const [nom, x, y, w] of plan) { const av = await pieces(); await tap(x, y, w ?? 1200); const vu = await pub(nom); await p.waitForTimeout(1500); console.log(nom, 'pub:', vu, 'pièces', av, '->', await pieces()); await shot(nom); }
  console.log('JOURNAL', JSON.stringify(await p.evaluate(() => window.__cg.journal)));
  console.log('ERREURS', JSON.stringify(logs)); await b.close();
})();
