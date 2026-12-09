// La page « Où partent les joueurs » (adresse du serveur, sans rien après) : un onglet par jeu, l'entonnoir de ses
// étapes (combien de joueurs atteignent chacune, combien partent juste avant, en combien de temps de jeu) et les
// nouveaux joueurs par jour. Lecture seule : rien ici ne dit qui joue.
export function page(): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Où partent les joueurs</title>
<style>
  body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; margin: 0; background: #f6f3ea; color: #2b2418; }
  main { max-width: 860px; margin: 0 auto; padding: 16px; }
  h1 { font-size: 22px; margin: 4px 0 12px; }
  .onglets, .filtres { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
  button, select { font: inherit; padding: 8px 14px; border-radius: 10px; border: 2px solid #6b4a2b; background: #fffbe8; color: #3b2a1a; cursor: pointer; }
  button.choisi { background: #6b4a2b; color: #fffbe8; }
  .resume { margin: 8px 0 14px; font-size: 15px; }
  table { width: 100%; border-collapse: collapse; background: #fffdf5; border-radius: 12px; overflow: hidden; }
  th, td { padding: 8px 10px; text-align: left; font-size: 14px; border-bottom: 1px solid #eadfc8; vertical-align: middle; }
  th { background: #efe4cc; font-weight: 600; }
  .barre { height: 8px; border-radius: 4px; background: #8bc34a; min-width: 2px; margin-top: 5px; }
  .perte { color: #b23b1e; font-weight: 600; }
  .pire { background: #ffe5dc; }
  .pire td:first-child::after { content: "  ← le plus gros départ"; color: #b23b1e; font-weight: 600; }
  .nombre { white-space: nowrap; text-align: right; }
  .jours { display: flex; align-items: flex-end; gap: 3px; height: 80px; margin: 6px 0 4px; }
  .jours div { flex: 1; max-width: 40px; background: #6b4a2b; border-radius: 3px 3px 0 0; min-height: 2px; }
  .aide { font-size: 13px; color: #6b5a44; margin-top: 16px; line-height: 1.5; }
  .vide { padding: 20px; background: #fffdf5; border-radius: 12px; }
</style>
</head>
<body>
<main>
  <h1>Où partent les joueurs</h1>
  <div class="onglets" id="onglets"></div>
  <div class="filtres">
    <select id="portail"><option value="">Tous les portails</option><option value="itch">itch.io</option><option value="playgama">Playgama</option><option value="crazygames">CrazyGames</option></select>
    <select id="jours"><option value="0">Depuis le début</option><option value="30">30 derniers jours</option><option value="7">7 derniers jours</option><option value="1">Aujourd'hui</option></select>
    <button id="relire" type="button">Relire</button>
  </div>
  <div class="resume" id="resume"></div>
  <div id="contenu"></div>
  <div id="parJour"></div>
  <p class="aide">Chaque ligne est une étape du jeu. <b>Joueurs</b> : combien l'ont atteinte (une fois par joueur).
  <b>Partis avant</b> : la part des joueurs de la ligne du dessus qui ne sont jamais arrivés là ; la ligne en rouge est le plus gros départ, c'est là qu'il faut améliorer le jeu.
  <b>Temps de jeu</b> : la moitié des joueurs l'ont atteinte avant ce temps (temps de jeu cumulé, pubs et onglet caché exclus).
  Rien n'est gardé de qui joue : seulement des compteurs.</p>
</main>
<script>
const NOMS = { tatou: "Tatou", zou: "Zou", marlo: "Marlo", brosso: "Brosso", exemple: "Exemple" };
function nomEtape(j) {
  const fixes = {
    ouvert: "Ouvre le jeu", affiche: "Le jeu s'affiche (chargement fini)", partie: "Entre en jeu (après l'écran titre)",
    vente: "Première vente", amelioration: "Première amélioration", "sac-plein": "Sac plein pour la 1re fois",
    hybride: "Premier hybride", fin: "Finit le jeu (tout est ouvert)", renaissance: "Première renaissance",
  };
  if (fixes[j]) return fixes[j];
  let m;
  if ((m = /^tuto-(\\d+)$/.exec(j))) return "Tutoriel : étape " + m[1] + " réussie";
  if ((m = /^jeu-(\\d+)min$/.exec(j))) return "A joué " + m[1] + " min";
  if ((m = /^session-(\\d+)$/.exec(j))) return "Revient jouer (" + m[1] + "e fois)";
  if ((m = /^couche-(\\d+)$/.exec(j))) return "Ouvre la couche " + m[1];
  if ((m = /^jardin-(\\d+)$/.exec(j))) return "Ouvre le jardin " + m[1];
  if ((m = /^eau-(.+)$/.exec(j))) return "Ouvre l'eau : " + m[1];
  return j;
}
function duree(s) {
  if (s === null || s === undefined) return "";
  if (s >= 10000000) return "plus de 24 h";
  if (s < 60) return "≤ " + s + " s";
  if (s < 3600) return "≤ " + Math.round(s / 60) + " min";
  const h = Math.floor(s / 3600), min = Math.round((s % 3600) / 60);
  return "≤ " + h + " h" + (min ? " " + String(min).padStart(2, "0") : "");
}
const pc = (x) => Math.round(x * 100) + " %";
const vue = { jeu: "" };
const el = (id) => document.getElementById(id);
function cellule(tr, texte, classe) { const td = document.createElement("td"); td.textContent = texte; if (classe) td.className = classe; tr.appendChild(td); return td; }

async function lire() {
  const q = new URLSearchParams({ jeu: vue.jeu, portail: el("portail").value, jours: el("jours").value });
  const r = await fetch("tableau?" + q).then((x) => x.json()).catch(() => null);
  if (!r) { el("contenu").innerHTML = '<div class="vide">Le serveur ne répond pas. Réessaie dans un moment.</div>'; return; }
  const totaux = {};
  for (const l of r.jeux) totaux[l.jeu] = (totaux[l.jeu] || 0) + Number(l.joueurs);
  const jeux = Object.keys(totaux).sort((a, b) => totaux[b] - totaux[a]);
  if (!vue.jeu && jeux.length) { vue.jeu = jeux[0]; return lire(); }
  el("onglets").replaceChildren(...jeux.map((j) => {
    const b = document.createElement("button");
    b.textContent = (NOMS[j] || j) + " (" + totaux[j] + ")";
    if (j === vue.jeu) b.className = "choisi";
    b.onclick = () => { vue.jeu = j; lire(); };
    return b;
  }));
  if (!r.etapes.length) {
    el("resume").textContent = "";
    el("contenu").innerHTML = '<div class="vide">Pas encore de joueur compté. Les chiffres arrivent dès que quelqu\\'un joue à un jeu en ligne (itch.io, Playgama…).</div>';
    el("parJour").replaceChildren();
    return;
  }
  const ouvert = r.etapes.find((e) => e.jalon === "ouvert");
  el("resume").textContent = (ouvert ? ouvert.joueurs : r.etapes[0].joueurs) + " joueurs ont ouvert " + (NOMS[vue.jeu] || vue.jeu) + ".";
  let pire = -1, pirePerte = 0;
  r.etapes.forEach((e, i) => { if (i > 0 && e.perte > pirePerte) { pire = i; pirePerte = e.perte; } });
  const table = document.createElement("table");
  table.innerHTML = "<tr><th>Étape</th><th class='nombre'>Joueurs</th><th class='nombre'>Partis avant</th><th class='nombre'>Temps de jeu</th></tr>";
  r.etapes.forEach((e, i) => {
    const tr = document.createElement("tr");
    if (i === pire && pirePerte >= 0.1) tr.className = "pire";
    const barre = document.createElement("div"); barre.className = "barre"; barre.style.width = Math.max(1, e.part * 100) + "%";
    cellule(tr, nomEtape(e.jalon)).appendChild(barre);
    cellule(tr, e.joueurs + " (" + pc(e.part) + ")", "nombre");
    cellule(tr, i === 0 ? "" : pc(e.perte), "nombre" + (e.perte >= 0.2 ? " perte" : ""));
    cellule(tr, duree(e.medianeSecondes), "nombre");
    table.appendChild(tr);
  });
  el("contenu").replaceChildren(table);
  const max = Math.max(1, ...r.parJour.map((d) => Number(d.n)));
  const titre = document.createElement("h3"); titre.textContent = "Nouveaux joueurs par jour";
  const barres = document.createElement("div"); barres.className = "jours";
  for (const d of r.parJour) { const b = document.createElement("div"); b.style.height = (Number(d.n) / max) * 100 + "%"; b.title = d.jour + " : " + d.n; barres.appendChild(b); }
  el("parJour").replaceChildren(titre, barres);
}
el("portail").onchange = lire; el("jours").onchange = lire; el("relire").onclick = lire;
lire();
</script>
</body>
</html>`;
}
