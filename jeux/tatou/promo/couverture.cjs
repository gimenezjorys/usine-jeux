// Couvertures de Tatou : SVG aux couleurs du jeu (jeux/tatou/web/apparence.json), rendu par Playwright.
// Refaire les images : node jeux/tatou/promo/couverture.cjs jeux/tatou/promo/images "$PWD/jeux/tatou/web/apparence.json" (Playwright, déjà installé dans les sessions en ligne).
const { chromium } = require('playwright');
const a = require(process.argv[3]);
const sorties = process.argv[2];
function tatou(s) { // même dessin que creerTatou (dessin.ts), échelle s
  const t = a.tatou, e = (x, y, w, h, c, o = 1) => `<ellipse cx="${x*s}" cy="${y*s}" rx="${w*s/2}" ry="${h*s/2}" fill="${c}" opacity="${o}"/>`;
  let g = e(-12,24,14,10,t.pattes) + e(12,24,14,10,t.pattes) + e(-2,6,50,40,t.carapace);
  for (const dx of [-14,-3,8]) g += `<rect x="${(dx-2)*s}" y="${-12*s}" width="${5*s}" height="${34*s}" rx="${2*s}" fill="${t.bandes}"/>`;
  g += e(22,10,22,18,t.tete) + `<circle cx="${26*s}" cy="${7*s}" r="${2.5*s}" fill="${t.oeil}"/><circle cx="${33*s}" cy="${12*s}" r="${2*s}" fill="${t.oeil}"/>`;
  g += e(-2,-14,40,20,t.casque) + `<rect x="${-22*s}" y="${-12*s}" width="${44*s}" height="${5*s}" fill="${t.casque}"/>`;
  g += `<polygon points="${18*s},${-16*s} ${85*s},${-42*s} ${85*s},${10*s}" fill="${t.lampe}" opacity="0.16"/><circle cx="${16*s}" cy="${-16*s}" r="${5*s}" fill="${t.lampe}"/>`;
  for (const dx of [16,22,28]) g += `<line x1="${dx*s}" y1="${22*s}" x2="${(dx+5)*s}" y2="${30*s}" stroke="${t.griffes}" stroke-width="${3*s}" stroke-linecap="round"/>`;
  return g;
}
function pepite(r) {
  const p = [[-1,-.55],[-.35,-1],[.45,-.9],[1,-.25],[.8,.6],[.1,1],[-.7,.75]].map(([x,y]) => `${x*r},${y*r}`).join(' ');
  let g = `<polygon points="${p}" fill="${a.or}" stroke="#b8860b" stroke-width="${r*.08}" stroke-linejoin="round"/>`;
  g += `<polygon points="${-.6*r},${-.45*r} ${-.2*r},${-.8*r} ${.15*r},${-.55*r} ${-.3*r},${-.2*r}" fill="#fff3b0"/>`;
  return g;
}
function eclat(x, y, r) { return `<polygon points="${x},${y-r} ${x+r*.25},${y-r*.25} ${x+r},${y} ${x+r*.25},${y+r*.25} ${x},${y+r} ${x-r*.25},${y+r*.25} ${x-r},${y} ${x-r*.25},${y-r*.25}" fill="#fffbe0"/>`; }
const gemmes = ['#c77d3a', '#e6a23c', '#cfd8dc', '#b388ff', '#ff5252'];
function svg(W, H, mise) {
  const ciel = H * mise.ciel, bande = (H - ciel) / 5, T = mise.tuile;
  let s = `<rect width="${W}" height="${H}" fill="${a.ciel}"/><rect y="${ciel - T*.25}" width="${W}" height="${T*.25}" fill="${a.herbe}"/>`;
  a.couches.forEach((c, i) => {
    const y = ciel + i * bande;
    s += `<rect y="${y}" width="${W}" height="${bande}" fill="${c.terre}"/>`;
    let k = i * 7 + 3;
    for (let n = 0; n < W * bande / (T * T) * 1.2; n++) { k = (k * 9301 + 49297) % 233280; const x = (k % 1000) / 1000 * W; k = (k * 9301 + 49297) % 233280; const yy = y + (k % 1000) / 1000 * bande;
      s += `<rect x="${x}" y="${yy}" width="${T*.22}" height="${T*.08}" fill="${c.mur}"/>`; }
    for (let n = 0; n < 4; n++) { k = (k * 9301 + 49297) % 233280; const x = (k % 1000) / 1000 * W; const yy = y + bande * (.25 + .5 * ((n * 37 + i * 11) % 10) / 10);
      s += `<polygon points="${x},${yy-T*.3} ${x+T*.25},${yy} ${x},${yy+T*.3} ${x-T*.25},${yy}" fill="${gemmes[i]}" stroke="#ffffff" stroke-width="${T*.04}" opacity=".95"/>`; }
    if (i > 0) for (let x = 0; x < W; x += T) s += `<rect x="${x+T*.04}" y="${y - T*.2}" width="${T*.92}" height="${T*.4}" fill="${a.dalle.pierre}" stroke="${a.dalle.joint}" stroke-width="${T*.05}"/>`;
  });
  const px = W * mise.x, py = H * mise.y;
  s += `<rect x="${px - mise.echelle*30}" y="${ciel - T*.25}" width="${mise.echelle*60}" height="${py - ciel + mise.echelle*10}" fill="${a.couches[2].tunnel}" opacity=".85"/>`;
  s += `<g transform="translate(${px},${py})">${tatou(mise.echelle)}</g>`;
  const nx = px + mise.echelle * 62, ny = py + mise.echelle * 8, r = mise.echelle * 19;
  s += `<circle cx="${nx}" cy="${ny}" r="${r*1.7}" fill="${a.or}" opacity=".25"/><g transform="translate(${nx},${ny}) rotate(-12)">${pepite(r)}</g>`;
  for (const [dx, dy, rr] of [[-1.6,-1.3,.45],[1.5,-1.1,.35],[1.3,1.4,.3],[-1.2,1.5,.25]]) s += eclat(nx + dx*r, ny + dy*r, rr*r);
  const t = mise.titre;
  for (const [ligne, j] of t.lignes.map((l, j) => [l, j]))
    s += `<text x="${W*t.x}" y="${H*t.y + j*t.taille*1.02}" font-family="DejaVu Sans, Arial, sans-serif" font-weight="900" font-size="${t.taille}" text-anchor="${t.ancre}" fill="#ffffff" stroke="#1a1410" stroke-width="${t.taille*.14}" paint-order="stroke" stroke-linejoin="round">${ligne}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${s}</svg>`;
}
const formats = [
  ['crazygames-paysage-1920x1080', 1920, 1080, { ciel:.2, tuile:64, x:.33, y:.6, echelle:7, titre:{ lignes:['TATOU','DIGS DEEP'], x:.95, y:.2, taille:150, ancre:'end' } }],
  ['crazygames-portrait-800x1200', 800, 1200, { ciel:.25, tuile:48, x:.32, y:.62, echelle:4.6, titre:{ lignes:['TATOU','DIGS DEEP'], x:.5, y:.1, taille:104, ancre:'middle' } }],
  ['crazygames-carre-800x800', 800, 800, { ciel:.28, tuile:44, x:.3, y:.66, echelle:3.6, titre:{ lignes:['TATOU DIGS DEEP'], x:.5, y:.13, taille:70, ancre:'middle' } }],
  ['itchio-couverture-630x500', 630, 500, { ciel:.28, tuile:34, x:.3, y:.66, echelle:2.4, titre:{ lignes:['TATOU DIGS DEEP'], x:.5, y:.13, taille:54, ancre:'middle' } }],
];
(async () => {
  const b = await chromium.launch();
  for (const [nom, W, H, mise] of formats) {
    const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    await p.setContent(`<html><body style="margin:0">${svg(W, H, mise)}</body></html>`);
    await p.screenshot({ path: `${sorties}/${nom}.png` });
    await p.close();
  }
  await b.close();
})();
