/* OLEA — site.js. Toutes les animations passent par GSAP ; ?capture : horloge pilotée par la vidéo. */
(() => {
  'use strict';
  const D = window.OLEA_DATA;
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
  const INK = '#1E1F1B', LIME = '#FAF7F1', OLIVE = '#4C5341';
  const fmt = n => '€' + Math.round(n).toLocaleString('en-US');
  const desktop = () => window.matchMedia('(min-width: 861px)').matches;
  const W = () => window.innerWidth, H = () => window.innerHeight;

  const hdr = $('.hdr'), mega = $('.mega'), word = $('.mega__word');
  const roomEl = $('#room'), book = $('.book'), veil = $('.veil'), curtain = $('.curtain');
  const st = { theme: 'light', room: null, roomOpen: false, bookOpen: false, busy: false, slide: 0, range: [], guests: 2, bookRoom: D.rooms[1].slug, month: null, roomTriggers: [] };
  const lock = on => root.classList.toggle('is-locked', on);

  /* ------------------------------------------------ mot géant -> logo */
  word.innerHTML = [...word.textContent].map(c => `<span class="ch">${c}</span>`).join('');
  const megaStart = () => ({ xPercent: -50, y: H() * 0.1, scale: 1 });
  const megaEnd = () => ({ xPercent: -50, y: desktop() ? 22 : 16, scale: (desktop() ? 54 : 40) / (W() * 0.25) });
  gsap.set(mega, megaStart());

  function setHeader(theme, immediate) {
    if (theme === st.theme && !immediate) return;
    st.theme = theme;
    const c = theme === 'dark' ? LIME : INK;
    gsap.to(hdr, { '--hdr': c, duration: immediate ? 0 : 0.55, ease: 'power2.out', overwrite: 'auto' });
    gsap.to(mega, { color: theme === 'dark' ? LIME : (st.heroPhase ? OLIVE : INK), duration: immediate ? 0 : 0.55, ease: 'power2.out', overwrite: 'auto' });
  }

  /* ------------------------------------------------ intro */
  function prepareIntro() {
    gsap.set('.mega .ch', { yPercent: 46, opacity: 0 });
    gsap.set('.arch', { clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set('.arch__media img', { scale: 1.35 });
    gsap.set(['.hero__lead', '.hero__side', ...hdr.children], { opacity: 0, y: 18 });
    st.heroPhase = true;
    gsap.set(mega, { color: OLIVE });
  }
  function playIntro() {
    const tl = gsap.timeline({ defaults: { ease: 'reveal' }, onComplete: () => lock(false) });
    tl.to('.mega .ch', { yPercent: 0, opacity: 1, duration: 1.5, stagger: 0.09 }, 0.1)
      .fromTo('.arch', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'silk' }, 0.55)
      .to('.arch__media img', { scale: 1.12, duration: 2.8, ease: 'soft' }, 0.55)
      .to([...hdr.children], { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 }, 1.5)
      .to(['.hero__lead', '.hero__side'], { opacity: 1, y: 0, duration: 1.2, stagger: 0.1 }, 1.75);
    return tl;
  }

  /* ------------------------------------------------ hero : l'arche s'ouvre, le mot devient logo */
  function hero() {
    const r0 = () => (desktop() ? W() * 0.15 : W() * 0.32);
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '.hero', start: 'top top', end: () => '+=' + H() * 1.1, pin: true, scrub: CAPTURE ? true : 0.7, invalidateOnRefresh: true,
        onUpdate: self => { if (!st.roomOpen) setHeader(self.progress > 0.42 ? 'dark' : 'light'); st.heroPhase = self.progress < 0.42; },
        onLeaveBack: () => { st.heroPhase = true; setHeader('light', false); }
      }
    });
    tl.fromTo('.arch', { width: () => (desktop() ? W() * 0.3 : W() * 0.64), height: () => (desktop() ? H() * 0.66 : H() * 0.58), borderRadius: () => `${r0()}px ${r0()}px 0px 0px` },
      { width: () => W(), height: () => H(), borderRadius: '0px 0px 0px 0px', ease: 'power1.inOut', duration: 1 }, 0)
      .fromTo('.arch__media img', { scale: 1.12 }, { scale: 1, ease: 'none', duration: 1 }, 0)
      .fromTo(mega, { xPercent: -50, y: () => H() * 0.1, scale: 1 }, { xPercent: -50, y: () => megaEnd().y, scale: () => megaEnd().scale, ease: 'power2.inOut', duration: 0.8 }, 0)
      .to('.hero__lead', { x: -120, opacity: 0, ease: 'power1.in', duration: 0.45 }, 0)
      .to('.hero__side', { x: 120, opacity: 0, ease: 'power1.in', duration: 0.45 }, 0)
      .to('.arch__shade', { opacity: 1, duration: 0.5 }, 0.45)
      .fromTo('.arch__caption', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' }, 0.75)
      .to({}, { duration: 0.1 });
  }

  /* ------------------------------------------------ sections */
  const splitLines = el => SplitText.create(el, { type: 'lines', mask: 'lines' });
  function sections() {
    $$('[data-split]').forEach(el => {
      const s = splitLines(el); gsap.set(s.lines, { yPercent: 110 });
      ScrollTrigger.create({ trigger: el, start: 'top 84%', once: true, onEnter: () => gsap.to(s.lines, { yPercent: 0, duration: 1.3, stagger: 0.1, ease: 'reveal' }) });
    });
    $$('.label').forEach(el => gsap.from(el, { opacity: 0, x: -20, duration: 1, ease: 'reveal', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
    const w = SplitText.create('[data-words]', { type: 'words', wordsClass: 'w' });
    gsap.fromTo(w.words, { opacity: 0.12 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: '.manifesto__text', start: 'top 85%', end: 'bottom 55%', scrub: true } });
    const sprig = $$('.sprig path');
    sprig.forEach(p => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
    gsap.to(sprig, { strokeDashoffset: 0, duration: 1.6, stagger: 0.12, ease: 'silk', scrollTrigger: { trigger: '.manifesto', start: 'top 75%', once: true } });
    $$('.table figure').forEach(f => {
      gsap.fromTo(f, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'silk', scrollTrigger: { trigger: f, start: 'top 88%', once: true } });
      gsap.fromTo($('img', f), { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('[data-theme]', $('#home')).forEach(s => {
      if (s.classList.contains('hero')) return;
      ScrollTrigger.create({ trigger: s, start: 'top 46px', end: 'bottom 46px', onToggle: self => { if (self.isActive && !st.roomOpen) setHeader(s.dataset.theme); } });
    });
    // pied de page
    gsap.set('.foot__word span', { yPercent: 105 });
    gsap.set('.foot__arch', { clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set(['.foot__top', '.foot__bottom'], { opacity: 0, y: 20 });
    const ol = $('.foot__outline path'); const L = ol.getTotalLength(); gsap.set(ol, { strokeDasharray: L, strokeDashoffset: L });
    ScrollTrigger.create({ trigger: '.foot', start: 'top 55%', once: true, onEnter: () => footReveal(0.3) });
  }
  let footDone = false;
  function footReveal(delay) {
    if (footDone) return; footDone = true;
    gsap.timeline({ delay, defaults: { ease: 'reveal' } })
      .fromTo('.foot__arch', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'silk' }, 0)
      .fromTo('.foot__arch img', { scale: 1.3 }, { scale: 1, duration: 2.4 }, 0)
      .to('.foot__outline path', { strokeDashoffset: 0, duration: 2.2, ease: 'silk' }, 0.25)
      .to('.foot__word span', { yPercent: 0, duration: 1.5, stagger: 0.08 }, 0.35)
      .to(['.foot__top', '.foot__bottom'], { opacity: 1, y: 0, duration: 1.1, stagger: 0.1 }, 0.7);
  }

  /* ------------------------------------------------ carrousel des chambres */
  const track = $('.rooms__track');
  track.innerHTML = D.rooms.map(r => `
    <article class="slide" data-slug="${r.slug}" tabindex="0" role="link" aria-label="${r.name}">
      <div class="slide__arch"><img src="${D.photo(r.image)}" alt="${r.name}"></div>
      <div class="slide__meta"><h3 class="slide__name">${r.name}</h3><span class="slide__idx">${r.index}</span></div>
      <div class="slide__info"><span><b>${r.size}</b> m² · ${r.view}</span><span>from <b>${fmt(r.rate)}</b></span></div>
    </article>`).join('');
  const slides = $$('.slide');
  function goSlide(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === st.slide) return null;
    const dir = i > st.slide ? 1 : -1; st.slide = i;
    const step = slides[1].offsetLeft - slides[0].offsetLeft;
    const tl = gsap.timeline({ defaults: { ease: 'silk' } });
    tl.to(track, { x: -i * step, duration: 1.15 }, 0)
      .to('.rooms__bar span', { width: `${((i + 1) / slides.length) * 100}%`, duration: 1.15 }, 0);
    slides.forEach((s, k) => tl.fromTo($('img', s), { xPercent: 8 * dir }, { xPercent: 0, duration: 1.4, ease: 'reveal' }, 0.05 + Math.abs(k - i) * 0.03));
    const num = $('.counter__num');
    tl.to(num, { yPercent: -100 * dir, duration: 0.4, ease: 'power2.in' }, 0)
      .add(() => { num.textContent = String(i + 1).padStart(2, '0'); }, 0.4)
      .fromTo(num, { yPercent: 100 * dir }, { yPercent: 0, duration: 0.6, ease: 'reveal' }, 0.4);
    return tl;
  }
  function rooms() {
    $('[data-next]').addEventListener('click', () => goSlide(st.slide + 1));
    $('[data-prev]').addEventListener('click', () => goSlide(st.slide - 1));
    slides.forEach(s => {
      s.addEventListener('click', () => openRoom(s.dataset.slug, s));
      s.addEventListener('keydown', e => { if (e.key === 'Enter') openRoom(s.dataset.slug, s); });
      s.addEventListener('mouseenter', () => gsap.to($('img', s), { scale: 1.06, duration: 1.2, ease: 'reveal', overwrite: 'auto' }));
      s.addEventListener('mouseleave', () => gsap.to($('img', s), { scale: 1, duration: 1, ease: 'reveal', overwrite: 'auto' }));
    });
    gsap.set(slides.map(s => $('.slide__arch', s)), { clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set(slides.map(s => [$('.slide__meta', s), $('.slide__info', s)]).flat(), { opacity: 0, y: 20 });
    gsap.set($$('.rooms__ctrl, .rooms__bar'), { opacity: 0 });
    ScrollTrigger.create({ trigger: '.rooms', start: 'top 62%', once: true, onEnter: () => {
      slides.forEach((s, k) => {
        gsap.fromTo($('.slide__arch', s), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'silk', delay: 0.15 + k * 0.12 });
        gsap.fromTo($('img', s), { scale: 1.3 }, { scale: 1, duration: 2.1, ease: 'reveal', delay: 0.15 + k * 0.12 });
        gsap.to([$('.slide__meta', s), $('.slide__info', s)], { opacity: 1, y: 0, duration: 1, ease: 'reveal', delay: 0.6 + k * 0.12, stagger: 0.08 });
      });
      gsap.to($$('.rooms__ctrl, .rooms__bar'), { opacity: 1, duration: 1, delay: 0.5, stagger: 0.1 });
    } });
  }

  /* ------------------------------------------------ thermes */
  function thermes() {
    const list = $('.treat'), box = $('.thermes__img');
    list.innerHTML = D.treatments.map((t, i) => `<li data-i="${i}"><span class="treat__name">${t.name}</span><span class="treat__time">${t.time}</span><span class="treat__price">${t.price}</span></li>`).join('');
    box.innerHTML = `<img src="${D.photo(D.treatments[0].image)}" alt="">`;
    let cur = 0;
    const show = i => {
      if (i === cur) return; cur = i;
      const img = document.createElement('img'); img.src = D.photo(D.treatments[i].image); img.alt = '';
      box.appendChild(img);
      gsap.fromTo(img, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.15 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.2, ease: 'silk', onComplete: () => { while (box.children.length > 1) box.firstChild.remove(); } });
    };
    $$('li', list).forEach(li => {
      li.addEventListener('mouseenter', () => { show(+li.dataset.i); gsap.to($('.treat__name', li), { x: 16, duration: 0.8, ease: 'reveal' }); });
      li.addEventListener('mouseleave', () => gsap.to($('.treat__name', li), { x: 0, duration: 0.8, ease: 'reveal' }));
    });
    gsap.from($$('li', list), { opacity: 0, y: 30, duration: 1, stagger: 0.08, ease: 'reveal', scrollTrigger: { trigger: list, start: 'top 85%', once: true } });
    gsap.fromTo(box, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'silk', scrollTrigger: { trigger: box, start: 'top 85%', once: true } });
  }

  /* ------------------------------------------------ page chambre */
  function roomHTML(r) {
    const next = D.rooms[(D.rooms.indexOf(r) + 1) % D.rooms.length];
    return `
      <div class="room__top">
        <div class="room__text">
          <div>
            <a class="room__back" href="#/" data-back><i class="chev chev--l"></i>All rooms</a>
            <h1 class="room__title">${r.name}</h1>
            <p class="room__lead">${r.lead}</p>
            <div class="room__specs">
              <div class="room__spec"><b>${r.size} m²</b><span>Size</span></div>
              <div class="room__spec"><b>${r.view.split(',')[0]}</b><span>View</span></div>
              <div class="room__spec"><b>${r.bed}</b><span>Bed</span></div>
              <div class="room__spec"><b>${r.guests}</b><span>Guests</span></div>
            </div>
          </div>
          <div class="room__price"><p>From<strong>${fmt(r.rate)}</strong>per night, thermes included</p><button class="btn" data-book="${r.slug}"><span class="btn__label">Reserve</span></button></div>
        </div>
        <div class="room__arch"><img src="${D.photo(r.image)}" alt="${r.name}"></div>
      </div>
      <section class="room__gallery">${r.gallery.map(g => `<figure class="mask"><img src="${D.photo(g)}" alt=""></figure>`).join('')}</section>
      <section class="manifesto"><p class="manifesto__text">Next — <a href="#/room/${next.slug}" data-next="${next.slug}"><em>${next.name}</em></a></p></section>`;
  }
  function openRoom(slug, from) {
    const r = D.rooms.find(x => x.slug === slug);
    if (!r || st.busy) return null;
    st.busy = true;
    roomEl.innerHTML = roomHTML(r); roomEl.scrollTop = 0;
    const arch = $('.room__arch', roomEl), img = $('img', arch);
    const title = SplitText.create($('.room__title', roomEl), { type: 'lines,chars', mask: 'lines' });
    gsap.set(title.chars, { yPercent: 115 });
    const parts = $$('.room__back, .room__lead, .room__spec, .room__price', roomEl);
    gsap.set(parts, { opacity: 0, y: 24 });
    const tl = gsap.timeline({ onComplete: () => { st.busy = false; } });
    let at = 0;
    if (from) {
      const src = $('.slide__arch', from), a = src.getBoundingClientRect(), b = arch.getBoundingClientRect();
      const flip = document.createElement('div'); flip.className = 'flip';
      flip.innerHTML = `<img src="${D.photo(r.image)}" alt="">`; document.body.appendChild(flip);
      gsap.set(flip, { left: a.left, top: a.top, width: a.width, height: a.height });
      src.style.visibility = 'hidden';
      gsap.set(roomEl, { opacity: 0 }); roomEl.classList.add('is-open');
      tl.to('.rooms', { opacity: 0.0, duration: 0.6, ease: 'power2.inOut' }, 0)
        .to(flip, { left: b.left, top: b.top, width: b.width, height: b.height, duration: 1.15, ease: 'silk' }, 0.05)
        .fromTo($('img', flip), { scale: 1.06 }, { scale: 1, duration: 1.15, ease: 'silk' }, 0.05)
        .to(roomEl, { opacity: 1, duration: 0.5, ease: 'power1.out' }, 0.7)
        .add(() => { flip.remove(); src.style.visibility = ''; gsap.set('.rooms', { opacity: 1 }); }, 1.22);
      at = 0.95;
    } else {
      roomEl.classList.add('is-open');
      tl.fromTo(roomEl, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'silk' }, 0)
        .fromTo(arch, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'silk' }, 0.3);
      at = 0.6;
    }
    tl.add(() => { st.roomOpen = true; st.room = slug; lock(true); setHeader('light'); }, 0.4)
      .to(title.chars, { yPercent: 0, duration: 1.2, stagger: 0.035, ease: 'reveal' }, at)
      .to(parts, { opacity: 1, y: 0, duration: 1, stagger: 0.07, ease: 'reveal' }, at + 0.25)
      .fromTo(img, { scale: 1.08 }, { scale: 1, duration: 2.6, ease: 'soft' }, at);
    tl.add(() => roomMotion(), at);
    if (location.hash !== `#/room/${slug}`) history.pushState(null, '', `#/room/${slug}`);
    return tl;
  }
  function roomMotion() {
    const T = st.roomTriggers;
    $$('.room__gallery figure', roomEl).forEach(f => {
      gsap.set(f, { clipPath: 'inset(100% 0% 0% 0%)' });
      T.push(ScrollTrigger.create({ scroller: roomEl, trigger: f, start: 'top 90%', once: true, onEnter: () => gsap.fromTo(f, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'silk' }) }));
    });
    $('[data-back]', roomEl).addEventListener('click', e => { e.preventDefault(); closeRoom(); });
    $('[data-next]', roomEl).addEventListener('click', e => { e.preventDefault(); const s = e.currentTarget.dataset.next; curtainTo(() => { teardownRoom(); }, null).add(() => { st.busy = false; openRoom(s); }, 0.85); });
    bindBook(roomEl);
  }
  function teardownRoom() {
    st.roomTriggers.forEach(t => t.kill()); st.roomTriggers = [];
    roomEl.classList.remove('is-open'); roomEl.innerHTML = ''; gsap.set(roomEl, { clearProps: 'opacity,clipPath' });
    st.roomOpen = false; st.room = null; lock(false);
  }
  function closeRoom() {
    if (!st.roomOpen || st.busy) return null;
    st.busy = true;
    const tl = gsap.timeline({ onComplete: () => { st.busy = false; } });
    tl.fromTo(roomEl, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'silk' })
      .add(() => { teardownRoom(); setHeader('light'); });
    if (location.hash.startsWith('#/room')) history.pushState(null, '', '#/');
    return tl;
  }

  /* ------------------------------------------------ réservation */
  const sel = $('.book__room');
  sel.innerHTML = D.rooms.map(r => `<option value="${r.slug}">${r.name} — ${fmt(r.rate)}</option>`).join('');
  const monthName = d => d.toLocaleString('en-GB', { month: 'long', year: 'numeric' });
  const today = new Date(); today.setHours(0, 0, 0, 0);
  st.month = CAPTURE ? new Date(2027, 4, 1) : new Date(today.getFullYear(), today.getMonth(), 1);
  function renderCal() {
    const m = st.month, first = (new Date(m.getFullYear(), m.getMonth(), 1).getDay() + 6) % 7;
    const days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    $('.cal__month').textContent = monthName(m);
    let h = '';
    for (let i = 0; i < first; i++) h += '<span class="day day--blank"></span>';
    for (let d = 1; d <= days; d++) {
      const date = new Date(m.getFullYear(), m.getMonth(), d);
      const past = !CAPTURE && date < today;
      h += `<button class="day" data-d="${d}" ${past ? 'disabled' : ''}><span>${d}</span></button>`;
    }
    $('.cal__grid').innerHTML = h;
    paintRange(false);
  }
  const key = d => new Date(st.month.getFullYear(), st.month.getMonth(), d).getTime();
  function paintRange(anim = true) {
    const [a, b] = st.range;
    $$('.day[data-d]').forEach(el => {
      const t = key(+el.dataset.d);
      const isS = a && t === a, isE = b && t === b, isIn = a && b && t > a && t < b;
      el.classList.toggle('is-start', !!isS); el.classList.toggle('is-end', !!isE); el.classList.toggle('is-in', !!isIn);
    });
    if (anim) {
      const ends = $$('.day.is-start, .day.is-end');
      ends.forEach(el => gsap.fromTo(el, { scale: 0.82 }, { scale: 1, duration: 0.7, ease: 'back.out(2.2)' }));
      gsap.fromTo($$('.day.is-in'), { opacity: 0.2 }, { opacity: 1, duration: 0.5, stagger: 0.04, ease: 'power2.out' });
    }
    updateSum();
  }
  function pickDate(d) {
    const t = key(d);
    if (st.range.length !== 1 || t <= st.range[0]) st.range = [t]; else st.range = [st.range[0], t];
    paintRange(true);
  }
  const sumState = { total: 0 };
  function updateSum() {
    const r = D.rooms.find(x => x.slug === st.bookRoom);
    const [a, b] = st.range;
    const nights = a && b ? Math.round((b - a) / 86400000) : 0;
    const extra = Math.max(0, st.guests - 2) * 60 * nights;
    const total = nights * r.rate + extra;
    $('.sum__nights').textContent = nights ? `${nights} nights × ${fmt(r.rate)}${extra ? ` + guest ${fmt(extra)}` : ''}` : 'Select your dates';
    $('.sum__sub').textContent = nights ? fmt(nights * r.rate + extra) : '—';
    $('.book__confirm').disabled = !nights;
    gsap.to(sumState, { total, duration: 0.9, ease: 'reveal', overwrite: true, onUpdate: () => { $('.sum__total').textContent = sumState.total ? fmt(sumState.total) : '—'; } });
  }
  function guests(delta) {
    st.guests = Math.max(1, Math.min(6, st.guests + delta));
    const n = $('.guests__n');
    gsap.timeline().to(n, { yPercent: -60 * Math.sign(delta), opacity: 0, duration: 0.18, ease: 'power2.in' })
      .add(() => { n.textContent = st.guests; updateSum(); })
      .fromTo(n, { yPercent: 60 * Math.sign(delta), opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'reveal' });
  }
  function openBook(slug) {
    if (st.bookOpen) return null;
    st.bookOpen = true;
    if (slug) { st.bookRoom = slug; sel.value = slug; }
    updateSum();
    gsap.set([book, veil], { visibility: 'visible' }); book.setAttribute('aria-hidden', 'false');
    gsap.set('.book__done', { visibility: 'hidden' });
    const parts = $$('.book__head, .book__field, .cal, .guests, .sum, .book__confirm');
    return gsap.timeline()
      .to(veil, { opacity: 1, duration: 0.7, ease: 'power2.out' }, 0)
      .fromTo(book, { xPercent: 101, x: 0 }, { xPercent: 0, duration: 1.0, ease: 'silk' }, 0)
      .fromTo(parts, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 1, stagger: 0.06, ease: 'reveal' }, 0.4);
  }
  function closeBook(immediate) {
    if (!st.bookOpen) return null;
    st.bookOpen = false; book.setAttribute('aria-hidden', 'true');
    if (immediate) { gsap.set(book, { xPercent: 101 }); gsap.set(veil, { opacity: 0 }); gsap.set([book, veil, '.book__done'], { visibility: 'hidden' }); return null; }
    return gsap.timeline().to(book, { xPercent: 101, duration: 0.8, ease: 'silk' }, 0).to(veil, { opacity: 0, duration: 0.6 }, 0.1)
      .set([book, veil, '.book__done'], { visibility: 'hidden' });
  }
  function confirm() {
    const r = D.rooms.find(x => x.slug === st.bookRoom); const [a, b] = st.range;
    if (!b) return null;
    const f = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
    $('.book__done-text').textContent = `${r.name}, ${f(a)} – ${f(b)}, ${st.guests} guests. Reference OL-${String(a).slice(-6, -2)}. A confirmation is on its way.`;
    const done = $('.book__done'), paths = $$('path', done);
    paths.forEach(p => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
    gsap.set(done, { visibility: 'visible' });
    return gsap.timeline({ defaults: { ease: 'reveal' } })
      .fromTo(done, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'silk' }, 0)
      .to(paths[0], { strokeDashoffset: 0, duration: 1.4, ease: 'silk' }, 0.35)
      .to(paths[1], { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut' }, 1.05)
      .fromTo($$('.book__done-title, .book__done-text'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.6);
  }
  function bindBook(scope = document) {
    $$('[data-book]', scope).forEach(b => b.addEventListener('click', () => openBook(b.dataset.book || st.room || st.bookRoom)));
  }
  function booking() {
    renderCal();
    $('.cal__grid').addEventListener('click', e => { const b = e.target.closest('.day[data-d]'); if (b && !b.disabled) pickDate(+b.dataset.d); });
    $$('.cal__nav').forEach(b => b.addEventListener('click', () => { st.month = new Date(st.month.getFullYear(), st.month.getMonth() + +b.dataset.month, 1); renderCal(); }));
    $$('[data-guests]').forEach(b => b.addEventListener('click', () => guests(+b.dataset.guests)));
    sel.addEventListener('change', () => { st.bookRoom = sel.value; updateSum(); });
    $('.book__confirm').addEventListener('click', confirm);
    $$('[data-close-book]').forEach(b => b.addEventListener('click', () => closeBook()));
    bindBook();
  }

  /* ------------------------------------------------ navigation */
  function targetY(name) {
    if (name === 'top') return 0;
    if (name === 'footer') return ScrollTrigger.maxScroll(window);
    const el = document.getElementById(name);
    return el ? Math.min(ScrollTrigger.maxScroll(window), el.getBoundingClientRect().top + scrollY) : 0;
  }
  function curtainTo(change, y) {
    st.busy = true;
    const path = $('.curtain path'); const L = path.getTotalLength();
    gsap.set(curtain, { visibility: 'visible' });
    return gsap.timeline({ onComplete: () => { st.busy = false; gsap.set(curtain, { visibility: 'hidden' }); } })
      .fromTo(curtain, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'silk' }, 0)
      .fromTo(path, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 0.9, ease: 'silk' }, 0.2)
      .add(() => {
        change && change();
        if (y != null) window.scrollTo(0, typeof y === 'function' ? y() : y);
        ScrollTrigger.update();
      }, 0.82)
      .fromTo(curtain, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.95, ease: 'power3.inOut', immediateRender: false }, 0.95);
  }
  function goTo(name, opts = {}) {
    if (st.roomOpen || st.bookOpen || opts.curtain) {
      st.busy = false;
      return curtainTo(() => { closeBook(true); if (st.roomOpen) teardownRoom(); }, () => targetY(name));
    }
    return gsap.to(window, { scrollTo: targetY(name), duration: 1.6, ease: 'silk' });
  }
  $$('[data-nav]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); goTo(a.dataset.nav); if (location.hash.startsWith('#/room')) history.pushState(null, '', '#/'); }));
  window.addEventListener('popstate', () => {
    const m = location.hash.match(/^#\/room\/([\w-]+)/);
    if (m && m[1] !== st.room) { if (st.roomOpen) teardownRoom(); openRoom(m[1]); } else if (!m && st.roomOpen) closeRoom();
  });

  /* ------------------------------------------------ chargement */
  const loadImgs = () => Promise.all($$('img').map(i => (i.complete ? Promise.resolve() : new Promise(r => { i.onload = i.onerror = r; })).then(() => i.decode && i.decode().catch(() => {}))));
  const preload = () => Promise.all([...new Set([...D.rooms.flatMap(r => [r.image, ...r.gallery]), ...D.treatments.map(t => t.image)])].map(n => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => (i.decode ? i.decode().catch(() => {}).then(r) : r()); i.src = D.photo(n); })));

  const ready = (async () => {
    scrollTo(0, 0); lock(true);
    await document.fonts.ready;
    prepareIntro(); hero(); sections(); rooms(); thermes(); booking();
    await loadImgs(); await preload();
    ScrollTrigger.refresh();
    return true;
  })();
  if (!CAPTURE) ready.then(() => { const tl = playIntro(); if (location.hash.startsWith('#/room')) tl.add(() => window.dispatchEvent(new PopStateEvent('popstate')), '-=0.5'); });

  window.OLEA = {
    ready, playIntro, goSlide, openRoom, closeRoom, openBook, closeBook, pickDate, guests, confirm, goTo, footReveal,
    slideEl: slug => $(`.slide[data-slug="${slug}"]`),
    get slide() { return st.slide; },
    heroEnd: () => ScrollTrigger.getAll().find(t => t.pin && t.trigger.classList.contains('hero')).end,
    y: name => targetY(name),
    room: roomEl,
    tick(t) { gsap.updateRoot(t); ScrollTrigger.update(); }
  };
})();
