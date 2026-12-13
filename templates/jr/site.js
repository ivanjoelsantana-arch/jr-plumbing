/* JR Plomberie · JR Plumbing: page interactions. Runs after GSAP, ScrollTrigger, Lenis, SplitType and the CCC engine.
   Bilingual: every word comes from the page itself or from window.JR, so this one file serves both languages. */
(function () {
  const D = document, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const JR = window.JR || {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hover = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  /* ---------- loader handoff ---------- */
  const lenis = window.__lenis;
  if (lenis && !window.__jrReady) lenis.stop();

  /* ---------- language switch: remember where the visitor was, land them in the same spot ---------- */
  const blocks = () => $$('body > header, body > section, body > footer');
  let resume = null;
  try { resume = JSON.parse(sessionStorage.getItem('jrPos') || 'null'); sessionStorage.removeItem('jrPos'); } catch (e) { resume = null; }
  $$('.lang a[data-lang]').forEach(a => a.addEventListener('click', () => {
    try {
      localStorage.setItem('jrLang', a.dataset.lang);
      sessionStorage.setItem('jrSwitch', '1');
      const line = scrollY + innerHeight * 0.35, all = blocks();
      let i = all.findIndex(b => { const r = b.getBoundingClientRect(), top = r.top + scrollY; return line >= top && line < top + r.height; });
      if (i < 0) i = 0;
      const r = all[i].getBoundingClientRect();
      sessionStorage.setItem('jrPos', JSON.stringify({ i, f: (line - (r.top + scrollY)) / Math.max(1, r.height), top: scrollY < 20 }));
    } catch (e) { /* storage blocked: the link still works, the visitor just starts at the top */ }
  }));
  function restore() {
    const p = resume; resume = null;
    if (!p || p.top) return;
    const b = blocks()[p.i]; if (!b) return;
    const r = b.getBoundingClientRect();
    const y = Math.max(0, r.top + scrollY + p.f * r.height - innerHeight * 0.35);
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
    if (hasGsap) ScrollTrigger.update();
  }

  function onReady(fn) { if (window.__jrReady) fn(); else D.addEventListener('jr:ready', fn, { once: true }); }
  onReady(() => {
    if (lenis) lenis.start();
    restore();
    $$('.hx').forEach((el, i) => setTimeout(() => el.classList.add('on'), 260 + i * 110));
    $('#heroMedia').classList.add('on');
    if (hasGsap) setTimeout(() => ScrollTrigger.refresh(), 400);
  });

  /* ---------- smooth anchors ---------- */
  D.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = D.querySelector(id); if (!t) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(id === '#top' ? 0 : t, { offset: id === '#top' ? 0 : -20, duration: 1.5 });
    else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------- nav + mobile bar ---------- */
  const nav = $('#nav'), mbar = $('#mbar');
  const heroEl = $('#top');
  const onScroll = () => {
    nav.classList.toggle('solid', scrollY > 60);
    /* light-on-navy nav while over the deep blue hero, the regular light nav after it */
    if (heroEl) nav.classList.toggle('dark', scrollY < heroEl.offsetHeight - nav.offsetHeight);
    if (mbar) mbar.classList.toggle('on', scrollY > innerHeight * 0.7);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- line reveals (after fonts, so lines break on the real typeface) ---------- */
  const lineEls = $$('[data-lines]'), splits = new Map();
  function split(el) {
    if (!window.SplitType || reduce) return;
    const s = new SplitType(el, { types: 'lines', lineClass: 'ln' });
    s.lines.forEach(l => { const span = D.createElement('span'); while (l.firstChild) span.appendChild(l.firstChild); l.appendChild(span); });
    splits.set(el, s);
  }
  const lio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; el.classList.add('in');
    $$('.ln>span', el).forEach((s, i) => s.style.transitionDelay = (i * 0.09) + 's');
    lio.unobserve(el);
  }), { rootMargin: '0px 0px -10% 0px', threshold: 0.2 });
  (D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve()).then(() => {
    lineEls.forEach(el => { split(el); lio.observe(el); });
    if (hasGsap) ScrollTrigger.refresh();
  });
  let lastW = innerWidth;
  addEventListener('resize', () => {
    if (Math.abs(innerWidth - lastW) < 40) return; lastW = innerWidth;
    splits.forEach((s, el) => { s.revert(); split(el); if (el.classList.contains('in')) el.classList.add('in'); });
  });

  /* ---------- hero: card expands to full-bleed, three rules appear ---------- */
  const hero = $('#top'), media = $('#heroMedia'), img = $('#heroImg'), copy = $('#heroCopy'), shade = $('#heroShade'), hint = $('#heroHint'), chip = $('#heroChip');
  const caps = $$('.hcap');
  const setCaps = p => caps.forEach(c => c.classList.toggle('in', p >= +c.dataset.from && p < +c.dataset.to));
  if (hasGsap && !reduce) {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 761px)', () => {
      gsap.set(media, { top: '17vh', left: '52vw', width: '44vw', height: '66vh', borderRadius: 28 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true, onUpdate: s => setCaps(s.progress) } });
      tl.to(copy, { autoAlpha: 0, y: -90, ease: 'power1.in', duration: 0.22 }, 0)
        .to(hint, { autoAlpha: 0, duration: 0.05 }, 0)
        .to(chip, { autoAlpha: 0, y: 12, duration: 0.08 }, 0)
        .to(media, { top: 0, left: 0, width: () => innerWidth, height: () => innerHeight, borderRadius: 0, ease: 'power2.inOut', duration: 0.42 }, 0.02)
        .fromTo(img, { scale: 1.04 }, { scale: 1, ease: 'power2.inOut', duration: 0.42 }, 0.02)
        .to(shade, { opacity: 1, ease: 'none', duration: 0.14 }, 0.3)
        .to(img, { scale: 1.06, ease: 'none', duration: 0.56 }, 0.44);
      return () => gsap.set(media, { clearProps: 'all' });
    });
    mm.add('(max-width: 760px)', () => {
      const top = () => Math.min(copy.offsetTop + copy.offsetHeight + 22, innerHeight);
      const start = () => ({ top: top(), left: innerWidth * 0.05, width: innerWidth * 0.9, height: Math.max(0, innerHeight * 0.97 - top()), borderRadius: 20 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true, onUpdate: s => setCaps(s.progress) } });
      tl.to(copy, { autoAlpha: 0, y: -60, ease: 'power1.in', duration: 0.2 }, 0)
        .fromTo(media, { top: () => start().top, left: () => start().left, width: () => start().width, height: () => start().height, borderRadius: 20 },
                       { top: 0, left: 0, width: () => innerWidth, height: () => innerHeight, borderRadius: 0, ease: 'power2.inOut', duration: 0.42 }, 0)
        .to(shade, { opacity: 1, ease: 'none', duration: 0.14 }, 0.3)
        .fromTo(img, { scale: 1 }, { scale: 1.06, ease: 'none', duration: 0.56 }, 0.44);
      return () => gsap.set(media, { clearProps: 'all' });
    });
  } else {
    Object.assign(media.style, { top: 0, left: 0, width: '100%', height: '100%', borderRadius: 0 }); shade.style.opacity = 1; caps[0] && caps[0].classList.add('in');
  }

  /* ---------- pain: the call log plays out ---------- */
  const log = $('#callLog');
  if (log) {
    const rows = $$('.cl', log);
    new IntersectionObserver((es, o) => es.forEach(e => {
      if (!e.isIntersecting) return; o.disconnect();
      rows.forEach((r, i) => setTimeout(() => r.classList.add('in'), reduce ? 0 : 250 + i * 520 + (r.classList.contains('win') ? 380 : 0)));
    }), { threshold: 0.35 }).observe(log);
  }

  /* ---------- steps: water runs through the pipe ---------- */
  const steps = $$('.step');
  if (hasGsap && $('#pipe')) {
    ScrollTrigger.create({
      trigger: '#process', start: 'top 62%', end: 'bottom 70%', scrub: 0.6,
      onUpdate: s => {
        const p = s.progress; $('#pipeFill').style.transform = `scaleX(${p})`;
        steps.forEach((st, i) => st.classList.toggle('lit', p >= (i / (steps.length - 1)) * 0.96 + 0.01));
      }
    });
  }
  if (!hasGsap || innerWidth <= 1020) steps.forEach(s => s.classList.add('lit'));

  /* ---------- map: scrolling over it moves the page; a click lets you pan the map ---------- */
  const map = $('#map'), mapHint = $('#mapHint');
  if (map && mapHint) {
    const live = on => { map.classList.toggle('live', on); const f = $('iframe', map); if (f) f.tabIndex = on ? 0 : -1; };
    mapHint.addEventListener('click', () => live(true));
    map.addEventListener('mouseleave', () => live(false));
  }

  /* ---------- work: horizontal pan, pinned ---------- */
  const hpan = $('#hpan'), track = $('#htrack');
  if (hasGsap && hpan && track) {
    const mm2 = gsap.matchMedia();
    mm2.add('(min-width: 761px)', () => {
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      const size = () => { hpan.style.height = (dist() + innerHeight) + 'px'; };
      size();
      const pics = $$('.hp-img img', track);
      const tl = gsap.timeline({ scrollTrigger: { trigger: hpan, start: 'top top', end: 'bottom bottom', scrub: 0.7, invalidateOnRefresh: true, onRefreshInit: size } });
      tl.to(track, { x: () => -dist(), ease: 'none' }, 0)
        .fromTo(pics, { xPercent: 5 }, { xPercent: -5, ease: 'none' }, 0)
        .fromTo('#hprog', { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0);
      return () => { hpan.style.height = ''; };
    });
  }

  /* ---------- before / after ---------- */
  const ba = $('#ba'), range = $('#baRange');
  if (ba && range) {
    let touched = false;
    const set = v => ba.style.setProperty('--p', v + '%');
    range.addEventListener('input', () => { touched = true; set(range.value); });
    range.addEventListener('pointerdown', () => touched = true);
    if (hasGsap && !reduce) {
      const st = { v: 50 };
      ScrollTrigger.create({ trigger: ba, start: 'top 70%', once: true, onEnter: () => {
        if (touched) return;
        gsap.timeline({ onUpdate: () => { if (!touched) { set(st.v); range.value = st.v; } } })
          .to(st, { v: 22, duration: 1.1, ease: 'power3.inOut', delay: 0.4 })
          .to(st, { v: 74, duration: 1.3, ease: 'power3.inOut' })
          .to(st, { v: 50, duration: 1, ease: 'power3.inOut' });
      } });
    }
  }

  /* ---------- reviews: one row, auto-rotating, draggable, with momentum ---------- */
  const rvRows = $('#rvRows');
  if (rvRows) {
    const rows = $$('.rv-row', rvRows).map((row, i) => {
      const tr = $('.rv-track', row);
      [...tr.children].forEach(c => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); tr.appendChild(k); });
      const dir = +row.dataset.dir || -1;
      return { row, tr, dir, base: 34 * dir, x: dir > 0 ? -1 : 0, v: 34 * dir, drag: false, hover: false, half: 0, lx: 0, lt: 0, rv: 0 };
    });
    const measure = () => rows.forEach(r => r.half = r.tr.scrollWidth / 2);
    measure(); addEventListener('resize', measure);
    (D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve()).then(measure);
    rows.forEach(r => {
      if (r.dir > 0) r.x = -r.half / 2;
      r.row.addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        r.drag = true; r.lx = e.clientX; r.lt = performance.now(); r.rv = 0;
        r.row.setPointerCapture(e.pointerId); rvRows.classList.add('dragging');
      });
      r.row.addEventListener('pointermove', e => {
        if (!r.drag) return;
        const now = performance.now(), dx = e.clientX - r.lx, dt = Math.max(1, now - r.lt);
        r.x += dx; r.rv = r.rv * 0.6 + (dx / dt * 1000) * 0.4; r.lx = e.clientX; r.lt = now;
      });
      const up = () => { if (!r.drag) return; r.drag = false; r.v = Math.max(-2600, Math.min(2600, r.rv)); rvRows.classList.remove('dragging'); };
      r.row.addEventListener('pointerup', up); r.row.addEventListener('pointercancel', up);
      if (hover) { r.row.addEventListener('mouseenter', () => r.hover = true); r.row.addEventListener('mouseleave', () => r.hover = false); }
    });
    let visible = false, last = performance.now();
    new IntersectionObserver(es => es.forEach(e => visible = e.isIntersecting), { rootMargin: '200px' }).observe(rvRows);
    const tick = now => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (visible) rows.forEach(r => {
        if (!r.drag) {
          const target = r.hover ? r.base * 0.15 : (reduce ? 0 : r.base);
          r.v += (target - r.v) * Math.min(1, dt * 2.2);
          r.x += r.v * dt;
        }
        if (r.half > 0) { while (r.x > 0) r.x -= r.half; while (r.x <= -r.half) r.x += r.half; }
        r.tr.style.transform = `translate3d(${r.x}px,0,0)`;
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- objections accordion ---------- */
  $$('.oq').forEach(q => {
    const b = $('.oq-btn', q);
    b.addEventListener('click', () => {
      const open = !q.classList.contains('open');
      q.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
      if (hasGsap) setTimeout(() => ScrollTrigger.refresh(), 750);
    });
  });

  /* ---------- statement: slow parallax on the rough-in photo ---------- */
  if (hasGsap && !reduce && $('#stImg')) {
    gsap.fromTo('#stImg', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.statement', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* ---------- area: slow parallax on the van ---------- */
  if (hasGsap && !reduce && $('#areaImg')) {
    gsap.fromTo('#areaImg', { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '#area', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* ---------- text-us form: opens the visitor's own SMS or email app ---------- */
  const form = $('#txtForm');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const via = (e.submitter && e.submitter.dataset.via) || 'sms';
    const msg = $('#tMsg').value.trim(), name = $('#tName').value.trim(), where = $('#tWhere').value.trim();
    if (!msg) { $('#tMsg').classList.add('err'); $('#tMsg').focus(); return; }
    $('#tMsg').classList.remove('err');
    const S = JR.sms || {};
    const body = (S.hi || 'Hi JR Plumbing, ') + msg + (where ? '\n' + (S.where || 'Location: ') + where : '') + (name ? '\n' + (S.from || 'From: ') + name : '');
    location.href = via === 'email'
      ? `mailto:${JR.email}?subject=${encodeURIComponent(S.subject || 'Plumbing request from the website')}&body=${encodeURIComponent(body)}`
      : `sms:${JR.quoteTel}?&body=${encodeURIComponent(body)}`;
  });

  /* ---------- footer: floating particles over the engine's aurora ---------- */
  const cv = $('#fparts');
  if (cv && !reduce) {
    const ctx = cv.getContext('2d'), foot = cv.parentElement;
    let W = 0, H = 0, P = [], run = false, dpr = Math.min(devicePixelRatio || 1, 2);
    const cols = ['95,172,238', '120,190,245', '236,242,250', '70,140,215'];
    const make = (fresh) => ({ x: Math.random() * W, y: fresh ? H + Math.random() * 40 : Math.random() * H, r: 0.6 + Math.random() * 2.1, vy: 10 + Math.random() * 34, a: Math.random() * 6.28, sw: 6 + Math.random() * 22, ss: 0.3 + Math.random() * 0.8, c: cols[(Math.random() * cols.length) | 0], o: 0.35 + Math.random() * 0.6 });
    const size = () => { W = foot.offsetWidth; H = foot.offsetHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); const n = Math.min(130, Math.round(W * H / 8500)); P = Array.from({ length: n }, () => make(false)); };
    size(); addEventListener('resize', size);
    let lt = performance.now();
    const draw = now => {
      if (!run) return;
      const dt = Math.min(0.05, (now - lt) / 1000); lt = now;
      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
      for (const p of P) {
        p.y -= p.vy * dt; p.a += p.ss * dt;
        const x = p.x + Math.sin(p.a) * p.sw, life = Math.min(1, (H - p.y) / 120) * Math.min(1, p.y / (H * 0.5));
        if (p.y < -10) Object.assign(p, make(true));
        const o = Math.max(0, life) * p.o;
        ctx.fillStyle = `rgba(${p.c},${o * 0.16})`; ctx.beginPath(); ctx.arc(x, p.y, p.r * 4.5, 0, 6.283); ctx.fill();
        ctx.fillStyle = `rgba(${p.c},${o})`; ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(draw);
    };
    new IntersectionObserver(es => es.forEach(e => { const was = run; run = e.isIntersecting; if (run && !was) { lt = performance.now(); requestAnimationFrame(draw); } })).observe(foot);
  }
})();
