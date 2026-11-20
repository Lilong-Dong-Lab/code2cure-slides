---
name: new-deck
description: Package a finished lecture deck from the BIOINFO_Programming lectures folder as a deployable bioinfo-programming workspace package. Also scaffolds service-course decks.
disable-model-invocation: true
---

# New Deck

Two paths:

- A finished deck markdown exists in the lectures folder → follow **Package a mature deck**. This is the normal path for `bioinfo-programming-ch<N>-<topic>` decks.
- No source markdown exists and the deck is for the service course 生物信息学 → follow **Service-course deck**.

The lectures folder is
`~/Documents/AcademicWorkplace/01_TEACHING_PORTFOLIO/Course_Development/BIOINFO_Programming/lectures/`.
Call it `$LECTURES` below.

## Inputs

- `$ARGUMENTS` — the package name (`bioinfo-programming-ch12-seaborn-statistical-plotting`) or the source file name (`ch12_seaborn_statistical_plotting.md`). Derive the missing side of the pair. The course group is `bioinfo-programming`; the slug is `ch<N>-<topic>`.

## Package a mature deck

Run the steps in order. Each step ends in its stated check.

1. Copy `$LECTURES/ch<N>_<topic>.md` to `packages/<deck-name>/slides.md`. Copy unchanged — never edit lecture content while packaging.
2. Create `packages/<deck-name>/package.json` in exactly this shape (replace `<course>` and the slug in `build-base`):

```json
{
  "name": "<deck-name>",
  "type": "module",
  "private": true,
  "scripts": {
    "dev": "slidev --open",
    "build": "slidev build",
    "build-base": "slidev build --out ../../dist/<course>/<slug> --base /<course>/<slug>/",
    "export": "slidev export --with-clicks --per-slide"
  },
  "dependencies": {
    "slidev-theme-hebmu": "git+https://github.com/Lilong-Dong-Lab/slidev-theme-hebmu.git"
  },
  "devDependencies": {
    "playwright-chromium": "^1.52.0"
  }
}
```

3. Copy `vite.config.ts` verbatim from the newest packaged deck (see `packages/bioinfo-programming-ch11-matplotlib-basics/vite.config.ts`). A deck without it misses theme images at build.
4. Images: run `rg -o 'src="/[a-z-]+/' packages/<deck-name>/slides.md`. No match → no image step. Matches name one subdir (for example `/matplotlib/`): copy `$LECTURES/public/<subdir>/` to `packages/<deck-name>/public/<subdir>/`.
5. Fill `packages/<deck-name>/public/downloads/` with three files:
   - copy `$LECTURES/lecture<N>_demo.ipynb`
   - copy the shared `bioinfo-programming-demo-data.zip` from any existing programming deck's `public/downloads/`
   - render the html: `uvx --from nbconvert jupyter-nbconvert --to html public/downloads/lecture<N>_demo.ipynb --output lecture<N>-demo.html --output-dir public/downloads` (the notebooks ship with stored outputs; never execute them here)
6. From the repo root, run `npm install`.
7. Repair the theme pin: npm rewrites the `slidev-theme-hebmu` `resolved` value in `package-lock.json` to `git+ssh://git@github.com/…`. Edit it back to `git+https://github.com/Lilong-Dong-Lab/slidev-theme-hebmu.git#<same-commit-hash>`, then run `npm run check:lockfile` — it must pass.
8. Build: `npm run build-base -w <deck-name>`. Check `dist/<course>/<deck-name>/`: `index.html` exists, the image subdir (if any) holds every file, `downloads/` holds the three files, and `index.html` asset URLs start with `/<course>/<deck-name>/`.
9. Render check: serve the repo `dist/` root (for example `npx serve dist -l 4180`), open `http://localhost:4180/<course>/<deck-name>/`, screenshot the cover, one dense content slide, and the last slide. Direct `/N` URLs 404 without SPA fallback; jump in-app instead: `history.pushState({}, '', '/<course>/<deck-name>/<N>'); dispatchEvent(new PopStateEvent('popstate'))`. Get the slide count from `document.querySelectorAll('.slidev-page').length`. Confirm the theme cover renders, the content slide renders (with an image if the deck has one), and the end slide renders.

## Service-course deck

1. Create `packages/<deck-name>/`.

2. Create `packages/<deck-name>/package.json`:

```json
{
  "name": "<deck-name>",
  "type": "module",
  "private": true,
  "scripts": {
    "dev": "slidev --open",
    "build": "slidev build",
    "export": "slidev export --with-clicks --per-slide"
  },
  "dependencies": {
    "slidev-theme-hebmu": "git+https://github.com/Lilong-Dong-Lab/slidev-theme-hebmu.git"
  }
}
```

Omit `build-base` until the deck is published.

3. Create `packages/<deck-name>/slides.md`:

```markdown
---
theme: hebmu
title: <Title>
---

# <Title>
```

4. Create `packages/<deck-name>/public/assets/`.

5. From the repo root, run `npm install`.

6. Start `npm run dev -w <deck-name>` briefly, then stop it, and confirm it boots.

7. Print what was created and the dev command. Stop here.
