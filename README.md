# Aditya Kumar — Portfolio

Minimal, editorial personal portfolio for **Aditya Kumar**, software engineer and Mechanical Engineering undergraduate at IIT Bhilai.

Live: [adiityakumarrr.vercel.app](https://adiityakumarrr.vercel.app/)

## Highlights

- **Design** — bright paper white with ink navy and a vivid accent system (electric blue, violet, coral, orange, fresh green, sunny yellow). Bricolage Grotesque display type paired with Instrument Serif accents, Manrope body copy and JetBrains Mono labels. Soft gradients, fine rules instead of card clutter, and a consistent spacing scale.
- **Sections** — only what matters: Hero, About, Experience & Community (timeline + recognition + certifications), Skills (grouped tags, no progress bars) and Contact.
- **Hero** — staggered display headline reveal, portrait in an arched gradient frame with sunny stickers and pointer parallax, and a lightweight colourful constellation canvas in the background.
- **Ghost cursors** — the signature interaction: four autonomous decorative cursors (Aditya, Explorer, Developer, Builder), each with its own colour, speed, wobble and trailing ring. They drift organically around the viewport, drift toward and "hover" buttons and links, and step away from the real pointer. Disabled on small/touch screens and under reduced motion.
- **Navigation** — fixed header that gains a soft blur on scroll, animated active-section underline, and a full-screen mobile menu with focus handling and `inert`.
- **Motion** — subtle reveals, button micro-interactions and smooth scrolling. Everything respects `prefers-reduced-motion`; the canvas pauses off-screen and when the tab is hidden.

## Stack

Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies.

```
index.html                  markup + SEO metadata + structured data
style.css                   design tokens, layout, components, ghost cursors, responsive + reduced-motion rules
script.js                   header/scroll spy, mobile menu, reveals, hero canvas, parallax, ghost cursors
assets/
  portrait.webp / .jpg      portrait photo
  favicon.svg
  Aditya-Kumar-Resume.pdf   downloadable résumé
```

## Run locally

```bash
python -m http.server 8765 --directory .
# open http://localhost:8765
```

## Deploy

The site is static and deploys as-is on Vercel (or any static host). Pushing to `main` updates production.

## Accessibility & performance

- Semantic landmarks, skip link, single `h1`, logical heading order, labelled controls, descriptive alt text and visible focus styles.
- Body text and muted metadata meet WCAG AA contrast; ghost cursors are `aria-hidden` and `pointer-events: none` so they never block clicks or selection.
- The canvas is DPR-capped, throttled to ~30fps, paused off-screen or when hidden, and drawn once (static) under reduced motion.
- Ghost-cursor listeners and animation frames are removed when the effect is disabled (resize below 768px, coarse pointer, reduced motion) and re-attached when conditions allow.
