# Coir-Shield website

Static website for the Coir-Shield entry to the Conrad Challenge 2026-27 (The Water Challenge).
Plain HTML, CSS and vanilla JavaScript. Vite is the only dependency.

## How it is organised

| Path | What it is |
| --- | --- |
| `src/content.js` | **Every word, number and provenance tag.** Edit this file to change facts. |
| `src/render/` | Turns `content.js` into HTML at build time (layout only, no facts). |
| `src/styles.css` | The brand system (see `BRAND.md`). |
| `src/main.js` | Menu, tabs, the glasses test and the Home scroll scene. The site works without it. |
| `src/puck.js` | The 3D puck (WebGL, no library). |
| `src/atoms.js` | The magnified reactions: ball-and-stick models on a 2D canvas, one scene per layer. Text for them is `zones[].atoms` in `src/content.js`. |
| `public/coir.webp`, `public/glass/day.webp` | Evidence page: the coir close-up and the one-day glass. The fibre and arsenic drawings are built in `src/render/svg.js` from the numbers in `src/content.js`. |
| `public/team/*.webp` | Team tiles. Swap for portraits by editing `pages.team.members.list` in `src/content.js`. |
| `public/glass/0–7.webp` | The rendered glass. 0 is empty, 1–5 lower the test strip, 5–7 turn it from pale to rust. |
| `internal/` | Team notes, never published. `open-items.md` lists the facts still missing. |
| `*.html` (six files) | Empty page shells. Vite fills them from `content.js`. |
| `vite.config.js` | The build, including the small plugin that pre-renders the pages. |
| `scripts/verify.mjs` | Checks links, provenance tags and banned terms in the built site. |
| `public/` | Favicon, logo mark and the still images shown until the 3D starts. |

## Run it on your computer

You need [Node.js](https://nodejs.org) version 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open the address it prints (usually http://localhost:5173). The page reloads when you save `content.js`.

## Check it before you publish

```bash
npm run build
```

```bash
npm run verify
```

`verify` fails if a link is broken, a number in `content.js` has no source mark, or a mark, status label, placeholder or banned term reaches the site.

## Editing rules

1. Every number in `content.js` gets one mark straight after it: `▲` our measurement, `●` literature or standard, `○` design figure or estimate. The site strips the marks, so describe ○ numbers honestly in words.
2. Leave unknown facts out and list them in `internal/open-items.md`.
3. Sources are written `[[label|https://link]]`. Numbers inside a source label need no tag.
4. Switches near the top of `src/content.js`:
   - `noindex` — `false` lets search engines index the site.
   - `showValidatedResult` — `false` hides our own 1.3 mmol/g measurement everywhere until replicates and spread are ready.
5. Never add process recipes (concentrations, times, temperatures, loadings, masses).

## Deploy to Vercel

1. Push this folder to GitHub.
2. At vercel.com choose **Add New → Project** and import the repository.
3. Vercel detects Vite. Keep the defaults: build command `npm run build`, output directory `dist`.
4. Press **Deploy**. Share the link it gives you.

## Deploy to GitHub Pages

1. Push this folder to GitHub.
2. In the repository open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Add a file `.github/workflows/deploy.yml` with this content, then commit it to `main`:

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
      - run: npm run verify
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
      - id: deployment
        uses: actions/deploy-pages@v4
```

4. The site appears at `https://<your-username>.github.io/<repository-name>/`.

The build uses relative paths, so the same output works on both hosts.
Note: the address will contain the repository name. Rename the repository to `coir-shield` if you want the hyphen in the link.
