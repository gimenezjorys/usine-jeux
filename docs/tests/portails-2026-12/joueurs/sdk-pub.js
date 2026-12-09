// Faux SDK CrazyGames v3 : une pub = un écran noir plein écran de 8 s, sans bouton pour passer.
window.__cg = { appels: [], donnees: {}, journal: [] };
const t0 = performance.now();
const note = (n) => { window.__cg.appels.push(n); window.__cg.journal.push([Math.round((performance.now() - t0) / 1000), n]); };
window.CrazyGames = { SDK: {
  environment: "local",
  init: async () => {},
  game: { loadingStart: () => note("loadingStart"), loadingStop: () => note("loadingStop"), gameplayStart: () => note("gameplayStart"),
    gameplayStop: () => note("gameplayStop"), happytime: () => note("happytime"), settings: { muteAudio: false }, addSettingsChangeListener() {} },
  ad: {
    requestAd: (type, r) => {
      note("pub " + type);
      const voile = document.createElement("div");
      voile.id = "fausse-pub";
      voile.style.cssText = "position:fixed;inset:0;background:#111;color:#fff;font:bold 40px sans-serif;display:flex;align-items:center;justify-content:center;z-index:99999";
      voile.textContent = "PUB " + type;
      // Comme une vraie pub : le jeu en dessous ne reçoit aucun toucher.
      document.body.appendChild(voile);
      r.adStarted && r.adStarted();
      setTimeout(() => { voile.remove(); note("fin pub " + type); r.adFinished && r.adFinished(); }, 8000);
    },
    hasAdblock: async () => false,
  },
  data: { getItem: (c) => window.__cg.donnees[c] ?? null, setItem: (c, v) => { window.__cg.donnees[c] = String(v); } },
  user: { systemInfo: { countryCode: "FR", device: { type: "mobile" }, os: { name: "x" }, browser: { name: "Chrome" } } },
} };
