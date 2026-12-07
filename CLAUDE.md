# CLAUDE.md

This file guides Claude Code when it works in this repository.

## What this repo is

A Slidev monorepo of bilingual course decks for Hebei Medical University. Chinese is the primary language, English the secondary. The `slidev-theme-hebmu` theme styles every deck. Each `packages/<deck>/` directory is an npm workspace. Deck names carry a course prefix: `bioinfo-`, `bioinfo-programming-`, or `medbio-`. A deck publishes by gaining a `build-base` script, which deploys it under `dist/<course>/<slug>/` (see `docs/adr/0003`).

Use the vocabulary in `GLOSSARY.md` in all output. Read `docs/adr/` before theme or layout work. If your change contradicts an ADR, say so instead of overriding it silently.

## Commands

CI runs these gates on every PR: `npm test`, `npm run check:lockfile`, `npm run check:deck`, `npm run check:labels`, `npm run check:type-scale`, and `npm run packages:build-base`. Each failure message carries its own fix.

Package a new deck with `node scripts/new-deck.mjs <deck-name> --all`. Never edit lecture content while packaging. Look at the `.render-check/` screenshots before you call the deck done. Start a dev server with `npm run dev -w <deck>`.

## Facts a check cannot give you

- After `npm install` on this Mac, restore `node_modules/slidev-theme-hebmu` as a symlink to `/Users/hugodong/Documents/AcademicWorkplace/01_TEACHING_PORTFOLIO/Teaching_Resources/Template_Lectures/slidev-theme-hebmu` when you need local theme edits. CI installs the theme from the lockfile pin, so a theme checkout edit reaches CI only when that pin moves. `check-theme-pin` watches this daily.
- The live site is https://slides.code2cure.io. Facts that live only in the Cloudflare dashboard, such as domain and access rules, are invisible to the repo. Ask the maintainer.
- Issues live in GitHub Issues on `Lilong-Dong-Lab/code2cure-slides`, driven with `gh`. Wayfinding and label conventions: `docs/agents/issue-tracker.md`.
