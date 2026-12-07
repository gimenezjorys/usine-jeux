/* Réalisation : le découpage de la vidéo, fonction pure du temps t (secondes).
   - les ACTIONS appellent l'API du site (les mêmes fonctions que les clics) ;
   - le DÉFILEMENT et la CAMÉRA sont des timelines GSAP en pause, positionnées à t ;
   - l'horloge GSAP du site est avancée à la main : chaque image est exacte, aucune image perdue. */
(() => {
  gsap.registerPlugin(CustomEase);
  CustomEase.create('silk', '0.76,0,0.18,1');
  CustomEase.create('glide', '0.45,0,0.15,1');

  const DURATION = 15;
  const frame = document.getElementById('site');
  const cam = document.getElementById('cam');
  let W, A, base = 0, last = -1, fired = new Set();

  // Les temps forts, partagés avec la bande-son (audio/build_audio.py lit cues.json)
  const CUES = {
    intro: 0.0,         // le mot ATELIER, la fenêtre s'ouvre
    heroTitle: 1.62,    // le titre se lève
    toCollection: 3.0,  // départ du défilement
    horizontal: 4.55,   // la collection glisse à l'horizontale
    hover: 6.7,         // survol de Villa Solenne
    open: 7.5,          // clic : la photo s'agrandit
    property: 8.6,      // page du bien
    scrollProp: 9.65,   // descente vers les chiffres
    curtain: 11.2,      // rideau
    final: 12.0         // composition finale
  };

  const scroll = { y: 0 }, pscroll = { y: 0 }, camState = { s: 1.07, x: 0, y: 0 };
  let tlScroll, tlProp, tlCam, actions;

  function build() {
    const collectionY = A.hTrigger.start;
    const villaY = A.scrollYForCard('villa-solenne', 0.5);

    tlScroll = gsap.timeline({ paused: true })
      .set(scroll, { y: 0 }, 0)
      .to(scroll, { y: collectionY, duration: CUES.horizontal - 0.25 - CUES.toCollection, ease: 'power3.inOut' }, CUES.toCollection)
      .to(scroll, { y: villaY, duration: CUES.hover + 0.05 - CUES.horizontal, ease: 'glide' }, CUES.horizontal);

    tlProp = gsap.timeline({ paused: true })
      .set(pscroll, { y: 0 }, 0)
      .to(pscroll, { y: 780, duration: 1.4, ease: 'power3.inOut' }, CUES.scrollProp);

    tlCam = gsap.timeline({ paused: true })
      .set(camState, { s: 1.07, x: 0, y: 0 }, 0)
      .to(camState, { s: 1.0, duration: 3.0, ease: 'power2.out' }, 0)
      .to(camState, { s: 1.025, x: -10, y: 0, duration: CUES.open - CUES.toCollection, ease: 'sine.inOut' }, CUES.toCollection)
      .to(camState, { s: 1.0, x: 0, y: 0, duration: CUES.property - CUES.open, ease: 'silk' }, CUES.open)
      .to(camState, { s: 1.03, x: 0, y: 0, duration: CUES.curtain - CUES.property, ease: 'sine.inOut' }, CUES.property)
      .to(camState, { s: 1.07, duration: CUES.final - CUES.curtain, ease: 'power2.in' }, CUES.curtain)
      .to(camState, { s: 1.0, x: 0, y: 0, duration: DURATION - CUES.final, ease: 'power3.out' }, CUES.final);

    actions = [
      [CUES.intro, () => A.playIntro()],
      [CUES.hover, () => A.hoverCard(A.cardEl('villa-solenne'), true)],
      [CUES.open, () => A.openProperty('villa-solenne', A.cardEl('villa-solenne'))],
      [CUES.curtain, () => A.goTo('footer', { curtain: true })]
    ];
  }

  // Le défilement est piloté seulement dans ses fenêtres ; ailleurs, le site décide (rideau, etc.)
  const scrollActive = t => t >= CUES.toCollection && t < CUES.open;
  const propActive = t => t >= CUES.scrollProp && t < CUES.curtain + 0.75;

  window.renderAt = function (t) {
    if (t < last) throw new Error('le temps ne recule pas');
    last = t;
    for (const [at, fn] of actions) if (t >= at && !fired.has(at)) { fired.add(at); fn(); }
    tlScroll.seek(t); tlProp.seek(t); tlCam.seek(t);
    if (scrollActive(t)) W.scrollTo(0, Math.round(scroll.y * 2) / 2);
    if (propActive(t) && A.property.classList.contains('is-open')) A.property.scrollTop = pscroll.y;
    A.tick(base + t);
    cam.style.transform = `translate3d(${camState.x}px, ${camState.y}px, 0) scale(${camState.s})`;
    return t;
  };

  window.directorReady = new Promise(res => {
    const go = async () => {
      W = frame.contentWindow; A = W.ATELIER;
      await A.ready;
      await W.document.fonts.ready;
      base = W.gsap.globalTimeline.time() + 0.02;
      A.tick(base);
      build();
      res({ duration: DURATION, cues: CUES });
    };
    if (frame.contentWindow && frame.contentWindow.ATELIER) go(); else frame.addEventListener('load', go);
  });
})();
