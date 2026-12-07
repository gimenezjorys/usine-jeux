/* ATELIER — site.js
   Toutes les animations passent par GSAP (aucune transition CSS dans le mode capture),
   ce qui permet à la vidéo de piloter l'horloge image par image : ?capture */
(() => {
  'use strict';

  const D = window.ATELIER_DATA;
  const CAPTURE = new URLSearchParams(location.search).has('capture');
  const root = document.documentElement;

  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, CustomEase, SplitText);
  if (CAPTURE) {
    gsap.ticker.remove(gsap.updateRoot);   // l'horloge est avancée par la vidéo
    root.classList.add('capture');
  }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  CustomEase.create('silk', '0.76,0,0.18,1');     // entrée-sortie, lente aux extrémités
  CustomEase.create('reveal', '0.16,1,0.3,1');    // sortie longue, façon expo
  CustomEase.create('soft', '0.33,0,0.12,1');

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const PAPER = '#EEEAE3', INK = '#15130F';
  const isDesktop = () => window.matchMedia('(min-width: 861px)').matches;
  const fmt = (n, dec = 0) => Number(n).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });

  const header = $('.header');
  const home = $('#home');
  const prop = $('#property');
  const curtain = $('.curtain');
  const track = $('.collection__track');
  gsap.set(curtain, { y: 0, yPercent: 100, visibility: 'visible' });
  gsap.set('.pill__fill', { y: 0, yPercent: 101, visibility: 'visible' });

  const state = { propertyOpen: false, busy: false, current: null, propTriggers: [], hTween: null, hTrigger: null, theme: 'dark', introDone: false };

  /* ---------------------------------------------------------------- cartes */
  function cardHTML(r) {
    return `
      <article class="card card--${r.size}" data-slug="${r.slug}" tabindex="0" role="link" aria-label="${r.name}, ${r.place}">
        <div class="card__media">
          <img src="${D.photo(r.image)}" alt="${r.name}, ${r.place}">
          <span class="card__tag">${r.country}</span>
          <span class="card__view">View<br>residence</span>
        </div>
        <div class="card__meta">
          <span class="card__idx">${r.index}</span>
          <h3 class="card__name">${r.name}</h3>
          <span class="card__place">${r.place}</span>
          <span class="card__line"><i></i></span>
          <div class="card__specs"><span><b>${r.bedrooms}</b> Bedrooms</span><span><b>${fmt(r.surface)}</b> m²</span><span><b>${r.price}</b></span></div>
        </div>
      </article>`;
  }
  const end = $('.collection__end');
  end.insertAdjacentHTML('beforebegin', D.residences.map(cardHTML).join(''));
  const select = $('select[name="residence"]');
  D.residences.forEach(r => select.insertAdjacentHTML('beforeend', `<option value="${r.slug}">${r.name} — ${r.place}</option>`));
  const cardEl = slug => $(`.card[data-slug="${slug}"]`);

  /* ---------------------------------------------------------------- en-tête */
  function setHeader(theme, immediate) {
    if (theme === state.theme && !immediate) return;
    state.theme = theme;
    gsap.to(header, {
      '--hdr': theme === 'dark' ? PAPER : INK,
      '--hdr-line': theme === 'dark' ? 'rgba(238,234,227,0.4)' : 'rgba(21,19,15,0.25)',
      duration: immediate ? 0 : 0.6, ease: 'power2.out', overwrite: true
    });
  }
  function themeAtHeader() {
    const y = 48;
    const s = $$('[data-theme]', home).find(el => { const b = el.getBoundingClientRect(); return b.top <= y && b.bottom > y; });
    return s ? s.dataset.theme : 'light';
  }

  /* ---------------------------------------------------------------- découpes typo */
  function splitLines(el) {
    return SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln' });
  }

  /* ---------------------------------------------------------------- intro */
  const heroSplit = { lines: [] };
  function prepareIntro() {
    const s = splitLines($('.hero__title'));
    heroSplit.lines = s.lines;
    gsap.set('.hero', { backgroundColor: PAPER });
    gsap.set('.hero__media', { clipPath: 'inset(50% 50% 50% 50%)' });
    gsap.set('.hero__img', { scale: 1.34 });
    gsap.set(['.hero__shade', '.hero__frame'], { opacity: 0 });
    gsap.set('.intro__word span', { opacity: 0, yPercent: 60 });
    gsap.set('.intro__sig', { opacity: 0 });
    gsap.set(s.lines, { yPercent: 108 });
    gsap.set('.hero .reveal-up', { opacity: 0, y: 26 });
    gsap.set([...header.children], { opacity: 0, y: -14 });
    gsap.set('.hero__frame i', { scaleX: 0, transformOrigin: 'left center' });
  }

  function playIntro() {
    const word = $('.intro__word');
    const tl = gsap.timeline({ defaults: { ease: 'reveal' }, onComplete: () => {
      root.classList.add('intro-done'); root.classList.remove('is-locked'); state.introDone = true;
    } });
    tl.to('.intro__word span', { opacity: 1, yPercent: 0, duration: 0.9, stagger: 0.05 }, 0.05)
      .to('.intro__sig', { opacity: 1, duration: 0.6, ease: 'power2.out' }, 0.3)
      .to('.intro__sig', { opacity: 0, duration: 0.35, ease: 'power2.in' }, 0.78)
      // la fenêtre photographique s'ouvre derrière le mot
      .fromTo('.hero__media', { clipPath: 'inset(50% 50% 50% 50%)' }, { clipPath: 'inset(40% 35.5% 40% 35.5%)', duration: 0.62, ease: 'silk', immediateRender: false }, 0.5)
      .to(word, { color: PAPER, duration: 0.4, ease: 'power1.out' }, 0.62)
      .fromTo('.hero__media', { clipPath: 'inset(40% 35.5% 40% 35.5%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'silk', immediateRender: false }, 1.02)
      .to('.hero__img', { scale: 1.1, duration: 2.6, ease: 'soft' }, 0.5)
      .to('.hero__shade', { opacity: 1, duration: 1.2, ease: 'power1.out' }, 1.1);

    // le mot rejoint le logo de l'en-tête (FLIP)
    tl.add(() => {
      const from = word.getBoundingClientRect();
      const to = $('.logo__word').getBoundingClientRect();
      const sc = to.height / from.height;
      gsap.to(word, {
        x: (to.left + to.width / 2) - (from.left + from.width / 2),
        y: (to.top + to.height / 2) - (from.top + from.height / 2),
        scale: sc, duration: 1.05, ease: 'silk'
      });
    }, 1.08);
    tl.to('.logo', { opacity: 1, y: 0, duration: 0.01 }, 2.12)
      .set(word, { opacity: 0 }, 2.13)
      .to([...header.children].filter(c => !c.classList.contains('logo')), { opacity: 1, y: 0, duration: 0.9, stagger: 0.06 }, 1.72)
      .to(heroSplit.lines, { yPercent: 0, duration: 1.25, stagger: 0.11 }, 1.62)
      .to('.hero__frame', { opacity: 1, duration: 0.01 }, 1.5)
      .to('.hero__frame i', { scaleX: 1, duration: 1.4, ease: 'silk', stagger: 0.1 }, 1.5)
      .to('.hero .reveal-up', { opacity: 1, y: 0, duration: 1.0, stagger: 0.07 }, 1.85);
    return tl;
  }

  /* ---------------------------------------------------------------- hero au défilement */
  function heroScroll() {
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: CAPTURE ? true : 0.6 } })
      .to('.hero__media', { yPercent: 22, ease: 'none' }, 0)
      .to('.hero__content', { yPercent: -38, ease: 'none' }, 0)
      .to(['.hero__aside', '.hero__meta', '.hero__scroll'], { y: -90, opacity: 0, ease: 'none' }, 0)
      .to('.hero__shade', { opacity: 1.0, ease: 'none' }, 0);
  }

  /* ---------------------------------------------------------------- collection horizontale */
  function revealCard(card, delay = 0) {
    const tl = gsap.timeline({ delay, defaults: { ease: 'reveal' } });
    const media = $('.card__media', card), img = $('img', media);
    tl.fromTo(media, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.35, ease: 'silk' }, 0)
      .fromTo(img, { scale: 1.42 }, { scale: 1.14, duration: 1.9 }, 0)
      .fromTo($$('.card__idx, .card__name, .card__place', card), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 1.0, stagger: 0.06 }, 0.42)
      .fromTo($('.card__line i', card), { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'silk' }, 0.5)
      .fromTo($('.card__specs', card), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.9 }, 0.68)
      .fromTo($('.card__tag', card), { opacity: 0 }, { opacity: 1, duration: 0.8 }, 0.9);
    return tl;
  }
  function prepCard(card) {
    gsap.set($('.card__media', card), { clipPath: 'inset(0% 100% 0% 0%)' });
    gsap.set($$('.card__idx, .card__name, .card__place, .card__specs, .card__tag', card), { opacity: 0 });
    gsap.set($('.card__line i', card), { scaleX: 0 });
  }

  function collection() {
    const cards = $$('.card');
    cards.forEach(c => {
      const line = $('.card__line i', c);
      Object.assign(line.style, { position: 'absolute', inset: '0', background: INK, transformOrigin: 'left' });
      bindHover(c);
      c.addEventListener('click', () => openProperty(c.dataset.slug, c));
      c.addEventListener('keydown', e => { if (e.key === 'Enter') openProperty(c.dataset.slug, c); });
    });
    const head = $('.collection__head');
    const headSplit = splitLines($('.display', head));

    ScrollTrigger.matchMedia({
      '(min-width: 861px)': () => {
        const dist = () => track.scrollWidth - window.innerWidth;
        state.hTween = gsap.to(track, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: {
            trigger: '.collection', start: 'top top', end: () => '+=' + dist(),
            pin: true, scrub: CAPTURE ? true : 0.9, invalidateOnRefresh: true
          }
        });
        state.hTrigger = state.hTween.scrollTrigger;
        gsap.to('.collection__progress span', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.collection', start: 'top top', end: () => '+=' + dist(), scrub: true } });

        // en-tête de section + premières cartes : à l'arrivée de la section
        gsap.set(headSplit.lines, { yPercent: 108 });
        gsap.set($$('.label, .collection__intro, .collection__count', head), { opacity: 0, y: 20 });
        const visible = cards.filter(c => c.offsetLeft < window.innerWidth * 0.94);
        const later = cards.filter(c => !visible.includes(c));
        cards.forEach(prepCard);
        ScrollTrigger.create({
          trigger: '.collection', start: 'top 62%', once: true,
          onEnter: () => {
            gsap.to(headSplit.lines, { yPercent: 0, duration: 1.2, stagger: 0.1, ease: 'reveal' });
            gsap.to($$('.label, .collection__intro, .collection__count', head), { opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: 'reveal', delay: 0.15 });
            visible.forEach((c, i) => revealCard(c, 0.18 + i * 0.16));
          }
        });
        later.forEach(c => {
          ScrollTrigger.create({ trigger: c, containerAnimation: state.hTween, start: 'left 90%', once: true, onEnter: () => revealCard(c) });
        });
        // parallaxe des photos dans leur cadre pendant le déplacement horizontal
        cards.forEach(c => {
          gsap.fromTo($('img', c), { xPercent: -5 }, {
            xPercent: 5, ease: 'none',
            scrollTrigger: { trigger: c, containerAnimation: state.hTween, start: 'left right', end: 'right left', scrub: true }
          });
        });
        gsap.fromTo('.collection__end', { opacity: 0, x: 60 }, { opacity: 1, x: 0, ease: 'none', scrollTrigger: { trigger: '.collection__end', containerAnimation: state.hTween, start: 'left right', end: 'left 70%', scrub: true } });
        return () => { state.hTween = null; state.hTrigger = null; };
      },
      '(max-width: 860px)': () => {
        cards.forEach(c => {
          prepCard(c);
          ScrollTrigger.create({ trigger: c, start: 'top 85%', once: true, onEnter: () => revealCard(c) });
        });
      }
    });
  }

  /* survol d'une carte : la photo respire, la pastille « View » apparaît */
  function hoverCard(card, on) {
    const img = $('.card__media img', card);
    gsap.to(img, { scale: on ? 1.22 : 1.14, duration: 1.2, ease: 'reveal', overwrite: 'auto' });
    gsap.to($('.card__view', card), { scale: on ? 1 : 0, duration: on ? 0.9 : 0.5, ease: on ? 'reveal' : 'power3.in', overwrite: 'auto' });
    gsap.to($('.card__name', card), { x: on ? 12 : 0, duration: 0.9, ease: 'reveal', overwrite: 'auto' });
    const line = $('.card__line i', card);
    gsap.to(line, { backgroundColor: on ? '#9B5B3D' : INK, duration: 0.6, overwrite: 'auto' });
  }
  function bindHover(card) {
    card.addEventListener('mouseenter', () => hoverCard(card, true));
    card.addEventListener('mouseleave', () => hoverCard(card, false));
  }

  /* ---------------------------------------------------------------- sections suivantes */
  function sections() {
    // titres en lignes masquées
    $$('[data-split]').forEach(el => {
      if (el.closest('.hero') || el.closest('.collection')) return;
      const s = splitLines(el);
      gsap.set(s.lines, { yPercent: 108 });
      ScrollTrigger.create({ trigger: el, start: 'top 82%', once: true, onEnter: () => gsap.to(s.lines, { yPercent: 0, duration: 1.25, stagger: 0.1, ease: 'reveal' }) });
    });
    // labels
    $$('.statement .label, .interiors .label, .contact .label').forEach(el => {
      gsap.from(el, { opacity: 0, y: 14, duration: 0.9, ease: 'reveal', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
    // texte manifeste : les mots s'allument au fil du défilement
    const st = SplitText.create('[data-words]', { type: 'words', wordsClass: 'w' });
    gsap.fromTo(st.words, { opacity: 0.14 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: '.statement__text', start: 'top 78%', end: 'bottom 45%', scrub: true } });
    // masques photo + parallaxe interne
    $$('.statement__fig, .mosaic figure').forEach(fig => {
      const img = $('img', fig);
      gsap.fromTo(fig, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'silk', scrollTrigger: { trigger: fig, start: 'top 90%', once: true } });
      gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    // colonnes de la mosaïque à des vitesses différentes : profondeur
    if (isDesktop()) $$('.mosaic__col').forEach(col => {
      gsap.fromTo(col, { yPercent: 0 }, { yPercent: -parseFloat(col.dataset.speed), ease: 'none', scrollTrigger: { trigger: '.mosaic', start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    // chiffres
    $$('.figure').forEach((f, i) => {
      const n = $('[data-count]', f) || $('.figure__num', f);
      const target = parseFloat(n.dataset.count), dec = +(n.dataset.decimals || 0);
      const o = { v: target > 1000 ? target - 60 : 0 };
      ScrollTrigger.create({ trigger: f, start: 'top 88%', once: true, onEnter: () => {
        gsap.from(f, { opacity: 0, y: 30, duration: 1, delay: i * 0.08, ease: 'reveal' });
        gsap.to(o, { v: target, duration: 1.6, delay: i * 0.08, ease: 'reveal', onUpdate: () => { n.textContent = dec ? o.v.toFixed(dec) : String(Math.round(o.v)); } });
      } });
    });
    // contact
    gsap.from('.offices li, .form > *', { opacity: 0, y: 24, duration: 1, stagger: 0.06, ease: 'reveal', scrollTrigger: { trigger: '.contact', start: 'top 70%', once: true } });

    // pied de page : le grand mot se lève
    gsap.set('.footer__word span', { yPercent: 104 });
    gsap.set(['.footer__top', '.footer__bottom'], { opacity: 0, y: 24 });
    ScrollTrigger.create({ trigger: '.footer', start: 'top 55%', once: true, onEnter: () => footerReveal(0.3) });

    // thème de l'en-tête selon la section dessous
    $$('[data-theme]', home).forEach(s => {
      ScrollTrigger.create({ trigger: s, start: 'top 48px', end: 'bottom 48px', onToggle: self => { if (self.isActive && !state.propertyOpen && state.introDone) setHeader(s.dataset.theme); } });
    });
  }
  let footerDone = false;
  function footerReveal(delay) {
    if (footerDone) return; footerDone = true;
    const tl = gsap.timeline({ delay, defaults: { ease: 'reveal' } });
    tl.to('.footer__word span', { yPercent: 0, duration: 1.5, stagger: 0.055 }, 0)
      .to('.footer__top', { opacity: 1, y: 0, duration: 1.1 }, 0.35)
      .to('.footer__bottom', { opacity: 1, y: 0, duration: 1.1 }, 0.55);
    return tl;
  }

  /* ---------------------------------------------------------------- page d'un bien */
  function propertyHTML(r) {
    const i = D.residences.indexOf(r), next = D.residences[(i + 1) % D.residences.length];
    const spec = (num, unit, label, dec) => `<div class="p-spec"><span class="p-spec__num"><span data-count="${num}" data-decimals="${dec || 0}">${typeof num === 'number' && !(num >= 1900 && num <= 2100) ? fmt(num) : num}</span>${unit ? `<small>${unit}</small>` : ''}</span><span class="p-spec__label">${label}</span></div>`;
    const featureNum = parseFloat(r.feature), featureUnit = r.feature.replace(/[0-9.,\s]/g, '');
    return `
      <section class="p-hero">
        <div class="p-hero__media"><img src="${D.photo(r.image)}" alt="${r.name}, ${r.place}"></div>
        <div class="p-hero__shade"></div>
        <a class="p-back" href="#/" data-back><i class="arrow" aria-hidden="true"></i><span>The Collection</span></a>
        <span class="p-ref">Ref. ${r.ref} — Residence ${r.index} / 05</span>
        <div class="p-hero__bottom">
          <div>
            <p class="p-kicker"><span>${r.place}</span><span class="sep"></span><span>${r.country}</span></p>
            <h1 class="p-title">${r.name}</h1>
          </div>
          <div class="p-price"><span>Offered at</span><strong>${r.price}</strong></div>
        </div>
      </section>
      <div class="p-specs">
        ${spec(r.surface, 'm²', 'Living area')}
        ${spec(r.bedrooms, '', 'Bedrooms')}
        ${spec(r.bathrooms, '', 'Bathrooms')}
        ${spec(r.grounds, 'm²', 'Grounds')}
        ${spec(r.year, '', 'Completed')}
        ${spec(featureNum, featureUnit, r.featureLabel)}
      </div>
      <div class="p-rule"></div>
      <section class="p-body">
        <p class="label"><span>(i)</span> The Residence</p>
        <div>
          <p class="p-lead">${r.lead}</p>
          <p class="p-text">Designed by ${r.architect}, ${r.name} was conceived around a single idea: that light should be the first material of a house. Volumes are kept deliberately few, openings are placed to frame the landscape rather than to display it, and every surface — stone, timber, lime — is left to age with the seasons. The residence is offered fully furnished by its architect, with gardens maintained by the original landscape studio. Viewings are arranged privately, in the presence of the partner who represents the house.</p>
        </div>
        <ul class="p-details">
          <li><span>Architect</span><span>${r.architect}</span></li>
          <li><span>Completed</span><span>${r.year}</span></li>
          <li><span>Orientation</span><span>${r.orientation}</span></li>
          <li><span>Energy rating</span><span>${r.energy}</span></li>
          <li><span>Availability</span><span>Immediate</span></li>
          <li><span>Reference</span><span>${r.ref}</span></li>
        </ul>
      </section>
      <section class="p-gallery">
        ${r.gallery.map(g => `<figure class="mask"><img src="${D.photo(g)}" alt="${r.name}, interior"></figure>`).join('')}
      </section>
      <section class="p-cta">
        <h2 class="p-cta__title">Arrange a <em>private</em> viewing.</h2>
        <div class="p-cta__side">
          <a class="pill pill--dark" href="#contact" data-nav="contact"><span class="pill__fill"></span><span class="pill__label">Book a viewing</span><i class="arrow" aria-hidden="true"></i></a>
          <a class="p-next" href="#/residence/${next.slug}" data-next="${next.slug}">
            <span class="p-next__img"><img src="${D.photo(next.image)}" alt=""></span>
            <span><small>Next residence — ${next.index}</small><strong>${next.name}</strong></span>
          </a>
        </div>
      </section>`;
  }

  function lock(on) { root.classList.toggle('is-locked', on); }

  function setupPropertyMotion(r) {
    const T = [];
    const sc = prop;
    const add = st => { T.push(st); return st; };
    // hero : parallaxe de la photo
    add(gsap.to('.p-hero__media', { yPercent: 30, ease: 'none', scrollTrigger: { scroller: sc, trigger: '.p-hero', start: 'top top', end: 'bottom top', scrub: true } }).scrollTrigger);
    add(gsap.to('.p-hero__bottom', { yPercent: -24, opacity: 0, ease: 'none', scrollTrigger: { scroller: sc, trigger: '.p-hero', start: 'top top', end: '42% top', scrub: true } }).scrollTrigger);
    // chiffres clés
    const specs = $$('.p-spec', prop);
    gsap.set('.p-rule', { scaleX: 0 });
    gsap.set(specs, { opacity: 0, y: 46 });
    add(ScrollTrigger.create({ scroller: sc, trigger: '.p-specs', start: 'top 88%', once: true, onEnter: () => {
      gsap.to(specs, { opacity: 1, y: 0, duration: 1.15, stagger: 0.07, ease: 'reveal' });
      gsap.to('.p-rule', { scaleX: 1, duration: 1.5, ease: 'silk', delay: 0.2 });
      specs.forEach((s, i) => {
        const n = $('[data-count]', s); const target = parseFloat(n.dataset.count);
        if (target >= 1900 && target <= 2100) return;          // une année ne « compte » pas
        const o = { v: 0 };
        gsap.to(o, { v: target, duration: 1.5, delay: i * 0.07, ease: 'reveal', onUpdate: () => { n.textContent = fmt(Math.round(o.v)); } });
      });
    } }));
    // corps
    const lead = splitLines($('.p-lead', prop));
    gsap.set(lead.lines, { yPercent: 108 });
    gsap.set(['.p-text', '.p-details li', '.p-body .label'], { opacity: 0, y: 24 });
    add(ScrollTrigger.create({ scroller: sc, trigger: '.p-body', start: 'top 80%', once: true, onEnter: () => {
      gsap.to(lead.lines, { yPercent: 0, duration: 1.2, stagger: 0.08, ease: 'reveal' });
      gsap.to(['.p-body .label', '.p-text', ...$$('.p-details li', prop)], { opacity: 1, y: 0, duration: 1, stagger: 0.05, ease: 'reveal', delay: 0.2 });
    } }));
    // galerie
    $$('.p-gallery figure', prop).forEach(fig => {
      gsap.set(fig, { clipPath: 'inset(100% 0% 0% 0%)' });
      add(ScrollTrigger.create({ scroller: sc, trigger: fig, start: 'top 88%', once: true, onEnter: () => {
        gsap.fromTo(fig, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'silk' });
        gsap.fromTo($('img', fig), { scale: 1.25 }, { scale: 1, duration: 1.9, ease: 'reveal' });
      } }));
      add(gsap.fromTo($('img', fig), { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { scroller: sc, trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true } }).scrollTrigger);
    });
    const cta = splitLines($('.p-cta__title', prop));
    gsap.set(cta.lines, { yPercent: 108 });
    add(ScrollTrigger.create({ scroller: sc, trigger: '.p-cta', start: 'top 75%', once: true, onEnter: () => gsap.to(cta.lines, { yPercent: 0, duration: 1.2, stagger: 0.1, ease: 'reveal' }) }));

    $('[data-back]', prop).addEventListener('click', e => { e.preventDefault(); closeProperty(); });
    $('[data-next]', prop).addEventListener('click', e => { e.preventDefault(); switchProperty($('[data-next]', prop).dataset.next); });
    bindNav(prop);
    bindPills(prop);
    state.propTriggers = T;
  }

  function teardownProperty() {
    state.propTriggers.forEach(t => t && t.kill());
    state.propTriggers = [];
    prop.innerHTML = '';
    prop.classList.remove('is-open');
    prop.setAttribute('aria-hidden', 'true');
    gsap.set(prop, { clearProps: 'clipPath,opacity' });
    state.propertyOpen = false; state.current = null;
    lock(false);
  }

  function heroIn(r, at, tl) {
    const title = SplitText.create($('.p-title', prop), { type: 'lines,chars', mask: 'lines' });
    gsap.set(title.chars, { yPercent: 112 });
    gsap.set($$('.p-kicker, .p-price, .p-back, .p-ref', prop), { opacity: 0, y: 18 });
    tl.to(title.chars, { yPercent: 0, duration: 1.15, stagger: 0.032, ease: 'reveal' }, at)
      .to($$('.p-kicker, .p-price, .p-back, .p-ref', prop), { opacity: 1, y: 0, duration: 1, stagger: 0.07, ease: 'reveal' }, at + 0.2);
  }

  function openProperty(slug, card) {
    const r = D.residences.find(x => x.slug === slug);
    if (!r || state.busy) return null;
    state.busy = true;
    prop.innerHTML = propertyHTML(r);
    prop.scrollTop = 0;
    const heroImg = $('.p-hero__media img', prop);
    const tl = gsap.timeline({ onComplete: () => { state.busy = false; } });
    let at;
    if (card && card.offsetParent) {
      const media = $('.card__media', card), img = $('img', media);
      const rect = media.getBoundingClientRect();
      const flip = document.createElement('div');
      flip.className = 'flip';
      flip.innerHTML = `<img src="${img.currentSrc || img.src}" alt="">`;
      document.body.appendChild(flip);
      const fImg = $('img', flip);
      gsap.set(flip, { left: rect.left, top: rect.top, width: rect.width, height: rect.height });
      gsap.set(fImg, { scale: gsap.getProperty(img, 'scale'), xPercent: gsap.getProperty(img, 'xPercent') });
      media.style.visibility = 'hidden';
      gsap.killTweensOf([img, $('.card__view', card)]);
      gsap.set($('.card__view', card), { scale: 0 });
      const others = $$('.card, .collection__head, .collection__end, .collection__progress').filter(c => c !== card);
      tl.to(others, { opacity: 0, duration: 0.55, ease: 'power2.inOut' }, 0)
        .to($('.card__meta', card), { opacity: 0, y: 14, duration: 0.4, ease: 'power2.in' }, 0)
        .to(flip, { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight, duration: 1.05, ease: 'silk' }, 0.04)
        .to(fImg, { scale: 1.1, xPercent: 0, duration: 1.05, ease: 'silk' }, 0.04)
        .add(() => setHeader('dark'), 0.45)
        .add(() => {
          gsap.set(heroImg, { scale: 1.1 });
          prop.classList.add('is-open'); prop.setAttribute('aria-hidden', 'false');
          state.propertyOpen = true; state.current = slug; lock(true);
          flip.remove();
          media.style.visibility = '';
          gsap.set(others, { opacity: 1 });
          gsap.set($('.card__meta', card), { opacity: 1, y: 0 });
          gsap.set(img, { scale: 1.14 });
        }, 1.1)
        .to(heroImg, { scale: 1, duration: 2.8, ease: 'soft' }, 1.1);
      at = 1.1;
    } else {
      gsap.set(heroImg, { scale: 1.12 });
      tl.add(() => { prop.classList.add('is-open'); prop.setAttribute('aria-hidden', 'false'); state.propertyOpen = true; state.current = slug; lock(true); setHeader('dark'); }, 0)
        .fromTo(prop, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'silk' }, 0)
        .to(heroImg, { scale: 1, duration: 2.6, ease: 'soft' }, 0);
      at = 0.6;
    }
    heroIn(r, at, tl);
    tl.add(() => setupPropertyMotion(r), at);
    if (location.hash !== `#/residence/${slug}`) history.pushState(null, '', `#/residence/${slug}`);
    return tl;
  }

  function closeProperty(opts = {}) {
    if (!state.propertyOpen || state.busy) return null;
    state.busy = true;
    const tl = gsap.timeline({ onComplete: () => { state.busy = false; } });
    tl.fromTo(prop, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.0, ease: 'silk' }, 0)
      .add(() => { teardownProperty(); setHeader(themeAtHeader()); }, 1.0);
    if (!opts.keepHash && location.hash.startsWith('#/residence')) history.pushState(null, '', '#/');
    return tl;
  }

  function switchProperty(slug) {
    const tl = goWithCurtain(() => { teardownProperty(); }, 0);
    tl.add(() => { state.busy = false; openProperty(slug); }, 0.82);
    return tl;
  }

  /* ---------------------------------------------------------------- navigation */
  function targetY(name) {
    if (name === 'top') return 0;
    if (name === 'footer') return ScrollTrigger.maxScroll(window);
    const el = document.getElementById(name);
    if (!el) return 0;
    return Math.min(ScrollTrigger.maxScroll(window), el.getBoundingClientRect().top + window.scrollY);
  }

  /* rideau d'encre : couvre, change de lieu, se lève */
  function goWithCurtain(change, y) {
    state.busy = true;
    const tl = gsap.timeline({ onComplete: () => { state.busy = false; } });
    tl.fromTo(curtain, { y: 0, yPercent: 100 }, { y: 0, yPercent: 0, duration: 0.78, ease: 'silk' }, 0)
      .fromTo('.curtain__word', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'reveal' }, 0.42)
      .add(() => {
        change && change();
        if (y !== undefined) { window.scrollTo(0, typeof y === 'function' ? y() : y); }
        ScrollTrigger.update();
        setHeader(themeAtHeader(), true);
      }, 0.8)
      .to('.curtain__word', { opacity: 0, y: -10, duration: 0.3, ease: 'power2.in' }, 0.8)
      .to(curtain, { yPercent: -100, duration: 0.95, ease: 'power3.inOut' }, 0.84)
      .set(curtain, { yPercent: 100 });
    return tl;
  }

  function goTo(name, opts = {}) {
    closeMenu();
    if (state.propertyOpen || opts.curtain) {
      state.busy = false;
      return goWithCurtain(() => { if (state.propertyOpen) teardownProperty(); }, () => targetY(name));
    }
    return gsap.to(window, { scrollTo: { y: targetY(name), autoKill: true }, duration: 1.6, ease: 'silk' });
  }

  function bindNav(scope = document) {
    $$('[data-nav]', scope).forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      if (a.dataset.nav === 'top' && !state.propertyOpen) return goTo('top');
      goTo(a.dataset.nav);
      if (location.hash.startsWith('#/residence')) history.pushState(null, '', '#/');
    }));
  }

  function bindPills(scope = document) {
    $$('.pill', scope).forEach(p => {
      const fill = $('.pill__fill', p);
      p.addEventListener('mouseenter', () => gsap.fromTo(fill, { y: 0, yPercent: 101 }, { yPercent: 0, duration: 0.6, ease: 'reveal', overwrite: true }));
      p.addEventListener('mouseleave', () => gsap.to(fill, { yPercent: -101, duration: 0.5, ease: 'power3.in', overwrite: true }));
    });
  }

  /* menu mobile */
  const menuBtn = $('.menu-btn'), menu = $('.mobile-menu');
  function closeMenu() { if (!menu.classList.contains('is-open')) return; menu.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); lock(false); }
  menuBtn.addEventListener('click', () => {
    const open = !menu.classList.contains('is-open');
    menu.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', String(open)); lock(open);
    if (open) gsap.from($$('a', menu), { yPercent: 60, opacity: 0, duration: 0.9, stagger: 0.06, ease: 'reveal' });
  });

  /* ---------------------------------------------------------------- formulaire */
  function form() {
    const f = $('.form'), done = $('.form__done');
    f.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      $$('[required]', f).forEach(inp => {
        const bad = !inp.value.trim() || (inp.type === 'email' && !inp.value.includes('@'));
        inp.closest('.field').classList.toggle('is-invalid', bad);
        if (bad) ok = false;
      });
      if (!ok) { gsap.fromTo(f, { x: -6 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' }); return; }
      const name = f.elements.name.value.trim().split(' ')[0];
      done.textContent = `Thank you, ${name}. A partner will write to you within one working day.`;
      gsap.fromTo(done, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1, ease: 'reveal' });
      f.reset();
    });
  }

  /* ---------------------------------------------------------------- routes */
  function route() {
    const m = location.hash.match(/^#\/residence\/([\w-]+)/);
    if (m && state.current !== m[1]) {
      if (state.propertyOpen) switchProperty(m[1]); else openProperty(m[1], null);
    } else if (!m && state.propertyOpen) closeProperty({ keepHash: true });
  }
  window.addEventListener('popstate', route);

  /* ---------------------------------------------------------------- chargement */
  function loadImages() {
    const imgs = $$('img');
    return Promise.all(imgs.map(img => (img.complete ? Promise.resolve() : new Promise(res => { img.onload = img.onerror = res; }))
      .then(() => img.decode ? img.decode().catch(() => {}) : null)));
  }
  function preloadPhotos() {
    const names = new Set(D.residences.flatMap(r => [r.image, ...r.gallery]));
    return Promise.all([...names].map(n => new Promise(res => { const i = new Image(); i.onload = i.onerror = () => (i.decode ? i.decode().catch(() => {}).then(res) : res()); i.src = D.photo(n); })));
  }

  const ready = (async () => {
    window.scrollTo(0, 0);
    lock(true);
    await document.fonts.ready;
    prepareIntro();
    heroScroll();
    collection();
    sections();
    bindNav();
    bindPills();
    form();
    await loadImages();
    await preloadPhotos();
    ScrollTrigger.refresh();
    return true;
  })();

  if (!CAPTURE) {
    ready.then(() => {
      const tl = playIntro();
      if (location.hash.startsWith('#/residence')) tl.add(route, '-=0.2');
    });
  }

  /* API publique : la vidéo appelle exactement les mêmes fonctions que les clics */
  window.ATELIER = {
    ready, playIntro, openProperty, closeProperty, goTo, hoverCard, cardEl, footerReveal,
    get hTrigger() { return state.hTrigger; },
    property: prop,
    scrollYForCard(slug, anchor = 0.5) {
      const c = cardEl(slug), st = state.hTrigger;
      if (!c || !st) return 0;
      const dist = track.scrollWidth - window.innerWidth;
      const x = c.offsetLeft + c.offsetWidth / 2 - window.innerWidth * anchor;
      const p = Math.max(0, Math.min(1, x / dist));
      return st.start + p * (st.end - st.start);
    },
    tick(t) { gsap.updateRoot(t); ScrollTrigger.update(); }
  };
})();
