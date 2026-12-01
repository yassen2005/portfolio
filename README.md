# Signal Atlas — Yassen Aboelhassan

A violet, AI-inspired portfolio that maps **every public GitHub repository** as a node in a
living atlas. Each node opens a dedicated, shareable **dossier** with its story, stack,
highlights, honest status and links to source / live builds.

Live: **https://yassen2005.github.io/portfolio/**

No build step, no framework, no bundler. Plain HTML, modular CSS and native ES modules,
deployed directly from this repository with GitHub Pages.

---

## Concept

The site rejects the usual grid of identical project cards. Instead:

- **The hero** is a neural field — a canvas-drawn constellation of project signals with a
  glowing "YS" core. It reacts subtly to the pointer and switches off for reduced-motion users.
- **The atlas** plots all repositories on a SVG neural map. Hovering a node highlights the
  matching index row, and filters dim unrelated signals.
- **The index** is a dense, editorial list — every repository gets a custom SVG emblem in its
  own accent colour, not a stock thumbnail.
- **The dossier** is a full-screen, hash-routed view (`#/atlas/<slug>`) with a two-column
  layout: narrative and signal notes on the left, a live node readout, stack and actions on
  the right. It is deep-linkable, keyboard-trappable and closes with Escape.
- **The lab** embeds a playable minimax Tic-Tac-Toe opponent inside that project's dossier —
  a browser port of the original Tkinter game.

The palette is a single cohesive deep-violet dark theme: near-black indigo surfaces, layered
glass panels, violet-to-mint gradients, fine grid textures and deliberate motion. There is no
light-theme toggle — the dark atlas is the identity.

---

## Live GitHub integration

`js/github.js` fetches:

```
https://api.github.com/users/yassen2005/repos?per_page=100&sort=updated
```

- Results are cached in `sessionStorage` for 15 minutes to stay within the anonymous API limit.
- `js/data.js` supplies curated copy, status, stack, accent colour and a hand-drawn emblem for
  every known repository. Live facts (language, dates, stars, URLs) override the curated values.
- Any **new** repository that is not yet curated is generated automatically from its API data,
  so the atlas always reflects the complete public account.
- If GitHub is rate-limited or offline, the curated index is shown instead — no empty state,
  no broken page. The sync badge in the hero and the atlas toolbar reports the active source.
- The refresh button (and the "Refresh GitHub index" palette command) forces a fresh request.

Every public repository is included, including prototypes, studies, README-only and empty
repositories. Honest labels are used throughout (`Live`, `Shipped`, `Study`, `Prototype`,
`Playable here`, `Empty`) and no demo link is fabricated. The two repositories without working
deployments have no live-demo link.

---

## Structure

```
index.html          Markup, content and section structure
css/
  tokens.css        Design tokens: colours, type, spacing, z-index, motion
  base.css          Reset, typography, buttons, chips, reveal, reduced motion
  site.css          Header, hero, brief, capabilities, trace, contact, footer
  atlas.css         Filters, neural map, index rows, dossier, lab, palette
js/
  data.js           Profile, curated project metadata and emblems selection
  github.js         API fetch, caching, merge of live + curated data
  emblems.js        Hand-drawn inline SVG emblems (one per project)
  atlas.js          Filtering, map, index rows, dossier routing, sync
  lab.js            Playable minimax Tic-Tac-Toe specimen
  app.js            Shell: navigation, canvas field, clocks, palette, contact
assets/
  profile.jpg       Portrait
  Yassen_Shazly_CV.pdf  Downloadable CV
```

All project detail views are generated from `js/data.js` + the GitHub API. To add a project,
add an entry to `projects` in `js/data.js` (or just push a new repository and let the automatic
fallback handle it).

---

## Run locally

Because the site uses ES modules, it must be served over HTTP (opening `index.html` directly
with `file://` will be blocked by the browser's module CORS rules).

```bash
# Python 3
python -m http.server 8000

# or Node (npx)
npx serve .
```

Then open <http://localhost:8000>.

The page also works when nested under a path (as on GitHub Pages at `/portfolio/`) because all
asset URLs are relative and routing uses URL hashes — no server rewrites are needed.

---

## Deploy

GitHub Pages is already configured for this repository, serving the `main` branch from the
root folder. To publish changes:

```bash
git add .
git commit -m "Describe the change"
git push origin main
```

Pages rebuilds automatically. No build command or workflow file is required.

---

## Accessibility & behaviour notes

- Keyboard shortcuts: `Ctrl/⌘ + K` opens the command palette, `Esc` closes the palette,
  dossier or mobile menu. Arrow keys and Enter navigate palette results.
- Focus is moved into and restored out of the dossier and palette; focus is trapped while a
  dialog is open.
- `prefers-reduced-motion` disables the canvas loop, typewriter, marquee, scan line and
  reveal animations.
- The contact form opens the visitor's mail client with a prefilled message — there is no
  backend and no false "message sent" state.
- All contact details from the previous portfolio are preserved: email, phone, WhatsApp,
  GitHub, LinkedIn, location, local clock and the downloadable CV.
