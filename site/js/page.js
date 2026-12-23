// Behaviour and motion for the inner pages (About, Services, Quality,
// Contact). The homepage has its own script, with the preloader and the
// pinned sequences.
(() => {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- Behaviour that works with or without motion ----------
  const header = $('#top');
  const toggle = $('.menu-toggle');
  const closeMenu = () => { header.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.textContent = 'Menu'; };
  toggle.addEventListener('click', () => {
    const open = header.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  });
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !header.classList.contains('open')) return;
    closeMenu();
    toggle.focus();
  });

  // Videos play only while on screen, and not at all for reduced motion.
  $$('video[data-inview]').forEach((v) => {
    if (reduced.matches) { v.removeAttribute('autoplay'); v.pause(); return; }
    new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }).observe(v);
  });

  // The form hands the message to the visitor's own mail program.
  const form = $('#signup');
  if (form) form.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = $('#email');
    const note = $('#form-note');
    if (!email.value || !email.checkValidity()) { note.textContent = 'Please enter an email address we can reply to.'; email.focus(); return; }
    const name = $('#name')?.value.trim();
    const body = `${$('#msg').value}\n\n${name ? `${name}\n` : ''}Reply to: ${email.value}`;
    location.href = `mailto:inquiries@cedonia.ca?subject=${encodeURIComponent('Project enquiry from the website')}&body=${encodeURIComponent(body)}`;
    note.textContent = 'Your email program should open with the message ready to send.';
  });

  // A sideways row (the equipment list): native scrolling, plus mouse drag.
  const row = $('#row');
  if (row) {
    const rowBar = $('#row-bar');
    const setRowBar = () => {
      const visible = Math.min(1, row.clientWidth / row.scrollWidth);
      const max = Math.max(1, row.scrollWidth - row.clientWidth);
      rowBar.style.width = `${visible * 100}%`;
      rowBar.style.transform = `translateX(${(row.scrollLeft / max) * ((1 - visible) / visible) * 100}%)`;
    };
    row.addEventListener('scroll', setRowBar, { passive: true });
    window.addEventListener('resize', setRowBar);
    setRowBar();
    let drag = null;
    let glide = 0;
    let suppressClick = false;
    row.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      cancelAnimationFrame(glide);
      drag = { x: e.clientX, left: row.scrollLeft, moved: false, v: 0, lastX: e.clientX, lastT: performance.now() };
    });
    const endDrag = () => {
      if (!drag) return;
      const { moved, v } = drag;
      drag = null;
      if (!moved) return;
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
      let speed = reduced.matches ? 0 : -v * 16;
      const step = () => {
        if (Math.abs(speed) < 0.4) { row.classList.remove('is-dragging'); return; }
        row.scrollLeft += speed;
        speed *= 0.93;
        glide = requestAnimationFrame(step);
      };
      step();
    };
    window.addEventListener('pointermove', (e) => {
      if (!drag) return;
      if (e.buttons === 0) { endDrag(); return; }
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 5) { drag.moved = true; row.classList.add('is-dragging'); }
      if (!drag.moved) return;
      row.scrollLeft = drag.left - dx;
      const now = performance.now();
      drag.v = (e.clientX - drag.lastX) / Math.max(1, now - drag.lastT);
      drag.lastX = e.clientX;
      drag.lastT = now;
    });
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    row.addEventListener('click', (e) => { if (suppressClick) { e.preventDefault(); e.stopPropagation(); } }, true);
  }

  // ---------- The motion layer ----------
  const motion = root.classList.contains('motion') && window.gsap && window.ScrollTrigger;
  if (!motion) { root.classList.remove('motion', 'arriving'); return; }
  clearTimeout(window.__cedFallback);
  gsap.registerPlugin(ScrollTrigger);

  let lenis = window.Lenis ? new Lenis({ lerp: 0.1, wheelMultiplier: 0.9 }) : null;
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  // Links within the page glide there.
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (event) => {
    const target = $(a.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    closeMenu();
    if (lenis) lenis.scrollTo(target, { offset: -24, duration: 1.4 }); else target.scrollIntoView({ behavior: 'smooth' });
  }));

  const hero = $('.phero');
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate(self) {
      header.classList.toggle('is-past', self.scroll() > hero.offsetHeight - 60);
      header.classList.toggle('is-hidden', self.direction === 1 && self.scroll() > window.innerHeight * 0.6 && !header.classList.contains('open'));
    },
  });

  const fallback = (error) => {
    console.error('Cedonia motion failed; showing the static page.', error);
    const attempt = (fn) => { try { fn(); } catch (e) { console.error(e); } };
    attempt(() => root.classList.remove('motion', 'arriving'));
    attempt(() => { if (lenis) { const l = lenis; lenis = null; l.destroy(); } });
    attempt(() => root.classList.remove('lenis', 'lenis-stopped', 'lenis-smooth'));
    attempt(() => ScrollTrigger.getAll().forEach((st) => attempt(() => st.kill(true))));
    attempt(() => gsap.set('.line, .phero__media, .phero__media > *, .eyebrow, .phero__row, .top, .w, .svc__rule, .pills li, .reveal, .bar b, #giant, .stat .plus', { clearProps: 'all' }));
    attempt(() => $$('[data-count]').forEach((el) => { el.textContent = el.dataset.count + (el.dataset.suffix || ''); }));
  };

  const cap = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
  cap(document.fonts.ready, 2500).then(() => { try {
    // ---------- Arrival: the panel lifts, the hero comes into focus ----------
    const lines = $$('.phero .line');
    gsap.set(lines, { yPercent: 110 });
    gsap.set('.phero__media > *', { scale: 1.14, filter: 'blur(18px) saturate(0.8) brightness(0.65)' });
    gsap.set(['.eyebrow', '.phero__row'], { autoAlpha: 0, y: 14 });
    const enter = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.05 });
    if (root.classList.contains('arriving')) {
      const wipe = $('#wipe');
      wipe.style.transition = 'none';
      enter.fromTo(wipe, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.8, ease: 'power4.inOut', onStart: () => root.classList.remove('arriving'), onComplete: () => {
        // Back to its resting place at once: with the CSS transition on, it
        // would sweep down over the page again.
        gsap.set(wipe, { clearProps: 'clipPath' });
        void wipe.offsetHeight;
        wipe.style.transition = '';
      } });
    }
    enter
      .to('.phero__media > *', { scale: 1.05, filter: 'blur(4px) saturate(0.8) brightness(1)', duration: 1.6, clearProps: 'filter' }, '<0.2')
      .to('.eyebrow', { autoAlpha: 1, y: 0, duration: 0.7 }, '<0.1')
      .to(lines, { yPercent: 0, duration: 1.1, stagger: 0.1 }, '<0.05')
      .to('.phero__row', { autoAlpha: 1, y: 0, duration: 0.8 }, '<0.4');

    // The hero: title lifts and the picture sinks as the page moves on.
    const out = { trigger: '.phero', start: 'top top', end: 'bottom top', scrub: 0.4 };
    gsap.to('.phero__media', { yPercent: 14, ease: 'none', scrollTrigger: out });
    gsap.to('.phero h1', { y: () => -window.innerHeight * 0.08, ease: 'none', scrollTrigger: out });

    // Headings below the hero rise in line by line.
    $$('h2.display').forEach((h) => {
      const rise = $$('.rise', h);
      if (rise.length) gsap.from(rise, { yPercent: 110, duration: 1, stagger: 0.09, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
    });
    const giant = $('#giant');
    if (giant) gsap.from(giant, { yPercent: 100, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: giant, start: 'top 98%' } });

    // Statement: its words light up as the reader reaches them.
    $$('.statement p').forEach((p) => {
      const text = p.textContent.trim();
      p.innerHTML = text.split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
      gsap.fromTo($$('.w', p), { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 45%', scrub: 0.4 } });
    });

    // Figures count up when they arrive; the red plus snaps on after.
    $$('.stat').forEach((card) => {
      const el = $('[data-count]', card);
      if (!el) return;
      const to = parseFloat(el.dataset.count);
      const from = parseFloat(el.dataset.from || '0');
      const suffix = el.dataset.suffix || '';
      const plus = $('.plus', card);
      const n = { v: from };
      el.textContent = from + suffix;
      const tl = gsap.timeline({ paused: true });
      tl.to(n, { v: to, duration: 1.6, ease: 'expo.out', onUpdate: () => { el.textContent = Math.round(n.v) + suffix; } });
      if (plus) {
        gsap.set(plus, { scale: 0, rotate: -90, transformOrigin: '50% 50%' });
        tl.to(plus, { scale: 1, rotate: 0, duration: 0.45, ease: 'power3.out' }, 0.95);
      }
      ScrollTrigger.create({ trigger: card, start: 'top 88%', once: true, onEnter: () => tl.play() });
    });

    // Services: each row's rule draws across, then its tags drop in.
    $$('.svc').forEach((svc) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: svc, start: 'top 82%' } });
      tl.from($$('.svc__n, h2, p', svc), { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.06, ease: 'expo.out' }, 0)
        .from($$('.pills li', svc), { y: 12, autoAlpha: 0, duration: 0.5, stagger: 0.035, ease: 'power3.out' }, 0.2);
    });
    gsap.utils.toArray('.svc').forEach((svc) => {
      const rule = document.createElement('i');
      rule.className = 'svc__rule';
      rule.setAttribute('aria-hidden', 'true');
      svc.prepend(rule);
      gsap.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: svc, start: 'top 85%' } });
    });

    // Cards and blocks marked .reveal rise in, a few at a time.
    gsap.set('.reveal', { autoAlpha: 0 });
    ScrollTrigger.batch('.reveal', {
      start: 'top 88%',
      once: true,
      onEnter: (els) => gsap.fromTo(els, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.1, ease: 'expo.out', overwrite: true }),
    });

    // Equipment: the travel bars fill as the row arrives.
    if ($('.bar b')) gsap.from('.bar b', { scaleX: 0, duration: 1.2, stagger: 0.015, ease: 'expo.out', scrollTrigger: { trigger: '#row', start: 'top 80%' } });

    ScrollTrigger.refresh();
  } catch (error) { fallback(error); } });
})();
