/* OLEA — découpage de la vidéo (20 s), fonction pure du temps t.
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
    archOpen: 3.0,     // l'arche s'ouvre au défilement, le mot devient logo
    caption: 5.4,
    toRooms: 5.9,
    next1: 8.2,
    next2: 9.1,
    open: 10.1,        // la photo en arche devient la page de la suite
    book: 13.0,        // panneau de réservation
    date1: 13.95,
    date2: 14.5,
    guest: 15.05,
    confirm: 15.6,
    curtain: 16.8,
    final: 17.62
  };

  const scroll = { y: 0 }, cs = { s: 1.06, x: 0, y: 0 };
  let tlScroll, tlCam, actions;

  function build() {
    const heroEnd = A.heroEnd(), roomsY = A.y('rooms');
    tlScroll = gsap.timeline({ paused: true })
      .set(scroll, { y: 0 }, 0)
      .to(scroll, { y: heroEnd, duration: CUES.caption - CUES.archOpen, ease: 'sine.inOut' }, CUES.archOpen)
      .to(scroll, { y: roomsY, duration: 7.5 - CUES.toRooms, ease: 'power3.inOut' }, CUES.toRooms);

    tlCam = gsap.timeline({ paused: true })
      .set(cs, { s: 1.06, x: 0, y: 0 }, 0)
      .to(cs, { s: 1.0, duration: 3.0, ease: 'power2.out' }, 0)
      .to(cs, { s: 1.025, duration: 2.4, ease: 'sine.inOut' }, CUES.archOpen)
      .to(cs, { s: 1.0, duration: 2.1, ease: 'sine.inOut' }, CUES.toRooms)
      .to(cs, { s: 1.02, x: -12, duration: CUES.open - 8.0, ease: 'sine.inOut' }, 8.0)
      .to(cs, { s: 1.0, x: 0, duration: 1.1, ease: 'silk' }, CUES.open)
      .to(cs, { s: 1.03, duration: CUES.book - 11.2, ease: 'sine.inOut' }, 11.2)
      .to(cs, { s: 1.0, duration: 0.9, ease: 'silk' }, CUES.book)
      .to(cs, { s: 1.02, x: -8, duration: CUES.curtain - 13.9, ease: 'sine.inOut' }, 13.9)
      .to(cs, { s: 1.06, x: 0, duration: CUES.final - CUES.curtain, ease: 'power2.in' }, CUES.curtain)
      .to(cs, { s: 1.0, duration: DURATION - CUES.final, ease: 'power3.out' }, CUES.final);

    actions = [
      [CUES.intro, () => A.playIntro()],
      [CUES.next1, () => A.goSlide(1)],
      [CUES.next2, () => A.goSlide(2)],
      [CUES.open, () => A.openRoom('suite-olivier', A.slideEl('suite-olivier'))],
      [CUES.book, () => A.openBook('suite-olivier')],
      [CUES.date1, () => A.pickDate(12)],
      [CUES.date2, () => A.pickDate(15)],
      [CUES.guest, () => A.guests(1)],
      [CUES.confirm, () => A.confirm()],
      [CUES.curtain, () => A.goTo('footer', { curtain: true })]
    ];
  }
  const scrollActive = t => t >= CUES.archOpen && t < CUES.open;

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
      W = frame.contentWindow; A = W.OLEA;
      await A.ready; await W.document.fonts.ready;
      base = W.gsap.globalTimeline.time() + 0.02;
      A.tick(base); build();
      res({ duration: DURATION, cues: CUES });
    };
    if (frame.contentWindow && frame.contentWindow.OLEA) go(); else frame.addEventListener('load', go);
  });
})();
