---
name: new-deck
description: Package a finished lecture deck from the BIOINFO_Programming lectures folder as a deployable bioinfo-programming workspace package. Also scaffolds service-course decks.
disable-model-invocation: true
---

# New Deck

Run the script instead of following steps by hand:

```bash
node scripts/new-deck.mjs bioinfo-programming-ch16-report --all
```

The script reads lectures from `~/Documents/AcademicWorkplace/01_TEACHING_PORTFOLIO/Course_Development/BIOINFO_Programming/lectures` by default. It copies the lecture markdown unchanged, writes `package.json` and `vite.config.ts`, copies the image and download assets, repairs the lockfile theme pin, builds, and render-probes the built deck. Run phases separately with `--install` and `--verify` if a step fails.

Three judgment calls stay with you:

- Never edit lecture content while packaging. Fix the source lecture, not the copy.
- A medbio deck omits `build-base` until publication day (ADR-0003). The script already does this.
- The render screenshots land in `packages/<deck>/.render-check/`. Look at them yourself before you report the deck done.
