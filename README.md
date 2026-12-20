# Aditya Kumar — Portfolio

Editorial, motion-driven personal portfolio for **Aditya Kumar**, Aspiring Software Developer and undergraduate at IIT Bhilai.

Live: [adiityakumarrr.vercel.app](https://adiityakumarrr.vercel.app/)

## Highlights

- **Design** — warm paper palette, charcoal ink, a single vermilion accent, Instrument Serif display type paired with Manrope and JetBrains Mono.
- **Hero** — editorial portrait composition with floating cards, a rotating sticker, pointer parallax and subtle tilt.
- **Selected Work** — six case studies (DesignX, Khoj, Medly, Readme-Me, IIT Bhilai Health Centre, Windows 98 Simulator) with real screenshots, categories, tech tags and live/source links.
- **Honours** — dark editorial list of four hackathon results: Gandhi Hackathon (1st), Alpha Arena (2nd), OpenLake 24-Hour Hackathon (3rd) and MLH Hacktoberfest (Top 5 of 31 teams).
- **Toolkit & Journey** — honest skill groups (no progress bars) and a timeline for education, community involvement and activities.
- **Contact** — "Have an idea? Let's build something." with email, LinkedIn, GitHub, location and résumé download.
- **Motion** — CSS reveals, scroll progress, magnetic buttons, a desktop-only cursor ring and a command palette (`/` or `Ctrl/⌘ K`). All of it respects `prefers-reduced-motion` and simplifies on touch devices.
- **Extras** — Konami code (or the palette) toggles a "dusk" theme; try typing `okta` or `wish`.

## Stack

Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies.

```
index.html                  markup + SEO metadata
style.css                   design tokens, layout, motion, responsive + reduced-motion rules
script.js                   reveals, scroll spy, mobile menu, parallax, palette, theme
assets/
  portrait.webp / .jpg      processed portrait photo
  favicon.svg
  Aditya-Kumar-Resume.pdf   downloadable résumé
  projects/*.webp           real project previews
```

## Run locally

```bash
python -m http.server 8765 --directory .
# open http://localhost:8765
```

## Deploy

The site is static and deploys as-is on Vercel (or any static host). Pushing to `main` updates production.

## Accessibility & performance

- Semantic landmarks, skip link, single `h1`, logical heading order, labelled controls and focus-visible styles.
- Images are optimised WebP with explicit dimensions, descriptive alt text and lazy loading below the fold.
- Motion is disabled under `prefers-reduced-motion: reduce`; hover-dependent effects only run on fine pointers.
