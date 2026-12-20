/* ==========================================================================
   Aditya Kumar — Portfolio
   Vanilla JS · no dependencies
   1. Helpers      2. Nav & spy      3. Reveals        4. Mobile menu
   5. Hero motion  6. Cursor/glow    7. Command palette 8. Easter eggs
   ========================================================================== */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const root = document.documentElement;

  /* ---------- 1. Helpers ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  const toast = (msg, ms = 2300) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), ms);
  };

  const go = (hash) => {
    const el = hash === '#top' ? document.body : $(hash);
    if (hash === '#top') {
      window.scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' });
      history.replaceState(null, '', location.pathname + location.search);
    } else if (el) {
      el.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', hash);
    }
  };

  /* ---------- 2. Nav state, progress, scroll spy ---------- */
  const nav = $('#nav');
  const progress = $('#progress');
  let ticking = false;

  const onScroll = () => {
    const y = window.scrollY || root.scrollTop;
    nav.classList.toggle('is-scrolled', y > 24);
    const max = root.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1) : 0})`;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });

  const navLinks = $$('.nav-links a[data-nav]');
  const setActive = (id) => {
    navLinks.forEach((a) => {
      const on = a.dataset.nav === id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  };

  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          setActive(navLinks.some((a) => a.dataset.nav === id) ? id : '');
        }
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    ['about', 'work', 'honours', 'toolkit', 'journey', 'contact'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }
  const syncNav = () => { if (window.scrollY < 140) setActive(''); };
  window.addEventListener('scroll', () => { if (window.scrollY < 400) syncNav(); }, { passive: true });
  onScroll();
  syncNav();

  /* ---------- 3. Scroll reveals ---------- */
  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce.matches) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.06 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- 4. Mobile menu ---------- */
  const menuBtn = $('#menu-btn');
  const menu = $('#mobile-menu');
  let menuOpen = false;

  const setMenu = (open) => {
    menuOpen = open;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('no-scroll', open);
    document.body.classList.toggle('menu-open', open);
    if (open) {
      const first = $('a', menu);
      if (first) setTimeout(() => first.focus({ preventScroll: true }), 380);
    } else if (menu.contains(document.activeElement)) {
      menuBtn.focus({ preventScroll: true });
    }
  };
  menuBtn.addEventListener('click', () => setMenu(!menuOpen));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) setMenu(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 980 && menuOpen) setMenu(false);
  });

  // close overlays when any in-page anchor is clicked
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', () => {
      if (menuOpen) setMenu(false);
      if (palOpen) closePal();
    });
  });

  /* ---------- 5. Hero motion: parallax, tilt, magnetic ---------- */
  const hero = $('#top');
  const visual = $('#visual');
  const orbs = $$('.hero-orb');
  const pWrap = $('.portrait-wrap');
  const pShift = $('.portrait-parallax');

  if (hero && visual && pWrap && pShift && fine.matches && !reduce.matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
    const apply = () => {
      pShift.style.transform = `translate3d(${(cx * 16).toFixed(2)}px,${(cy * 11).toFixed(2)}px,0)`;
      pWrap.style.transform = `perspective(1000px) rotateY(${(cx * 5).toFixed(2)}deg) rotateX(${(-cy * 4).toFixed(2)}deg)`;
      orbs.forEach((o, i) => {
        const k = i === 0 ? 1 : -1;
        o.style.transform = `translate3d(${(cx * 26 * k).toFixed(2)}px,${(cy * 20 * k).toFixed(2)}px,0)`;
      });
    };
    const tick = () => {
      cx = lerp(cx, tx, 0.085);
      cy = lerp(cy, ty, 0.085);
      apply();
      if (Math.abs(cx - tx) < 0.0008 && Math.abs(cy - ty) < 0.0008) {
        cx = tx; cy = ty; apply(); raf = null; return;
      }
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(tick); };
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
      ty = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
      start();
    }, { passive: true });
    const reset = () => { tx = 0; ty = 0; start(); };
    hero.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
  }

  // magnetic elements (translate property keeps transform free for tilt/hover)
  if (fine.matches && !reduce.matches) {
    $$('.magnetic').forEach((el) => {
      el.addEventListener('pointerenter', () => el.classList.add('is-mag'));
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = clamp((e.clientX - (r.left + r.width / 2)) * 0.24, -12, 12);
        const y = clamp((e.clientY - (r.top + r.height / 2)) * 0.3, -9, 9);
        el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      });
      el.addEventListener('pointerleave', () => {
        el.classList.remove('is-mag');
        el.style.translate = '';
      });
    });
  }

  /* ---------- 6. Custom cursor + soft glow ---------- */
  const cursor = $('#cursor');
  const glow = $('#glow');
  if (cursor && glow && fine.matches && !reduce.matches) {
    root.classList.add('has-cursor');
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let dx = mx, dy = my, gx = mx, gy = my;
    let seen = false;
    window.addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY; seen = true;
      glow.style.setProperty('--gx', `${mx}px`);
      glow.style.setProperty('--gy', `${my}px`);
    }, { passive: true });
    document.addEventListener('pointerover', (e) => {
      const hot = e.target.closest && e.target.closest('a,button,input,.p-media,.tool-col');
      cursor.classList.toggle('is-hover', !!hot);
    });
    const loop = () => {
      if (seen) {
        dx = lerp(dx, mx, 0.2); dy = lerp(dy, my, 0.2);
        gx = lerp(gx, mx, 0.07); gy = lerp(gy, my, 0.07);
        cursor.style.transform = `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) translate(-50%,-50%)`;
        glow.style.setProperty('--gx', `${gx.toFixed(1)}px`);
        glow.style.setProperty('--gy', `${gy.toFixed(1)}px`);
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- 7. Command palette ---------- */
  const pal = $('#pal');
  const pin = $('#pin');
  const pout = $('#pout');
  const palOpenBtn = $('#pal-open');
  let palOpen = false;
  let palIndex = 0;
  let palResults = [];

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const toggleDusk = () => {
    const on = root.classList.toggle('dusk');
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', on ? '#161512' : '#F2ECE1');
    toast(on ? 'Dusk mode on — press the same code to return to daylight' : 'Back to daylight');
  };

  const copyEmail = async () => {
    const email = 'gamedevaadi@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      toast('Email copied — gamedevaadi@gmail.com');
    } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = email; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast('Email copied — gamedevaadi@gmail.com'); }
      catch (e2) { toast('Email: gamedevaadi@gmail.com'); }
      ta.remove();
    }
  };

  const commands = [
    { icon: 'A', title: 'About', hint: 'A little context — who I am', tag: 'Jump', keys: 'about me intro 01', run: () => go('#about') },
    { icon: 'W', title: 'Selected Work', hint: 'Ten builds & case studies', tag: 'Jump', keys: 'work projects case studies builds 02', run: () => go('#work') },
    { icon: 'H', title: 'Honours', hint: 'Hackathon results & recognition', tag: 'Jump', keys: 'honours awards achievements hackathon medals 03', run: () => go('#honours') },
    { icon: 'T', title: 'Toolkit', hint: 'Tools, cloud & skills I build with', tag: 'Jump', keys: 'toolkit skills tech stack cloud gcp 04', run: () => go('#toolkit') },
    { icon: 'J', title: 'Journey', hint: 'Education, experience & certifications', tag: 'Jump', keys: 'journey education experience timeline certifications certificates 05', run: () => go('#journey') },
    { icon: 'L', title: 'On LinkedIn', hint: 'Latest posts, hackathon wins & community', tag: 'Jump', keys: 'linkedin activity posts feed social 06', run: () => go('#activity') },
    { icon: 'C', title: 'Contact', hint: "Have an idea? Let's build something.", tag: 'Jump', keys: 'contact email hire hello 07', run: () => go('#contact') },
    { icon: '@', title: 'Email Aditya', hint: 'gamedevaadi@gmail.com', tag: 'Open', keys: 'email mail gmail contact', run: () => { window.location.href = 'mailto:gamedevaadi@gmail.com'; } },
    { icon: '⧉', title: 'Copy email address', hint: 'gamedevaadi@gmail.com → clipboard', tag: 'Action', keys: 'copy clipboard email', run: copyEmail },
    { icon: '↗', title: 'Open GitHub', hint: 'github.com/gamedevaadi', tag: 'Open', keys: 'github code repos source', run: () => window.open('https://github.com/gamedevaadi', '_blank', 'noopener') },
    { icon: '↗', title: 'Open LinkedIn', hint: 'linkedin.com/in/adiityakumarrr', tag: 'Open', keys: 'linkedin connect network', run: () => window.open('https://www.linkedin.com/in/adiityakumarrr/', '_blank', 'noopener') },
    { icon: '↓', title: 'Download Résumé', hint: 'PDF · one page', tag: 'Open', keys: 'resume cv pdf download', run: () => { window.location.href = 'assets/Aditya-Kumar-Resume.pdf'; } },
    { icon: '☾', title: 'Toggle dusk theme', hint: 'A darker palette for night owls', tag: 'Theme', keys: 'theme dusk dark night mode konami', run: toggleDusk },
    { icon: '↑', title: 'Back to top', hint: 'Return to the hero', tag: 'Jump', keys: 'top home start', run: () => go('#top') },
    { icon: '?', title: 'Help', hint: 'Tips, shortcuts & a little magic', tag: 'Info', keys: 'help tips shortcuts easter eggs', run: () => { toast('Try typing “okta” or “wish” below — or enter the Konami code anywhere.', 4200); } }
  ];

  const renderPal = (query) => {
    const q = query.trim().toLowerCase();
    palResults = !q ? commands.slice() : commands.filter((c) => (`${c.title} ${c.hint} ${c.keys}`).toLowerCase().includes(q));
    palIndex = Math.min(palIndex, Math.max(palResults.length - 1, 0));
    if (!palResults.length) {
      pout.innerHTML = `<div class="p-empty">No commands match “${esc(query.trim())}”. Try “work”, “email” or “theme”.</div>`;
      return;
    }
    pout.innerHTML = palResults.map((c, i) => `
      <button class="p-item${i === palIndex ? ' is-sel' : ''}" type="button" role="option" aria-selected="${i === palIndex}" data-i="${i}">
        <span class="pi-ic" aria-hidden="true">${esc(c.icon)}</span>
        <span class="pi-txt"><strong>${esc(c.title)}</strong><small>${esc(c.hint)}</small></span>
        <kbd>${esc(c.tag)}</kbd>
      </button>`).join('');
    const sel = $('.p-item.is-sel', pout);
    if (sel) sel.scrollIntoView({ block: 'nearest' });
  };

  const movePal = (dir) => {
    if (!palResults.length) return;
    palIndex = (palIndex + dir + palResults.length) % palResults.length;
    $$('.p-item', pout).forEach((el, i) => {
      const on = i === palIndex;
      el.classList.toggle('is-sel', on);
      el.setAttribute('aria-selected', String(on));
    });
    const sel = $('.p-item.is-sel', pout);
    if (sel) sel.scrollIntoView({ block: 'nearest' });
  };

  const runPal = (i) => {
    const cmd = palResults[i];
    if (!cmd) return;
    closePal();
    setTimeout(() => cmd.run(), 40);
  };

  function openPal() {
    if (!pal) return;
    if (menuOpen) setMenu(false);
    palOpen = true;
    pal.classList.add('is-open');
    pal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    pin.value = '';
    palIndex = 0;
    renderPal('');
    setTimeout(() => pin.focus({ preventScroll: true }), 60);
  }
  function closePal() {
    if (!pal || !palOpen) return;
    palOpen = false;
    pal.classList.remove('is-open');
    pal.setAttribute('aria-hidden', 'true');
    if (!menuOpen) document.body.classList.remove('no-scroll');
  }

  if (pal && pin && pout) {
    if (palOpenBtn) palOpenBtn.addEventListener('click', openPal);
    pal.addEventListener('mousedown', (e) => { if (e.target === pal) closePal(); });
    pin.addEventListener('input', () => {
      palIndex = 0;
      renderPal(pin.value);
      const v = pin.value.trim().toLowerCase();
      if (v === 'okta') toast('👋 Hi Okta — good to see you here.');
      if (v === 'wish') toast('✨ Wish granted. Now go build something.');
    });
    pin.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); movePal(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); movePal(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); runPal(palIndex); }
      else if (e.key === 'Escape') { e.preventDefault(); closePal(); }
    });
    pout.addEventListener('click', (e) => {
      const btn = e.target.closest('.p-item');
      if (btn) runPal(Number(btn.dataset.i));
    });
    pout.addEventListener('pointermove', (e) => {
      const btn = e.target.closest('.p-item');
      if (!btn) return;
      const i = Number(btn.dataset.i);
      if (i !== palIndex) { palIndex = i; $$('.p-item', pout).forEach((el, k) => { el.classList.toggle('is-sel', k === i); el.setAttribute('aria-selected', String(k === i)); }); }
    });
    window.addEventListener('keydown', (e) => {
      if (palOpen) {
        if (e.key === 'Escape') { e.preventDefault(); closePal(); }
        return;
      }
      const tag = (e.target && e.target.tagName || '').toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || (e.target && e.target.isContentEditable);
      if (typing) return;
      if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault(); openPal();
      }
    });
  }

  /* ---------- 8. Easter eggs: Konami "dusk" mode + typed wishes ---------- */
  const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let konamiPos = 0;
  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    konamiPos = key === konami[konamiPos] ? konamiPos + 1 : (key === konami[0] ? 1 : 0);
    if (konamiPos === konami.length) {
      konamiPos = 0;
      toggleDusk();
    }
  });

  // "okta" / "wish" typed anywhere (not inside inputs) → little hello
  let typed = '';
  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-8);
    if (typed.endsWith('okta')) toast('👋 Hi Okta — good to see you here.');
    if (typed.endsWith('wish')) toast('✨ Wish granted. Now go build something.');
  });

  // first-visit hint (once per session)
  try {
    if (fine.matches && !sessionStorage.getItem('ak-hint')) {
      sessionStorage.setItem('ak-hint', '1');
      setTimeout(() => toast('Tip: press “/” to open the command palette', 3600), 2200);
    }
  } catch (err) { /* storage blocked — no hint, no problem */ }
})();
