/* ==========================================================================
   Aditya Kumar — Portfolio
   Vanilla JS · no dependencies
   1. Helpers
   2. Header & scroll spy
   3. Mobile menu
   4. Scroll reveals
   5. Hero constellation canvas
   6. Hero portrait parallax
   7. Ghost cursors — the signature interaction
   ========================================================================== */
(() => {
  'use strict';

  /* ---------- 1. Helpers ---------- */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 2. Header state & scroll spy ---------- */
  const header = $('#header');
  const navLinks = $$('.nav a[data-nav]');

  const setActive = (id) => {
    navLinks.forEach((a) => {
      const on = a.dataset.nav === id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  };

  let scrollTicking = false;
  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
    if (window.scrollY < window.innerHeight * 0.45) setActive('');
    scrollTicking = false;
  };
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    ['about', 'experience', 'skills', 'contact'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  /* ---------- 3. Mobile menu ---------- */
  const menuToggle = $('#menu-toggle');
  const mobileMenu = $('#mobile-menu');
  let menuOpen = false;

  const setMenu = (open) => {
    menuOpen = open;
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    mobileMenu.toggleAttribute('inert', !open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('no-scroll', open);
    if (open) {
      const first = $('a', mobileMenu);
      if (first) setTimeout(() => first.focus({ preventScroll: true }), 140);
    } else if (mobileMenu.contains(document.activeElement)) {
      menuToggle.focus({ preventScroll: true });
    }
  };

  menuToggle.addEventListener('click', () => setMenu(!menuOpen));
  $$('a', mobileMenu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) setMenu(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 900 && menuOpen) setMenu(false);
  });

  /* ---------- 4. Scroll reveals ---------- */
  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !mqReduce.matches) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- 5. Hero constellation canvas ---------- */
  const initHeroCanvas = () => {
    const canvas = $('#hero-canvas');
    const hero = $('#top');
    if (!canvas || !hero) return;
    const ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, nodes = [], raf = 0, last = 0;
    let running = false, onScreen = true;

    const seed = () => {
      const count = Math.round(clamp((w * h) / 30000, 16, 54));
      nodes = [];
      const palette = ['47,107,255,', '124,92,255,', '255,107,53,', '15,191,127,', '255,77,109,'];
      for (let i = 0; i < count; i++) {
        const accent = Math.random() < 0.22;
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.26,
          vy: (Math.random() - 0.5) * 0.26,
          r: accent ? 2.4 + Math.random() * 1.2 : 1.4 + Math.random() * 1.1,
          c: accent ? pick(palette) : '18,19,42,',
          a: accent ? 0.55 : 0.22
        });
      }
    };

    const draw = (move) => {
      ctx.clearRect(0, 0, w, h);
      const link = Math.min(170, Math.max(110, w * 0.085));
      const link2 = link * link;

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (move) {
          a.x += a.vx; a.y += a.vy;
          if (a.x < -24) a.x = w + 24; else if (a.x > w + 24) a.x = -24;
          if (a.y < -24) a.y = h + 24; else if (a.y > h + 24) a.y = -24;
        }
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < link2) {
            const alpha = (1 - Math.sqrt(d2) / link) * 0.12;
            ctx.strokeStyle = 'rgba(80,110,230,' + alpha.toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        ctx.fillStyle = 'rgba(' + a.c + a.a + ')';
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resize = () => {
      const rect = hero.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      if (!running) draw(false);
    };

    const frame = (now) => {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      if (now - last < 30) return; /* ~30fps is plenty for a slow drift */
      last = now;
      draw(true);
    };
    const start = () => {
      if (running || mqReduce.matches || !onScreen || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();
    start();

    let resizeRaf = 0;
    window.addEventListener('resize', () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => { stop(); resize(); start(); });
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop(); else start();
    });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        onScreen = entries[0].isIntersecting;
        if (onScreen) start(); else stop();
      }, { threshold: 0 });
      io.observe(hero);
    }

    const onReduceChange = () => {
      stop();
      if (mqReduce.matches) draw(false);
      else start();
    };
    if (mqReduce.addEventListener) mqReduce.addEventListener('change', onReduceChange);
  };

  /* ---------- 6. Hero portrait parallax ---------- */
  const initHeroParallax = () => {
    const visual = $('#hero-visual');
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!visual || !fine.matches || mqReduce.matches) return;

    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const tick = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      visual.style.setProperty('--px', cx.toFixed(3));
      visual.style.setProperty('--py', cy.toFixed(3));
      if (Math.abs(tx - cx) < 0.001 && Math.abs(ty - cy) < 0.001) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const onMove = (e) => {
      tx = clamp((e.clientX / window.innerWidth - 0.5) * 2, -1, 1);
      ty = clamp((e.clientY / window.innerHeight - 0.5) * 2, -1, 1);
      start();
    };
    const reset = () => { tx = 0; ty = 0; start(); };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
  };

  /* ---------- 7. Ghost cursors ---------- */
  const initGhostCursors = () => {
    const layer = $('#cursors');
    if (!layer) return;

    /* Each cursor has its own colour, rhythm and wobble so they never move in sync */
    const SPECS = [
      { name: 'Aditya',    color: '#2F6BFF', ease: 0.052, lag: 0.020, wobble: 16, freq: 0.90, phase: 0.4 },
      { name: 'Explorer',  color: '#FF6B35', ease: 0.040, lag: 0.016, wobble: 24, freq: 0.70, phase: 2.1 },
      { name: 'Developer', color: '#0FBF7F', ease: 0.066, lag: 0.026, wobble: 12, freq: 1.15, phase: 4.0 },
      { name: 'Builder',   color: '#FF4D6D', ease: 0.048, lag: 0.018, wobble: 19, freq: 0.82, phase: 5.3 }
    ];

    const mqCoarse = window.matchMedia('(hover: none), (pointer: coarse)');
    const mqNarrow = window.matchMedia('(max-width: 767px)');
    const canRun = () => !mqCoarse.matches && !mqNarrow.matches && !mqReduce.matches;

    let active = false;
    let cursors = [];
    let hotspots = [];
    let raf = 0, lastTime = 0, lastHotspot = 0, running = false;
    let vw = 0, vh = 0;
    const pointer = { x: -9999, y: -9999, active: false };

    /* Interactive targets the cursors can drift toward and "hover" */
    const refreshHotspots = () => {
      const next = [];
      $$('a[href], button:not([disabled]), [data-cursor-hint]').forEach((el) => {
        if (layer.contains(el) || el.closest('[inert]')) return;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none') return;
        const r = el.getBoundingClientRect();
        if (r.width < 4 || r.height < 4) return;
        if (r.bottom < -20 || r.top > vh + 20) return;
        next.push({
          el,
          x: r.left, y: r.top, w: r.width, h: r.height,
          hint: el.dataset.cursorHint || (el.tagName === 'BUTTON' ? 'Click' : 'Open')
        });
      });
      hotspots = next;
    };

    const pickTarget = (s, now) => {
      s.settled = false;
      s.hoverEl = null;
      /* Keep targets apart so cursors explore different parts of the page */
      const others = cursors.filter((c) => c !== s);
      const crowded = (x, y, min) => others.some((c) => Math.hypot(c.tx - x, c.ty - y) < min);
      const inView = hotspots.filter((h) =>
        h.y + h.h > 60 && h.y < vh - 20 && !crowded(h.x + h.w / 2, h.y + h.h / 2, 140)
      );
      /* Around half the time, drift toward something interactive to inspect it */
      if (inView.length && Math.random() < 0.5) {
        const h = pick(inView);
        const padX = Math.min(18, h.w * 0.25);
        const padY = Math.min(12, h.h * 0.25);
        s.tx = clamp(h.x + rand(padX, h.w - padX), 24, Math.max(30, vw - 40));
        s.ty = clamp(h.y + rand(padY, h.h - padY), 84, Math.max(96, vh - 40));
      } else {
        let x = rand(48, Math.max(60, vw - 150));
        let y = rand(92, Math.max(120, vh - 70));
        for (let i = 0; i < 8 && crowded(x, y, 160); i++) {
          x = rand(48, Math.max(60, vw - 150));
          y = rand(92, Math.max(120, vh - 70));
        }
        s.tx = x;
        s.ty = y;
      }
      s.easeNow = s.spec.ease * rand(0.82, 1.28);
      s.retargetAt = now + rand(3200, 6800);
    };

    const makeCursor = (spec, index) => {
      const root = document.createElement('div');
      root.className = 'gc';
      root.style.setProperty('--gc', spec.color);
      root.style.transitionDelay = (0.5 + index * 0.2) + 's';
      root.innerHTML =
        '<span class="gc-ring"></span>' +
        '<span class="gc-arrow"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.6 19.2 11l-6.3 1.9-3 6.4z"/></svg></span>' +
        '<span class="gc-label"><b class="gc-name"></b><span class="gc-hint"></span></span>';
      $('.gc-name', root).textContent = spec.name;
      layer.appendChild(root);

      const x = rand(vw * 0.18, vw * 0.82);
      const y = rand(vh * 0.22, vh * 0.8);
      const s = {
        spec, root,
        ring: $('.gc-ring', root),
        hint: $('.gc-hint', root),
        x, y, rx: x, ry: y, tx: x, ty: y,
        easeNow: spec.ease, settled: false, retargetAt: 0, hoverEl: null,
        phase: spec.phase + rand(-0.3, 0.3)
      };
      pickTarget(s, 0);
      s.retargetAt = 2200 + index * 700; /* stagger the first moves */
      s.root.classList.add('is-on');
      return s;
    };

    const updateCursor = (s, now, dt) => {
      const f = dt / 16.667;
      const k = 1 - Math.pow(1 - s.easeNow, f);
      const kr = 1 - Math.pow(1 - s.spec.lag, f);
      const dx = s.tx - s.x, dy = s.ty - s.y;
      const dist = Math.hypot(dx, dy);

      if (now >= s.retargetAt) pickTarget(s, now);

      /* Organic wobble: offset the goal along the perpendicular while travelling */
      let gx = s.tx, gy = s.ty;
      if (dist > 1) {
        const t = now * 0.001;
        const wob = Math.sin(t * s.spec.freq + s.phase) * s.spec.wobble * Math.min(1, dist / 150);
        gx += (-dy / dist) * wob;
        gy += (dx / dist) * wob;
      }
      s.x += (gx - s.x) * k;
      s.y += (gy - s.y) * k;

      /* Gently step away from the real pointer so the two never fight */
      if (pointer.active) {
        const px = s.x - pointer.x, py = s.y - pointer.y;
        const pd = Math.hypot(px, py);
        if (pd < 120 && pd > 0.01) {
          const push = (1 - pd / 120) * 46 * f;
          s.x += (px / pd) * push;
          s.y += (py / pd) * push;
        }
      }
      s.x = clamp(s.x, 10, Math.max(11, vw - 10));
      s.y = clamp(s.y, 10, Math.max(11, vh - 10));

      /* Trailing ring lags behind the arrow */
      s.rx += (s.x - s.rx) * kr;
      s.ry += (s.y - s.ry) * kr;

      /* Linger for a moment once a target is reached */
      if (dist < 26 && !s.settled) {
        s.settled = true;
        s.retargetAt = Math.max(s.retargetAt, now + rand(650, 2100));
      }

      /* Proximity hover over buttons, links and key elements */
      let hover = null;
      for (let i = 0; i < hotspots.length; i++) {
        const h = hotspots[i];
        if (s.x > h.x - 14 && s.x < h.x + h.w + 14 && s.y > h.y - 14 && s.y < h.y + h.h + 14) {
          hover = h;
          break;
        }
      }
      if (hover !== s.hoverEl) {
        s.hoverEl = hover;
        s.root.classList.toggle('is-hover', !!hover);
        s.hint.textContent = hover ? hover.hint : '';
      }

      s.root.style.transform = 'translate3d(' + s.x.toFixed(2) + 'px,' + s.y.toFixed(2) + 'px,0)';
      s.ring.style.transform = 'translate3d(' + (s.rx - s.x).toFixed(2) + 'px,' + (s.ry - s.y).toFixed(2) + 'px,0)';
    };

    const frame = (now) => {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(48, now - lastTime || 16.667);
      lastTime = now;
      if (now - lastHotspot > 450) {
        lastHotspot = now;
        refreshHotspots();
      }
      for (let i = 0; i < cursors.length; i++) updateCursor(cursors[i], now, dt);
    };

    const start = () => {
      if (running || !active || document.hidden) return;
      running = true;
      lastTime = performance.now();
      lastHotspot = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const onPointerMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onPointerLeave = () => { pointer.active = false; };
    const onVisibility = () => { if (document.hidden) stop(); else start(); };
    const onResize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      cursors.forEach((s) => {
        s.x = clamp(s.x, 10, Math.max(11, vw - 10));
        s.y = clamp(s.y, 10, Math.max(11, vh - 10));
        s.tx = clamp(s.tx, 24, Math.max(30, vw - 40));
        s.ty = clamp(s.ty, 84, Math.max(96, vh - 40));
      });
      refreshHotspots();
    };

    const enable = () => {
      if (active || !canRun()) return;
      active = true;
      vw = window.innerWidth;
      vh = window.innerHeight;
      layer.innerHTML = '';
      refreshHotspots();
      cursors = SPECS.map((spec, i) => makeCursor(spec, i));
      window.addEventListener('resize', onResize, { passive: true });
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('pointerleave', onPointerLeave);
      document.addEventListener('visibilitychange', onVisibility);
      start();
    };

    const disable = () => {
      if (!active) return;
      active = false;
      stop();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      cursors = [];
      hotspots = [];
      pointer.active = false;
      layer.innerHTML = '';
    };

    const onMqChange = () => { if (canRun()) enable(); else disable(); };
    [mqCoarse, mqNarrow, mqReduce].forEach((mq) => {
      if (mq.addEventListener) mq.addEventListener('change', onMqChange);
      else if (mq.addListener) mq.addListener(onMqChange);
    });

    if (canRun()) enable();
    else layer.innerHTML = '';
  };

  /* ---------- Boot ---------- */
  initHeroCanvas();
  initHeroParallax();
  initGhostCursors();
})();
