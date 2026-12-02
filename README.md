# Limitless Coast — Yassen Aboelhassan

An interactive island world starring **Gojo Satoru**, built as the portfolio of
Yassen Aboelhassan. Four landmarks turn a portfolio into a place you can walk through:

- **Limitless Lookout** — introduction, identity and a quick map of what Yassen builds.
- **Cursed Forge** — every public repository from [github.com/yassen2005](https://github.com/yassen2005),
  each with a custom emblem and a full project dossier.
- **Six Eyes Archive** — skills, toolbelt and an interactive journey timeline.
- **Domain Gate** — the portrait and all original contact channels, social profiles, phone, email and CV. The main island hero also shows the photo and quick-contact links immediately.

Live: **https://yassen2005.github.io/portfolio/**

No framework, no bundler, no build step. Plain HTML, modular CSS and native ES modules,
served directly from the `main` branch with GitHub Pages.

---

## The island

The world is a hand-drawn HTML5 canvas scene at a fixed 1200 × 680 logical resolution,
scaled crisply to any viewport. It renders sky, ocean, shoreline, terrain contours, paths,
structures, vegetation, reflections, particles and Gojo himself — there are no stock assets
or generated imagery in the artwork.

### Gojo Satoru

- White spiked hair with a soft sway, dark glasses with a Six Eyes glint, high-collar dark coat.
- Idle breathing and a two-frame walk cycle with arm/leg swing.
- Click or tap any landmark, path or patch of land to walk there.
- **WASD** / **Arrow keys** for direct movement; clicking cancels the current route.
- **Space** triggers a teleport dash with afterimages, a ripple and a 2.4-second cooldown.
- Arriving at a landmark opens its zone automatically. Quick travel buttons in the station
  dock and the header make exploration effortless on touch screens.

Movement uses a small waypoint graph for landmark-to-landmark travel, direct interpolation
for map clicks, and polygon bounds so Gojo stays on the island.

### Lighting: real dark and light states

The toggle does not invert colours. `js/island.js` owns two separately art-directed palettes:

- **Night** — moonlit teal water, deep indigo-teal sky, stars, aurora bands, fireflies,
  warm lantern and forge glow, cool stone and grass.
- **Sun** — bright coastal sky, sunbeams and drifting clouds, turquoise water, sunlit sand
  and green terrain, warm masonry and paper UI surfaces.

CSS variables drive every interface surface while the canvas palette values are interpolated
frame by frame, so the sky, sea, terrain, buildings, character contrast and particles all
transition together. The choice is saved in `localStorage` and applied before first paint.

---

## GitHub integration

`js/github.js` requests:

```
https://api.github.com/users/yassen2005/repos?per_page=100&type=owner&sort=updated
```

- Results are cached in `sessionStorage` for 15 minutes to stay within the anonymous API limit.
- `js/data.js` supplies curated copy, status, stack, accent and a hand-drawn emblem for every
  known repository. Live facts (language, dates, stars, URLs) override the curated values.
- Any repository added later is generated automatically from its API data, so the Forge always
  reflects the complete public account — including studies, prototypes and empty repos.
- If GitHub is rate-limited or offline, the curated index renders instead. The sync badge in
  the HUD and Forge toolbar reports `LIVE GITHUB`, `CACHED INDEX` or `CURATED INDEX`.
- The refresh button forces a fresh request.

All 12 public repositories are represented, including Tic-Tac-Toe AI, the Global Cancer
Patient analysis, Gym Website, the Java/SQL Library Management System, the .NET marketplace,
the vacuum simulation, the NLP and intrusion-detection studies, and the early archive repos.

Project dossiers are hash-routed (`#/project/<slug>`) and include the full description, stack,
highlights, honest status, dates, a direct repository link and any real demo. The Tic-Tac-Toe
dossier embeds a playable browser port of the original Tkinter minimax opponent.

---

## Contact details preserved

Everything from the original portfolio remains reachable in the Domain Gate, and the portrait plus
primary contact links are also visible straight away in the island hero:

- Email: `yassenshazly253@gmail.com` (`mailto:` link and copy button)
- Phone: `+20 115 947 8308` (`tel:` link)
- WhatsApp: `https://wa.me/2001159478308`
- GitHub: `https://github.com/yassen2005`
- LinkedIn: `https://www.linkedin.com/in/yassen-aboelhassan/`
- Résumé: `resume.html` — a warmer, human, print-ready CV with a browser “Save as PDF” button
- Human CV PDF: `assets/Yassen_Shazly_CV_Human.pdf` (generated from the résumé)
- Original CV: `assets/Yassen_Shazly_CV.pdf` (download)
- Location: Egypt · Africa/Cairo, with a live local clock
- Live site: `https://yassen2005.github.io/portfolio/`
- A compose form that opens the visitor's mail client prefilled. No backend, no false
  “message sent” state.

---

## Structure

```
index.html           Shell, island stage, hero identity card, panels and dialogs
resume.html          Human, print-ready résumé with original PDF link
css/
  tokens.css         Dark/light design tokens
  base.css           Reset, typography, shared primitives
  world.css          Header, island stage, pins, HUD, dock, hero card, footer
  panels.css         Zone panels, Forge ledger, dossiers, Archive, Gate
  resume.css         Editorial résumé layout and print stylesheet
js/
  data.js            Profile, curated project copy, skills and milestones
  github.js          API fetch, caching, merge of live + curated data
  emblems.js         Hand-drawn inline SVG emblem per project
  island.js          Canvas island, Gojo art, movement, dash, palettes
  panels.js          Zone views, project dossiers, sync, contact form
  lab.js             Playable minimax Tic-Tac-Toe specimen
  main.js            Theme, clocks, HUD, travel and toasts
assets/
  profile.jpg                 Portrait
  Yassen_Shazly_CV.pdf        Original downloadable CV
  Yassen_Shazly_CV_Human.pdf  Warmer print-generated CV
```

---

## Run locally

ES modules must be served over HTTP — opening `index.html` with `file://` will be blocked
by browser module CORS rules.

```bash
cd portfolio

# Python 3
python -m http.server 8000

# or Node
npx serve .
```

Then open <http://localhost:8000>. All asset URLs are relative and routing uses URL hashes,
so the site also works nested under `/portfolio/` on GitHub Pages without rewrites.

No install, build or compile command is required.

---

## Publish to GitHub Pages

Pages is already configured for this repository, serving the `main` branch from the root.
To publish changes:

```bash
cd portfolio
git add .
git commit -m "Build the Limitless Coast island portfolio"
git push origin main
```

If you need to clone from scratch first:

```bash
git clone https://github.com/yassen2005/portfolio.git
cd portfolio
```

Pages rebuilds automatically after the push; no workflow file or deployment script is needed.

---

## Accessibility & behaviour

- Landmarks are real buttons as well as canvas targets, so keyboard and touch users can
  travel without pointer precision.
- Panels and dossiers are focus-trapped dialogs: `Esc` closes them, focus returns to the
  island on close, and deep links work on a fresh load.
- `prefers-reduced-motion` freezes ambient animation while keeping movement and controls usable.
- All colour pairings are authored for contrast in both lighting states; no reverse filter is used.
- GitHub sync degrades gracefully, so the portfolio is never empty because of a network failure.
