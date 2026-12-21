/* ==========================================================================
   Aditya Kumar — Portfolio
   Vanilla JS · no dependencies
   1. Helpers
   2. Header & scroll spy
   3. Mobile menu
   4. Agent cursors
   5. Section construction
   6. Portrait parallax
   7. Snowfall
   ========================================================================== */
(() => {
  'use strict';

  /* ---------- 1. Helpers ---------- */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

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

  /* theme toggle */
  const themeToggle = $('#theme-toggle');
  const root = document.documentElement;
  const themeMeta = $('meta[name="theme-color"]');
  const applyTheme = (dark, persist) => {
    if (dark) root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    themeToggle.setAttribute('aria-pressed', String(dark));
    themeToggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    if (themeMeta) themeMeta.setAttribute('content', dark ? '#12141C' : '#FFFFFF');
    if (persist) {
      try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
    }
  };
  let isDark = root.dataset.theme === 'dark';
  applyTheme(isDark, false);
  themeToggle.addEventListener('click', () => {
    isDark = !isDark;
    applyTheme(isDark, true);
  });

  /* ---------- 4. Agent cursors ---------- */
  const mqCoarse = window.matchMedia('(hover: none), (pointer: coarse)');
  const mqNarrow = window.matchMedia('(max-width: 767px)');
  const canRunAgents = () => !mqCoarse.matches && !mqNarrow.matches && !mqReduce.matches;

  const AGENT_SPECS = [
    { id: 'designer', name: 'Designer', color: '#2F6BFF' },
    { id: 'developer', name: 'Developer', color: '#E8511B' },
    { id: 'artist', name: 'Visual Artist', color: '#0FBF7F' },
    { id: 'director', name: 'Creative Director', color: '#FF4D6D' }
  ];

  let agentLayer = null;
  let agents = [];

  const ensureAgents = () => {
    if (!agentLayer) {
      agentLayer = document.createElement('div');
      agentLayer.className = 'agents';
      agentLayer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(agentLayer);
    }
    if (agents.length) return;
    agents = AGENT_SPECS.map((spec) => {
      const el = document.createElement('div');
      el.className = 'agent';
      el.style.setProperty('--ac', spec.color);
      el.innerHTML =
        '<span class="agent-ring"></span>' +
        '<span class="agent-dot"></span>' +
        '<span class="agent-label"><b></b><span class="agent-action"></span></span>';
      $('b', el).textContent = spec.name;
      agentLayer.appendChild(el);
      return {
        ...spec, el,
        actionEl: $('.agent-action', el),
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.5,
        queue: Promise.resolve()
      };
    });
  };

  const clearAgents = () => {
    if (agentLayer) agentLayer.remove();
    agentLayer = null;
    agents = [];
  };

  const moveAgent = (a, x, y, dur) => new Promise((resolve) => {
    const sx = a.x, sy = a.y;
    const dx = x - sx, dy = y - sy;
    const len = Math.hypot(dx, dy) || 1;
    const bow = Math.min(110, len * 0.2) * (a.id === 'artist' || a.id === 'director' ? -1 : 1);
    const cx = (sx + x) / 2 - (dy / len) * bow;
    const cy = (sy + y) / 2 + (dx / len) * bow;
    const t0 = performance.now();
    const tick = (now) => {
      const t = clamp((now - t0) / dur, 0, 1);
      const e = easeInOutCubic(t);
      const bx = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * cx + e * e * x;
      const by = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * cy + e * e * y;
      a.el.style.transform = 'translate3d(' + bx.toFixed(2) + 'px,' + by.toFixed(2) + 'px,0)';
      if (t < 1) requestAnimationFrame(tick);
      else { a.x = x; a.y = y; resolve(); }
    };
    requestAnimationFrame(tick);
  });

  const clickAgent = async (a) => {
    a.el.classList.add('is-clicking');
    const ripple = document.createElement('span');
    ripple.className = 'agent-ripple';
    a.el.appendChild(ripple);
    await wait(170);
    a.el.classList.remove('is-clicking');
    setTimeout(() => ripple.remove(), 620);
    await wait(130);
  };

  const focusPoint = (rect) => ({
    x: clamp(rect.right - Math.min(rect.width * 0.1, 26), 26, window.innerWidth - 26),
    y: clamp(rect.top + Math.min(rect.height * 0.22, 42), 86, window.innerHeight - 26)
  });

  const runBeat = async (a, beat) => {
    const el = beat.el;
    if (!el || !el.isConnected) return;
    const rect = el.getBoundingClientRect();
    if (rect.bottom < 80 || rect.top > window.innerHeight - 30) return;
    const p = focusPoint(rect);
    a.actionEl.textContent = beat.action || '';
    a.el.classList.toggle('is-flipped', p.x > window.innerWidth - 240);
    a.el.classList.add('is-active');
    await moveAgent(a, p.x, p.y, 680 + Math.random() * 200);
    await wait(170);
    await clickAgent(a);
    if (beat.framed) {
      el.style.setProperty('--frame', a.color);
      el.classList.add('is-framed');
      setTimeout(() => el.classList.remove('is-framed'), 1000);
    }
  };

  const runAgents = (beats, teamIds) => {
    if (!canRunAgents() || !beats.length) return;
    ensureAgents();
    const team = teamIds.map((id) => agents.find((a) => a.id === id)).filter(Boolean);
    if (!team.length) return;
    beats.forEach((beat, i) => {
      const a = team[i % team.length];
      const delay = i * 330;
      setTimeout(() => {
        a.queue = a.queue.then(() => runBeat(a, beat));
      }, delay);
    });
    const finishAt = beats.length * 330 + 1800;
    setTimeout(() => {
      team.forEach((a) => {
        a.queue = a.queue.then(async () => {
          await wait(420);
          a.el.classList.remove('is-active');
        });
      });
    }, finishAt);
  };

  const onAgentMqChange = () => {
    if (canRunAgents()) return;
    clearAgents();
  };
  [mqCoarse, mqNarrow, mqReduce].forEach((mq) => {
    if (mq.addEventListener) mq.addEventListener('change', onAgentMqChange);
    else if (mq.addListener) mq.addListener(onAgentMqChange);
  });

  /* ---------- 5. Section construction ---------- */
  const BEATS = {
    about: [
      { sel: '.about-lead .display', action: 'setting type', framed: true },
      { sel: '.about-body p', action: 'writing copy' },
      { sel: '.facts', action: 'aligning grid' }
    ],
    experience: [
      { sel: '.section-intro .display', action: 'laying out' },
      { sel: '.timeline .tl-item:nth-child(1)', action: 'building timeline' },
      { sel: '.award:nth-child(1)', action: 'marking wins', framed: true },
      { sel: '.cert-list', action: 'filing certs' }
    ],
    skills: [
      { sel: '.section-intro .display', action: 'setting type' },
      { sel: '.skill-grid', action: 'arranging tools' },
      { sel: '.skills-also', action: 'adding notes' }
    ],
    contact: [
      { sel: '.contact-title', action: 'composing', framed: true },
      { sel: '.contact-email', action: 'wiring mail' },
      { sel: '.contact-links', action: 'linking out' }
    ]
  };
  const TEAMS = {
    about: ['designer', 'artist'],
    experience: ['developer', 'director', 'designer'],
    skills: ['developer', 'artist'],
    contact: ['director', 'designer']
  };

  const constructSection = (section) => {
    const items = $$('[data-reveal]', section);
    if (!items.length) return;
    if (!canRunAgents()) {
      items.forEach((el) => el.classList.add('is-in'));
      return;
    }
    items.forEach((el, i) => setTimeout(() => el.classList.add('is-in'), 160 + i * 170));
    const beats = (BEATS[section.id] || [])
      .map((b) => ({ ...b, el: $(b.sel, section) }))
      .filter((b) => b.el);
    runAgents(beats, TEAMS[section.id] || ['designer', 'developer']);
  };

  const initConstruction = () => {
    const sections = $$('main .section, .contact');
    if (!('IntersectionObserver' in window) || mqReduce.matches) {
      $$('[data-reveal]').forEach((el) => el.classList.add('is-in'));
      return;
    }
    sections.forEach((section) => {
      if (!$$('[data-reveal]', section).length) return;
      let built = false;
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || built) return;
          built = true;
          io.disconnect();
          constructSection(section);
        });
      }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
      io.observe(section);
    });
  };

  const heroCameo = () => {
    if (!canRunAgents()) return;
    setTimeout(() => {
      runAgents([
        { el: $('.hero-title'), action: 'setting type' },
        { el: $('.portrait'), action: 'framing portrait', framed: true },
        { el: $('.hero-actions'), action: 'polishing' }
      ].filter((b) => b.el), ['designer', 'director']);
    }, 1100);
  };

  /* ---------- 6. Portrait parallax ---------- */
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

  /* ---------- 7. Snowfall ---------- */
  const initSnow = () => {
    const canvas = $('#snow');
    if (!canvas) return;
    const ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1, flakes = [], raf = 0, last = 0, running = false;
    let px = 0, py = 0, tx = 0, ty = 0;
    const mqFine = window.matchMedia('(hover: hover) and (pointer: fine)');

    /* One soft flake sprite, reused at every depth */
    const sprite = (() => {
      const size = 96;
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      grad.addColorStop(0, 'rgba(255,255,255,.95)');
      grad.addColorStop(.32, 'rgba(238,244,255,.6)');
      grad.addColorStop(.68, 'rgba(176,198,232,.2)');
      grad.addColorStop(1, 'rgba(160,185,225,0)');
      g.fillStyle = grad;
      g.beginPath(); g.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2); g.fill();
      return c;
    })();

    const seed = () => {
      const count = Math.round(clamp((w * h) / 14000, 70, 170));
      flakes = [];
      for (let i = 0; i < count; i++) {
        const z = Math.pow(Math.random(), 0.85); /* depth: 0 far → 1 near */
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          z,
          r: 0.8 + z * 2.8,
          vy: 12 + z * 54,
          sway: 6 + z * 22,
          freq: 0.25 + Math.random() * 0.7,
          phase: Math.random() * Math.PI * 2,
          a: 0.12 + z * 0.55
        });
      }
    };

    const draw = (now, move) => {
      const dt = move ? Math.min(48, now - last) / 1000 : 0;
      last = now;
      const t = now / 1000;
      px += (tx - px) * 0.045;
      py += (ty - py) * 0.045;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (move) {
          f.y += f.vy * dt;
          f.x += Math.sin(t * f.freq + f.phase) * f.sway * dt;
          if (f.y > h + 50) { f.y = -50; f.x = Math.random() * w; }
          if (f.x < -60) f.x = w + 60; else if (f.x > w + 60) f.x = -60;
        }
        const s = f.r * 7.5;
        const ox = px * f.z * 16, oy = py * f.z * 10;
        ctx.globalAlpha = f.a;
        ctx.drawImage(sprite, f.x - s / 2 + ox, f.y - s / 2 + oy, s, s);
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      if (!running) draw(performance.now(), false);
    };

    const frame = (now) => {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      draw(now, true);
    };
    const start = () => {
      if (running || mqReduce.matches || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      ctx.clearRect(0, 0, w, h);
    };

    resize();
    start();

    let resizeRaf = 0;
    window.addEventListener('resize', () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(resize);
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop(); else start();
    });

    if (mqFine.matches) {
      window.addEventListener('pointermove', (e) => {
        tx = (e.clientX / window.innerWidth - 0.5) * 2;
        ty = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
      document.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
    }

    const onReduce = () => { if (mqReduce.matches) stop(); else start(); };
    if (mqReduce.addEventListener) mqReduce.addEventListener('change', onReduce);
  };

  /* ---------- Boot ---------- */
  initConstruction();
  heroCameo();
  initHeroParallax();
  initSnow();
})();
