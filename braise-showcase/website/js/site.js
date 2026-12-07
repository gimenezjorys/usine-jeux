/* BRAISE — site.js. Toutes les animations passent par GSAP ; ?capture : horloge pilotée par la vidéo. */
(() => {
  'use strict';
  const D = window.BRAISE_DATA;
  const CAPTURE = new URLSearchParams(location.search).has('capture');
  const root = document.documentElement;
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, CustomEase, SplitText);
  if (CAPTURE) { gsap.ticker.remove(gsap.updateRoot); root.classList.add('capture'); }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  CustomEase.create('silk', '0.76,0,0.18,1');
  CustomEase.create('reveal', '0.16,1,0.3,1');
  CustomEase.create('soft', '0.33,0,0.12,1');

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const W = () => window.innerWidth, H = () => window.innerHeight;
  const desktop = () => window.matchMedia('(min-width: 861px)').matches;
  const pad2 = n => String(n).padStart(2, '0');
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const hdr = $('.hdr'), float = $('.float'), floatIn = $('.float__in');
  const courseEl = $('#course'), res = $('.res'), curtain = $('.curtain'), ticket = $('.ticket');
  const st = { hover: -1, floatOn: false, course: -1, courseOpen: false, resOpen: false, busy: false, guests: 2, day: -1, time: null, days: [], footDone: false, z: 1 };
  const lock = on => root.classList.toggle('is-locked', on);

  // petit générateur pseudo-aléatoire à graine : les braises sont les mêmes à chaque rendu
  let seed = 2019;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  /* ------------------------------------------------ braises qui montent */
  function embers() {
    const box = $('.embers');
    for (let i = 0; i < 26; i++) {
      const e = document.createElement('i');
      e.className = 'ember';
      const size = 2 + rnd() * 3.5;
      Object.assign(e.style, { left: `${18 + rnd() * 64}%`, width: `${size}px`, height: `${size}px` });
      box.appendChild(e);
      const dur = 3.6 + rnd() * 3.2, rise = H() * (0.45 + rnd() * 0.5), drift = (rnd() - 0.5) * 160;
      gsap.timeline({ repeat: -1, delay: rnd() * 5 })
        .fromTo(e, { y: 0, x: 0, opacity: 0, scale: 1 }, { y: -rise, x: drift, scale: 0.3, duration: dur, ease: 'sine.out' }, 0)
        .to(e, { opacity: 0.4 + rnd() * 0.6, duration: dur * 0.2, ease: 'power1.out' }, 0)
        .to(e, { opacity: 0, duration: dur * 0.5, ease: 'power1.in' }, dur * 0.5);
    }
  }

  /* ------------------------------------------------ intro */
  function prepareIntro() {
    gsap.set('.hero__media', { clipPath: 'inset(47% 0% 47% 0%)' });
    gsap.set('.hero__media img', { scale: 1.45 });
    gsap.set('.hero__title .line > span', { yPercent: 112 });
    gsap.set(['.hero__meta p', '.hero__temp', ...hdr.children], { opacity: 0, y: 16 });
    gsap.set(['.hero__shade', '.embers'], { opacity: 0 });
  }
  function playIntro() {
    const temp = { v: 0 }, el = $('.temp');
    return gsap.timeline({ defaults: { ease: 'reveal' }, onComplete: () => lock(false) })
      .fromTo('.hero__media', { clipPath: 'inset(47% 0% 47% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.7, ease: 'silk' }, 0.15)
      .to('.hero__media img', { scale: 1.08, duration: 3.0, ease: 'soft' }, 0.15)
      .to('.hero__shade', { opacity: 1, duration: 1.4, ease: 'power2.out' }, 0.9)
      .to('.embers', { opacity: 1, duration: 1.2, ease: 'power1.out' }, 1.0)
      .to('.hero__title .line > span', { yPercent: 0, duration: 1.3, stagger: 0.13 }, 1.05)
      .to([...hdr.children], { opacity: 1, y: 0, duration: 1.0, stagger: 0.07 }, 1.45)
      .to(['.hero__meta p', '.hero__temp'], { opacity: 1, y: 0, duration: 1.0, stagger: 0.08 }, 1.6)
      .fromTo(temp, { v: 0 }, { v: 380, duration: 1.6, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(temp.v); } }, 1.6);
  }

  /* ------------------------------------------------ défilement : hero, manifeste, sections */
  function scrollFx() {
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      .to('.hero__media img', { yPercent: 16, ease: 'none' }, 0)
      .to('.hero__title', { y: () => -H() * 0.22, opacity: 0, ease: 'none' }, 0)
      .to('.hero__meta, .hero__temp', { y: () => -H() * 0.12, opacity: 0, ease: 'none' }, 0)
      .to('.embers', { y: () => -H() * 0.3, ease: 'none' }, 0);

    const text = $('[data-words]');
    const split = new SplitText(text, { type: 'words', wordsClass: 'w' });
    gsap.to(split.words, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: text, start: 'top 82%', end: 'bottom 48%', scrub: true } });

    $$('[data-split]').forEach(t => {
      const s = new SplitText(t, { type: 'lines', mask: 'lines' });
      gsap.set(s.lines, { yPercent: 105 });
      ScrollTrigger.create({ trigger: t, start: 'top 86%', once: true, onEnter: () => gsap.to(s.lines, { yPercent: 0, duration: 1.2, stagger: 0.1, ease: 'reveal' }) });
    });
    $$('main .mask').forEach(m => {
      gsap.set(m, { clipPath: 'inset(100% 0% 0% 0%)' }); gsap.set($('img', m), { scale: 1.3 });
      ScrollTrigger.create({ trigger: m, start: 'top 88%', once: true, onEnter: () => {
        gsap.fromTo(m, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'silk' });
        gsap.to($('img', m), { scale: 1.05, duration: 1.9, ease: 'soft' });
      } });
    });
    $$('[data-count]').forEach(b => {
      const o = { v: 0 }, to = +b.dataset.count;
      ScrollTrigger.create({ trigger: b, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: to, duration: 1.8, ease: 'power3.out', onUpdate: () => { b.textContent = Math.round(o.v); } }) });
    });
    // pied de page : composition finale
    gsap.set('.foot__word > span', { yPercent: 104 });
    gsap.set('.foot__slit', { clipPath: 'inset(50% 0% 50% 0%)' });
    gsap.set('.foot__slit img', { scale: 1.35 });
    gsap.set(['.foot__top p', '.foot__bottom > *'], { opacity: 0, y: 14 });
    gsap.set('.foot__glow', { opacity: 0, scale: 0.6 });
    ScrollTrigger.create({ trigger: '.foot', start: 'top 55%', once: true, onEnter: () => footReveal(0.15) });
  }
  function footReveal(delay = 0) {
    if (st.footDone) return;
    st.footDone = true;
    return gsap.timeline({ delay, defaults: { ease: 'reveal' } })
      .to('.foot__word > span', { yPercent: 0, duration: 1.5, stagger: 0.07 }, 0)
      .fromTo('.foot__slit', { clipPath: 'inset(50% 0% 50% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'silk' }, 0.2)
      .to('.foot__slit img', { scale: 1.04, duration: 2.6, ease: 'soft' }, 0.2)
      .to('.foot__glow', { opacity: 1, scale: 1, duration: 2.2, ease: 'power2.out' }, 0.3)
      .to(['.foot__top p', '.foot__bottom > *'], { opacity: 1, y: 0, duration: 1.0, stagger: 0.06 }, 0.7);
  }

  /* ------------------------------------------------ menu et image flottante */
  function buildMenu() {
    const list = $('.menu__list');
    list.innerHTML = D.courses.map((c, i) => `
      <li class="course-row" data-i="${i}">
        <span class="course-row__num mono">${pad2(i + 1)}</span>
        <span class="course-row__name">${c.name}</span>
        <span class="course-row__wood mono">${c.wood}</span>
        <span class="course-row__arrow">→</span>
        <i class="course-row__fill"></i>
      </li>`).join('');
    floatIn.innerHTML = D.courses.map(c => `<img src="${D.photo(c.image)}" alt="">`).join('');
    gsap.set($$('img', floatIn), { clipPath: 'inset(100% 0% 0% 0%)' });
    const rows = $$('.course-row');
    gsap.set(rows, { opacity: 0, y: 34 });
    gsap.set('.menu__side > p', { opacity: 0, y: 14 });
    ScrollTrigger.create({ trigger: list, start: 'top 82%', once: true, onEnter: () => {
      gsap.to(rows, { opacity: 1, y: 0, duration: 1.1, stagger: 0.07, ease: 'reveal' });
      gsap.to('.menu__side > p', { opacity: 1, y: 0, duration: 1.0, stagger: 0.1, ease: 'reveal', delay: 0.2 });
    } });

    // vraie souris : l'image suit le pointeur
    const qx = gsap.quickTo(float, 'x', { duration: 0.7, ease: 'power3.out' });
    const qy = gsap.quickTo(float, 'y', { duration: 0.7, ease: 'power3.out' });
    rows.forEach((r, i) => {
      r.addEventListener('mouseenter', () => hoverCourse(i, null));
      r.addEventListener('click', () => openCourse(i));
    });
    list.addEventListener('mousemove', e => { if (!st.floatOn) return; qx(e.clientX - float.offsetWidth / 2); qy(e.clientY - float.offsetHeight / 2); });
    list.addEventListener('mouseleave', () => hoverCourse(-1));
  }
  // position de l'image pour une ligne (utilisée par la vidéo et quand l'image apparaît)
  function floatAt(i) {
    const r = $$('.course-row')[i].getBoundingClientRect();
    const fw = float.offsetWidth, fh = float.offsetHeight;
    return { x: W() * 0.66 - fw / 2, y: Math.max(100, Math.min(H() - fh - 30, r.top + r.height / 2 - fh / 2)) };
  }
  function hoverCourse(i, pos = floatAt(i >= 0 ? i : 0)) {
    if (i === st.hover || !desktop()) return;
    const rows = $$('.course-row');
    const prev = st.hover;
    st.hover = i;
    if (prev >= 0) {
      const r = rows[prev];
      gsap.to($('.course-row__name', r), { x: 0, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
      gsap.to($('.course-row__num', r), { color: '#9A8B7C', duration: 0.4, overwrite: 'auto' });
      gsap.to($('.course-row__fill', r), { scaleX: 0, transformOrigin: 'right', duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
    }
    if (i < 0) {
      st.floatOn = false;
      gsap.to(rows, { opacity: 1, duration: 0.5, overwrite: 'auto' });
      gsap.to(float, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.5, ease: 'power3.in', onComplete: () => { if (!st.floatOn) gsap.set(float, { visibility: 'hidden' }); } });
      return;
    }
    const r = rows[i];
    rows.forEach((x, k) => gsap.to(x, { opacity: k === i ? 1 : 0.32, duration: 0.5, ease: 'power2.out', overwrite: 'auto' }));
    gsap.to($('.course-row__name', r), { x: W() * 0.012, duration: 0.7, ease: 'power3.out', overwrite: 'auto' });
    gsap.to($('.course-row__num', r), { color: '#E4572E', duration: 0.4, overwrite: 'auto' });
    gsap.fromTo($('.course-row__fill', r), { scaleX: 0, transformOrigin: 'left' }, { scaleX: 1, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });

    const img = $$('img', floatIn)[i];
    gsap.set(img, { zIndex: ++st.z });
    gsap.fromTo(img, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.3 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.85, ease: 'silk', overwrite: 'auto' });
    if (!st.floatOn) {
      st.floatOn = true;
      gsap.set(float, { visibility: 'visible', x: pos ? pos.x : 0, y: pos ? pos.y + 40 : 0 });
      gsap.fromTo(float, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'silk', overwrite: 'auto' });
      if (pos) gsap.to(float, { y: pos.y, duration: 0.9, ease: 'power3.out' });
    } else if (pos) {
      gsap.to(float, { x: pos.x, y: pos.y, duration: 0.95, ease: 'power3.inOut', overwrite: 'auto' });
    }
  }

  /* ------------------------------------------------ page d'un plat (l'image flottante devient le panneau) */
  function renderCourse(i) {
    const c = D.courses[i];
    courseEl.innerHTML = `
      <div class="course__media"><img src="${D.photo(c.image)}" alt="${c.name}"></div>
      <div class="course__body">
        <div class="course__top mono"><button class="course__back">← Back to the menu</button><span>Course ${pad2(i + 1)} / ${pad2(D.courses.length)}</span></div>
        ${c.second ? `<figure class="course__second mask"><img src="${D.photo(c.second)}" alt=""></figure>` : ''}
        <h2 class="course__title">${c.name}</h2>
        <p class="course__lead">${c.lead}</p>
        <div class="course__act"><button class="pill pill--solid" data-res><span>Reserve a table</span></button><button class="pill course__next">Next course →</button></div>
        <div class="course__meta mono">
          <div><span>Wood</span><b>${c.wood}</b></div>
          <div class="hot"><span>Heat</span><b>${c.heat}</b></div>
          <div><span>Time</span><b>${c.time}</b></div>
          <div><span>Pairing</span><b>${c.pairing}</b></div>
        </div>
      </div>`;
    $('.course__back', courseEl).addEventListener('click', () => closeCourse());
    $('.course__next', courseEl).addEventListener('click', () => curtainTo(() => { teardownCourse(); openCourse((i + 1) % D.courses.length, true); }));
    $('[data-res]', courseEl).addEventListener('click', () => openRes());
  }
  function openCourse(i, instant) {
    if (st.busy || st.courseOpen) return;
    st.busy = true; st.course = i; st.courseOpen = true;
    renderCourse(i);
    const media = $('.course__media', courseEl);
    const from = st.floatOn && !instant ? float.getBoundingClientRect() : { left: 0, top: 0, width: W() / 2, height: H() };
    lock(true);
    gsap.set(courseEl, { visibility: 'visible', backgroundColor: 'rgba(14,11,9,0)' });
    const title = new SplitText($('.course__title', courseEl), { type: 'lines,chars', mask: 'lines' });
    const parts = ['.course__top', '.course__lead', '.course__act', '.course__meta > div'].flatMap(s => $$(s, courseEl));
    gsap.set(title.chars, { yPercent: 110 });
    gsap.set(parts, { opacity: 0, y: 22 });
    const sec = $('.course__second', courseEl);
    if (sec) gsap.set(sec, { clipPath: 'inset(100% 0% 0% 0%)' });
    if (!desktop()) gsap.set(media, { clearProps: 'all' });
    else gsap.set(media, { left: from.left, top: from.top, width: from.width, height: from.height });
    gsap.set(float, { visibility: 'hidden' }); st.floatOn = false;
    const tl = gsap.timeline({ defaults: { ease: 'reveal' }, onComplete: () => { st.busy = false; } })
      .to(courseEl, { backgroundColor: 'rgba(14,11,9,1)', duration: 0.6, ease: 'power2.out' }, 0)
      .fromTo($('img', media), { scale: 1.2 }, { scale: 1, duration: 1.8, ease: 'soft' }, 0)
      .to(title.chars, { yPercent: 0, duration: 1.1, stagger: 0.018 }, 0.55)
      .to(parts, { opacity: 1, y: 0, duration: 1.0, stagger: 0.06 }, 0.8);
    if (desktop()) tl.to(media, { left: 0, top: 0, width: W() / 2, height: H(), duration: 1.15, ease: 'silk' }, 0);
    if (sec) tl.fromTo(sec, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'silk' }, 1.0);
    if (!CAPTURE && location.hash !== `#/course/${D.courses[i].slug}`) history.pushState(null, '', `#/course/${D.courses[i].slug}`);
    return tl;
  }
  function teardownCourse() {
    st.courseOpen = false; st.course = -1;
    gsap.set(courseEl, { visibility: 'hidden' }); courseEl.innerHTML = '';
    if (!st.resOpen) lock(false);
  }
  function closeCourse() {
    if (!st.courseOpen) return;
    gsap.to(courseEl, { opacity: 0, duration: 0.6, ease: 'power2.inOut', onComplete: () => { teardownCourse(); gsap.set(courseEl, { opacity: 1 }); } });
    if (!CAPTURE) history.pushState(null, '', '#/');
  }

  /* ------------------------------------------------ réservation */
  function buildDays() {
    const start = CAPTURE ? new Date(2027, 4, 12) : new Date();
    const out = [];
    for (let k = 0; out.length < 7; k++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + k);
      if (d.getDay() === 0 || d.getDay() === 1) continue; // fermé dimanche et lundi
      out.push(d);
    }
    st.days = out;
  }
  const chip = (txt, attrs = '') => `<button class="chip" ${attrs}><i class="chip__fill"></i><span class="chip__txt">${txt}</span></button>`;
  function buildRes() {
    buildDays();
    $('.chips--guests').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8].map(n => chip(n, `data-g="${n}"`)).join('');
    $('.chips--days').innerHTML = st.days.map((d, k) => chip(`${DAYS[d.getDay()]}<small>${d.getDate()}</small>`, `data-d="${k}"`)).join('');
    $('.chips--times').innerHTML = D.times.map(t => chip(t, `data-t="${t}"`)).join('');
    $('.res__month').textContent = `${MONTHS[st.days[0].getMonth()]} ${st.days[0].getFullYear()}`;
    $$('[data-t]').forEach(b => { if (D.full.includes(b.dataset.t)) b.classList.add('is-off'); });
    $$('[data-g]').forEach(b => b.addEventListener('click', () => pickGuests(+b.dataset.g)));
    $$('[data-d]').forEach(b => b.addEventListener('click', () => pickDay(+b.dataset.d)));
    $$('[data-t]').forEach(b => b.addEventListener('click', () => pickTime(b.dataset.t)));
    $('.res__confirm').addEventListener('click', () => confirmRes());
    $$('[data-close-res]').forEach(b => b.addEventListener('click', () => closeRes()));
    document.addEventListener('click', e => { if (e.target.closest('[data-res]') && !courseEl.contains(e.target)) openRes(); });
  }
  function setChip(group, sel) {
    $$(group).forEach(b => {
      const on = b.matches(sel), fill = $('.chip__fill', b);
      if (on === b.classList.contains('is-on')) return;
      b.classList.toggle('is-on', on);
      gsap.to(fill, { scale: on ? 1 : 0, duration: on ? 0.55 : 0.35, ease: on ? 'back.out(1.6)' : 'power2.in', overwrite: 'auto' });
    });
  }
  function updateSum() {
    const d = st.days[st.day];
    const parts = [`${st.guests} guest${st.guests > 1 ? 's' : ''}`];
    if (d) parts.push(`${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`);
    if (st.time) parts.push(st.time);
    const sum = $('.res__sum');
    gsap.fromTo(sum, { opacity: 0.2, y: 6 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', overwrite: 'auto' });
    sum.textContent = parts.join(' · ');
    $('.res__confirm').disabled = !(d && st.time);
  }
  function pickGuests(n) { st.guests = n; setChip('[data-g]', `[data-g="${n}"]`); updateSum(); }
  function pickDay(k) { st.day = k; setChip('[data-d]', `[data-d="${k}"]`); updateSum(); }
  function pickTime(t) { if (D.full.includes(t)) return; st.time = t; setChip('[data-t]', `[data-t="${t}"]`); updateSum(); }
  function openRes() {
    if (st.resOpen) return;
    st.resOpen = true; lock(true);
    gsap.set('.res__form', { opacity: 1, y: 0 }); gsap.set(ticket, { visibility: 'hidden' });
    pickGuests(st.guests);
    if (st.day < 0) $('.res__sum').textContent = 'Choose a date and a time';
    const items = ['.res__head', '.res__title', '.res__group', '.res__foot'].flatMap(s => $$(s, res));
    gsap.set(res, { visibility: 'visible' });
    gsap.set(items, { opacity: 0, y: 26 });
    return gsap.timeline()
      .fromTo(res, { xPercent: 101 }, { xPercent: 0, duration: 1.0, ease: 'silk' }, 0)
      .to(items, { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, ease: 'reveal' }, 0.45);
  }
  function closeRes(immediate) {
    if (!st.resOpen) return;
    st.resOpen = false;
    const done = () => { gsap.set(res, { visibility: 'hidden' }); if (!st.courseOpen) lock(false); };
    if (immediate) { gsap.set(res, { xPercent: 101 }); done(); return; }
    gsap.to(res, { xPercent: 101, duration: 0.8, ease: 'silk', onComplete: done });
  }
  function confirmRes() {
    const d = st.days[st.day];
    if (!d || !st.time) return;
    const code = 1000 + ((d.getDate() * 97 + st.guests * 31 + D.times.indexOf(st.time) * 13) % 9000);
    $('.ticket__rows').innerHTML = `<p><span>Date</span><b>${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}</b></p><p><span>Time</span><b>${st.time}</b></p><p><span>Guests</span><b>${st.guests}</b></p>`;
    const codeEl = $('.ticket__code'), roll = { v: 1000 };
    const flame = $('.ticket__flame path'), L = flame.getTotalLength();
    const btn = $('.res__confirm');
    gsap.set(ticket, { visibility: 'visible', yPercent: -50, y: 60, clipPath: 'inset(0% 0% 100% 0%)' });
    gsap.set(['.ticket__top', '.ticket__title', '.ticket__rows p'], { opacity: 0, y: 14 });
    return gsap.timeline()
      .to(btn, { scale: 0.95, duration: 0.12, ease: 'power2.out' }, 0)
      .to(btn, { scale: 1, duration: 0.4, ease: 'back.out(2)' }, 0.12)
      .to('.res__form', { opacity: 0, y: -30, duration: 0.6, ease: 'power3.in' }, 0.2)
      .to(ticket, { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: 1.0, ease: 'silk' }, 0.6)
      .to(['.ticket__top', '.ticket__title', '.ticket__rows p'], { opacity: 1, y: 0, duration: 0.8, stagger: 0.07, ease: 'reveal' }, 1.0)
      .fromTo(flame, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, 1.05)
      .fromTo(roll, { v: 1000 }, { v: code, duration: 0.9, ease: 'power3.out', onUpdate: () => { codeEl.textContent = `BR-${Math.round(roll.v)}`; } }, 1.0);
  }

  /* ------------------------------------------------ navigation et rideau de braise */
  function targetY(name) {
    if (name === 'top') return 0;
    if (name === 'footer') return ScrollTrigger.maxScroll(window);
    const el = document.getElementById(name);
    return el ? Math.min(ScrollTrigger.maxScroll(window), el.getBoundingClientRect().top + scrollY) : 0;
  }
  function curtainTo(change, y) {
    st.busy = true;
    gsap.set(curtain, { visibility: 'visible' });
    return gsap.timeline({ onComplete: () => { st.busy = false; gsap.set(curtain, { visibility: 'hidden' }); } })
      .fromTo(curtain, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, ease: 'silk' }, 0)
      .fromTo('.curtain__line', { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.6, ease: 'power3.inOut' }, 0.3)
      .add(() => {
        change && change();
        if (y != null) window.scrollTo(0, typeof y === 'function' ? y() : y);
        ScrollTrigger.update();
      }, 0.78)
      .to('.curtain__line', { opacity: 0, duration: 0.3 }, 0.85)
      .fromTo(curtain, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.95, ease: 'power3.inOut', immediateRender: false }, 0.9);
  }
  function goTo(name, opts = {}) {
    hoverCourse(-1);
    if (st.courseOpen || st.resOpen || opts.curtain) {
      st.busy = false;
      if (!CAPTURE && location.hash.startsWith('#/course')) history.pushState(null, '', '#/');
      return curtainTo(() => { closeRes(true); if (st.courseOpen) teardownCourse(); }, () => targetY(name));
    }
    return gsap.to(window, { scrollTo: targetY(name), duration: 1.6, ease: 'silk' });
  }
  $$('[data-nav]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); goTo(a.dataset.nav); }));
  window.addEventListener('popstate', () => {
    const m = location.hash.match(/^#\/course\/([\w-]+)/);
    const i = m ? D.courses.findIndex(c => c.slug === m[1]) : -1;
    if (i >= 0 && i !== st.course) { if (st.courseOpen) teardownCourse(); openCourse(i, true); } else if (i < 0 && st.courseOpen) closeCourse();
  });

  /* ------------------------------------------------ chargement */
  const loadImgs = () => Promise.all($$('img').map(i => (i.complete ? Promise.resolve() : new Promise(r => { i.onload = i.onerror = r; })).then(() => i.decode && i.decode().catch(() => {}))));
  const preload = () => Promise.all([...new Set(D.courses.flatMap(c => [c.image, c.second].filter(Boolean)))].map(n => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => (i.decode ? i.decode().catch(() => {}).then(r) : r()); i.src = D.photo(n); })));

  const ready = (async () => {
    scrollTo(0, 0); lock(true);
    await document.fonts.ready;
    prepareIntro(); embers(); buildMenu(); scrollFx(); buildRes();
    await loadImgs(); await preload();
    ScrollTrigger.refresh();
    return true;
  })();
  if (!CAPTURE) ready.then(() => { const tl = playIntro(); if (location.hash.startsWith('#/course')) tl.add(() => window.dispatchEvent(new PopStateEvent('popstate')), '-=0.5'); });

  window.BRAISE = {
    ready, playIntro, hoverCourse, openCourse, closeCourse, openRes, closeRes, pickGuests, pickDay, pickTime, confirmRes, goTo, footReveal,
    floatAt, y: name => targetY(name),
    tick(t) { gsap.updateRoot(t); ScrollTrigger.update(); }
  };
})();
