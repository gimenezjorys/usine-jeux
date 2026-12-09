// Joue à Marlo comme un joueur, en temps réel : lancer, ferrer, combat, seau/aquarium, vendre, boutique, eaux, coffre, pubs.
// usage : node marlo-bot.js <url ?debug=1> <dossier> <minutes>
const { chromium } = require('playwright'); const fs = require('fs');
const [url, out, minTxt] = process.argv.slice(2); const minutes = Number(minTxt || 10);
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, locale: 'fr-FR' });
  const p = await ctx.newPage();
  const logs = []; const ev = [];
  p.on('console', m => { const t = m.text(); if (t.startsWith('[portail local]')) ev.push(Math.round((Date.now()-t0)/1000)+'s '+t.slice(16)); else if (['error','warning'].includes(m.type()) && !/GL Driver|AudioContext/.test(t)) logs.push(m.type()+': '+t); });
  p.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));
  let t0 = Date.now();
  await p.goto(url);
  await p.waitForFunction(() => window.__usine?.relie === true, null, { timeout: 30000 });
  await p.waitForTimeout(500);
  t0 = Date.now();
  const ech = 390/720; const lj = Math.max(1280, Math.round(720*Math.min(2.4, 844/390))); const dec = (844 - lj*ech)/2;
  const tap = async (pl, w = 250) => { if (!pl || pl.length < 2) return; await p.touchscreen.tap(dec + pl[0]*ech, pl[1]*ech); await p.waitForTimeout(w); };
  const P = () => p.evaluate(() => { const x = window.__usine.partie; return JSON.parse(JSON.stringify(x)); });
  const sec = () => Math.round((Date.now()-t0)/1000);
  let n = 0; const shot = async (nom) => { n++; await p.screenshot({ path: `${out}/${String(n).padStart(3,'0')}-${sec()}s-${nom}.png` }); };
  const pubVisible = () => p.evaluate(() => [...document.body.children].some(d => d.textContent?.startsWith('PUB (')));
  const attendrePub = async (nom) => { if (await pubVisible()) { await shot('pub-'+nom); const a = Date.now(); await tap([640,360],100); await tap([1180,46],100); await p.waitForFunction(() => ![...document.body.children].some(d => d.textContent?.startsWith('PUB (')), null, { timeout: 30000 }); ev.push(`${sec()}s fin pub ${nom} (${Math.round((Date.now()-a)/100)/10}s, touchers dessous essayés)`); await p.waitForTimeout(400); await shot('apres-pub-'+nom); return true; } return false; };
  const essai = (nom) => p.evaluate((nom) => { if (!document.querySelector(`[data-essai="${nom}"]`)) { const o = document.querySelector('#panneau-test > button'); o.click(); o.click(); } document.querySelector(`[data-essai="${nom}"]`).click(); }, nom);
  let lent = false; let combatsGagnes = 0, combatsPerdus = 0;
  const journal = []; let derAchat = -1; let derShot = 0; let derBoutique = 0; let derPub = 0; let prises = 0, fuites = 0, patience = 0;
  const note = (t) => { journal.push(`${sec()}s ${t}`); };
  let prev = await P(); await shot('debut');
  const niv = (e) => JSON.stringify(e.niveaux ?? e.ameliorations ?? {});
  while (sec() < minutes*60) {
    let e = await P(); const ec = e.ecran;
    if (await attendrePub('jeu')) continue;
    if (ec.fenetre) { await tap(ec.fermer, 400); continue; }
    if (ec.bulle) { /* bulle de vie (tutoriel ou annonce) */ }
    const ph = e.ligneEtat.phase;
    if (ph === 'touche') { await p.waitForTimeout(250); await tap([700,450], 50); continue; }
    if (ph !== 'combat' && lent) { await essai('normal'); lent = false; }
    if (ph === 'combat') {
      if (!lent) { await essai('lent'); lent = true; }
      const l = e.ligneEtat; const c = (l.zoneDebut + l.zoneFin)/2;
      if (Math.abs(l.aiguille - c) < (l.zoneFin - l.zoneDebut)/4) await tap([700,450], 60); else await p.waitForTimeout(8);
      continue;
    }
    if (ph === 'prise' && ec.carte) {
      prises++; const pr = e.ligne.prise ?? {};
      const versAqua = e.aquarium.length < (e.placesAquarium ?? 3) && ['rare','legendaire','peuCommun'].includes(e.ligneEtat.rarete);
      note(`prise ${pr.poisson} ${pr.taille}cm ${e.ligneEtat.rarete} ${pr.prix}p ${versAqua?'-> aquarium':'-> seau'}`);
      if (prises <= 2 || e.ligneEtat.rarete !== 'commun') await shot('prise-'+pr.poisson);
      await tap(versAqua ? ec.carte.aquarium : ec.carte.seau, 500); continue;
    }
    if (ph === 'fuite') { fuites++; note('poisson échappé ('+(ec.message||'')+')'); if (fuites < 3) await shot('fuite'); await p.waitForTimeout(400); await tap([700,450], 150); continue; }
    if (ph === 'attente') { await p.waitForTimeout(30); continue; }
    // repos : vendre si le seau est plein (ou presque), acheter, ouvrir une eau, coffre, puis lancer
    const plein = ec.message && /plein/i.test(ec.message);
    if ((e.seau.length >= 10 || plein || (e.seau.length > 0 && sec()-derBoutique > 90)) ) {
      if (ec.pubs && ec.pubs.vente && ec.pubs.vente.length && sec()-derPub > 150) { derPub = sec(); note('pub vente x2 choisie'); await tap(ec.pubs.vente, 600); await attendrePub('vente'); }
      const av = e.pieces; await tap(ec.actions.vendre, 900); e = await P(); note(`vente : ${Math.round(av)} -> ${Math.round(e.pieces)} pièces`);
      await attendrePub('apres-vente');
      if (!derShot || sec()-derShot > 50) { derShot = sec(); await shot('vente'); }
      // boutique
      derBoutique = sec(); await tap(e.ecran.actions.boutique, 700); e = await P();
      const avant = niv(e); const pa = e.pieces;
      for (let k = 0; k < 2; k++) for (const bt of e.ecran.boutonsFenetre) { await tap(bt, 250); if (await attendrePub('boutique')) note('UNE PUB A ÉTÉ LANCÉE EN TOUCHANT LA BOUTIQUE'); }
      const e2 = await P(); if (niv(e2) !== avant || e2.pieces < pa) { note(`achat : ${avant} -> ${niv(e2)} (${Math.round(pa)} -> ${Math.round(e2.pieces)})`); if (derAchat < 0) note('PREMIER ACHAT'); derAchat = sec(); await shot('boutique'); }
      await tap(e2.ecran.fermer, 500); e = await P();
      if (e.ecran.ouvrirEau && e.ecran.ouvrirEau.length) { await tap(e.ecran.ouvrirEau, 800); }
      // nouvelle eau à droite ?
      await tap(e.ecran.fleches.droite, 900); e = await P();
      if (e.ecran.ouvrirEau && e.ecran.ouvrirEau.length) { const pa2 = e.pieces; await tap(e.ecran.ouvrirEau, 900); const e3 = await P(); if (e3.pieces < pa2) { note(`EAU OUVERTE : ${e3.eau} (${e3.eaux ?? ''})`); await shot('eau-'+e3.eau); } else { await tap(e.ecran.fleches.gauche, 700); } }
      continue;
    }
    if (ec.actions.coffre && e.coffreDispo !== false && sec() < 20) { /* coffre du jour au début */ }
    if (sec() > 5 && sec() < 15 && !journal.some(j=>j.includes('coffre'))) { note('coffre du jour touché'); await tap(ec.actions.coffre, 1200); await shot('coffre'); const e4 = await P(); if (e4.ecran.fenetre) { for (const bt of e4.ecran.boutonsFenetre.slice(0,1)) await tap(bt, 800); await attendrePub('coffre'); await shot('apres-coffre'); } continue; }
    if (ec.pubs && ec.pubs.barre && ec.pubs.barre.length && sec()-derPub > 200) { derPub = sec(); note('pub de la barre choisie'); await shot('avant-pub-barre'); await tap(ec.pubs.barre, 600); await attendrePub('barre'); continue; }
    await tap([700,450], 150); patience += 0;
    if (sec()-derShot > 60) { derShot = sec(); await shot('jeu'); }
  }
  const e = await P();
  await shot('fin');
  fs.writeFileSync(`${out}/fin.json`, JSON.stringify(e, (k,v)=>k==='ecran'?undefined:v, 1));
  console.log('JOURNAL\n'+journal.join('\n'));
  console.log('PUBS\n'+ev.join('\n'));
  console.log('ERREURS', JSON.stringify(logs.slice(0,30)));
  console.log(`prises ${prises}, fuites ${fuites}, pieces ${Math.round(e.pieces)}`);
  await b.close();
})();
