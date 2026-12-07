/* BRAISE — découpage de la vidéo (20 s), fonction pure du temps t.
   Actions = l'API du site (mêmes fonctions que les clics) ; défilement et caméra = timelines GSAP en pause. */
(() => {
  gsap.registerPlugin(CustomEase);
  CustomEase.create('silk', '0.76,0,0.18,1');
  CustomEase.create('glide', '0.45,0,0.15,1');

  const DURATION = 20;
  const frame = document.getElementById('site');
  const cam = document.getElementById('cam');
  let W, A, base = 0, last = -1;
  const fired = new Set();

  // Temps forts, partagés avec audio/build_audio.py
  const CUES = {
    intro: 0.0,
    toStatement: 3.1,  // on descend : le manifeste s'allume mot à mot
    toMenu: 4.9,
    hover1: 6.85,      // l'image flottante apparaît sur une ligne du menu
    hover2: 7.9,
    open: 9.0,         // l'image devient le panneau de la page du plat
    res: 12.0,         // réservation
    guests: 12.85,
    day: 13.4,
    time: 13.95,
    confirm: 14.6,
    curtain: 16.85,    // rideau de braise
    final: 17.63
  };

  const scroll = { y: 0 }, cs = { s: 1.06, x: 0, y: 0 };
  let tlScroll, tlCam, actions;

  function build() {
    const st = A.y('menu') - 0.9 * W.innerHeight, menuY = A.y('menu');
    tlScroll = gsap.timeline({ paused: true })
      .set(scroll, { y: 0 }, 0)
      .to(scroll, { y: st, duration: CUES.toMenu - 0.15 - CUES.toStatement, ease: 'power2.inOut' }, CUES.toStatement)
      .to(scroll, { y: menuY, duration: 1.55, ease: 'power3.inOut' }, CUES.toMenu);

    tlCam = gsap.timeline({ paused: true })
      .set(cs, { s: 1.06, x: 0, y: 0 }, 0)
      .to(cs, { s: 1.0, duration: 3.1, ease: 'power2.out' }, 0)
      .to(cs, { s: 1.03, duration: 1.7, ease: 'sine.inOut' }, CUES.toStatement)
      .to(cs, { s: 1.0, duration: 1.6, ease: 'sine.inOut' }, CUES.toMenu)
      .to(cs, { s: 1.025, x: -14, duration: CUES.open - 6.6, ease: 'sine.inOut' }, 6.6)
      .to(cs, { s: 1.0, x: 0, duration: 1.1, ease: 'silk' }, CUES.open)
      .to(cs, { s: 1.03, duration: CUES.res - 10.2, ease: 'sine.inOut' }, 10.2)
      .to(cs, { s: 1.0, duration: 0.9, ease: 'silk' }, CUES.res)
      .to(cs, { s: 1.02, x: 10, duration: CUES.curtain - 13.0, ease: 'sine.inOut' }, 13.0)
      .to(cs, { s: 1.06, x: 0, duration: CUES.final - CUES.curtain, ease: 'power2.in' }, CUES.curtain)
      .to(cs, { s: 1.0, duration: DURATION - CUES.final, ease: 'power3.out' }, CUES.final);

    actions = [
      [CUES.intro, () => A.playIntro()],
      [CUES.hover1, () => A.hoverCourse(1)],
      [CUES.hover2, () => A.hoverCourse(5)],
      [CUES.open, () => A.openCourse(5)],
      [CUES.res, () => A.openRes()],
      [CUES.guests, () => A.pickGuests(4)],
      [CUES.day, () => A.pickDay(2)],
      [CUES.time, () => A.pickTime('20:30')],
      [CUES.confirm, () => A.confirmRes()],
      [CUES.curtain, () => A.goTo('footer', { curtain: true })]
    ];
  }
  const scrollActive = t => t >= CUES.toStatement && t < CUES.open;

  window.renderAt = function (t) {
    if (t < last) throw new Error('le temps ne recule pas');
    last = t;
    for (const [at, fn] of actions) if (t >= at && !fired.has(at)) { fired.add(at); fn(); }
    tlScroll.seek(t); tlCam.seek(t);
    if (scrollActive(t)) W.scrollTo(0, Math.round(scroll.y * 2) / 2);
    A.tick(base + t);
    cam.style.transform = `translate3d(${cs.x}px, ${cs.y}px, 0) scale(${cs.s})`;
    return t;
  };

  window.directorReady = new Promise(res => {
    const go = async () => {
      W = frame.contentWindow; A = W.BRAISE;
      await A.ready; await W.document.fonts.ready;
      base = W.gsap.globalTimeline.time() + 0.02;
      A.tick(base); build();
      res({ duration: DURATION, cues: CUES });
    };
    if (frame.contentWindow && frame.contentWindow.BRAISE) go(); else frame.addEventListener('load', go);
  });
})();
