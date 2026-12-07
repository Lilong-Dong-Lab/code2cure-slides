#!/usr/bin/env node
// Scaffolds, installs, and verifies a new deck package. This script replaces
// the prose recipe in .claude/skills/new-deck/SKILL.md; run it instead of
// following those steps by hand:
//
//   node scripts/new-deck.mjs bioinfo-programming-ch15-sequence-plotting
//   node scripts/new-deck.mjs <deck-name> --install   # + npm install, lockfile repair, check:lockfile
//   node scripts/new-deck.mjs <deck-name> --verify    # + build-base, dist assertions, render probe
//   node scripts/new-deck.mjs <deck-name> --all
//
// Options:
//   --source <path>   lecture markdown (default: $LECTURES/ch<N>_<topic>.md from the slug)
//   --from <deck>     reference deck for vite.config.ts (default: the packaged
//                     deck with the highest chapter number)
//
// Phases are separate and safe to rerun: a missing deck is scaffolded; an
// existing deck gets --install/--verify applied without touching its files.
// Scaffold never touches node_modules or the lockfile. --install never
// executes notebooks; --verify only renders. Lecture content is copied
// byte-for-byte, never edited.

import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseCourse } from "./check-deck.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const lectures =
  process.env.LECTURES_DIR ??
  join(
    process.env.HOME,
    "Documents/AcademicWorkplace/01_TEACHING_PORTFOLIO/Course_Development/BIOINFO_Programming/lectures",
  );

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const positional = args.filter((a) => !a.startsWith("--"));
function option(name) {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
}

const deckName = positional[0];
const doInstall = flags.has("--install") || flags.has("--all");
const doVerify = flags.has("--verify") || flags.has("--all");

function die(message) {
  console.error(`new-deck: ${message}`);
  process.exit(1);
}

function run(cmd, cmdArgs) {
  const res = spawnSync(cmd, cmdArgs, { cwd: root, stdio: "inherit" });
  if (res.status !== 0) die(`${cmd} ${cmdArgs.join(" ")} failed (exit ${res.status})`);
}

function chapterNumber(name) {
  return Number(name.match(/-ch(\d+)-/)?.[1] ?? 0);
}

function newestDeck() {
  const decks = readdirSync(join(root, "packages")).filter((d) =>
    existsSync(join(root, "packages", d, "vite.config.ts")),
  );
  if (decks.length === 0) die("no packaged deck has a vite.config.ts to copy from");
  return decks.sort((a, b) => chapterNumber(b) - chapterNumber(a))[0];
}

function newestDeckWithZip() {
  const decks = readdirSync(join(root, "packages")).filter((d) =>
    existsSync(join(root, "packages", d, "public", "downloads", "bioinfo-programming-demo-data.zip")),
  );
  if (decks.length === 0) return null;
  return decks.sort((a, b) => chapterNumber(b) - chapterNumber(a))[0];
}

function slugTopic(slug) {
  // ch15-sequence-plotting -> { n: "15", topic: "sequence_plotting" }
  const m = slug.match(/^ch(\d+)-(.+)$/);
  if (!m) return null;
  return { n: m[1], topic: m[2].replaceAll("-", "_") };
}

if (!deckName) {
  die("usage: node scripts/new-deck.mjs <deck-name> [--install|--verify|--all] [--source <md>] [--from <deck>]");
}
const parsed = parseCourse(deckName);
if (!parsed) die("deck name must start with a course prefix; see scripts/check-deck.mjs");
const { course, slug } = parsed;
const deckDir = join(root, "packages", deckName);
const deckExists = existsSync(deckDir);
const fromDeck = option("from") ?? newestDeck();

if (!deckExists) {
  // --- scaffold ---------------------------------------------------------

  const sourceMd =
    option("source") ??
    (() => {
      const s = slugTopic(slug);
      return s ? join(lectures, `ch${s.n}_${s.topic}.md`) : null;
    })();

  mkdirSync(deckDir, { recursive: true });

  const needsBuildBase = course !== "medbio"; // ADR-0003: build-base is the publish switch
  const scripts = {
    dev: "slidev --open",
    build: "slidev build",
    ...(needsBuildBase
      ? { "build-base": `slidev build --out ../../dist/${course}/${slug} --base /${course}/${slug}/` }
      : {}),
    export: "slidev export --with-clicks --per-slide",
  };
  writeFileSync(
    join(deckDir, "package.json"),
    `${JSON.stringify(
      {
        name: deckName,
        type: "module",
        private: true,
        scripts,
        dependencies: {
          "slidev-theme-hebmu": "git+https://github.com/Lilong-Dong-Lab/slidev-theme-hebmu.git",
        },
        devDependencies: { "playwright-chromium": "^1.52.0" },
      },
      null,
      2,
    )}\n`,
  );

  if (course === "medbio") {
    writeFileSync(join(deckDir, "slides.md"), `---\ntheme: hebmu\ntitle: <Title>\n---\n\n# <Title>\n`);
    mkdirSync(join(deckDir, "public", "assets"), { recursive: true });
    console.log(`new-deck: scaffolded service-course deck packages/${deckName}/`);
    console.log(`new-deck: fill slides.md, then: npm run dev -w ${deckName}`);
    process.exit(0);
  }

  if (!sourceMd || !existsSync(sourceMd)) {
    die(`lecture markdown not found (${sourceMd ?? "could not derive it from the slug"}). Pass --source <path>.`);
  }

  cpSync(sourceMd, join(deckDir, "slides.md"));
  const fromDir = join(root, "packages", fromDeck);
  cpSync(join(fromDir, "vite.config.ts"), join(deckDir, "vite.config.ts"));

  // Images: src="/<subdir>/..." references resolve from $LECTURES/public/<subdir>/.
  const slidesText = readFileSync(join(deckDir, "slides.md"), "utf8");
  const subdirs = [...new Set([...slidesText.matchAll(/src="\/([a-z][a-z0-9-]*)\//g)].map((m) => m[1]))];
  for (const subdir of subdirs) {
    const src = join(lectures, "public", subdir);
    if (!existsSync(src)) die(`slides.md references /${subdir}/ but ${src} does not exist`);
    cpSync(src, join(deckDir, "public", subdir), { recursive: true });
  }

  // Downloads: notebook + shared zip + nbconvert render (programming decks only).
  const s = slugTopic(slug);
  const notebook = s ? join(lectures, `lecture${s.n}_demo.ipynb`) : null;
  if (notebook && existsSync(notebook)) {
    const downloads = join(deckDir, "public", "downloads");
    mkdirSync(downloads, { recursive: true });
    cpSync(notebook, join(downloads, basename(notebook)));
    const zipDeck = newestDeckWithZip();
    if (zipDeck) {
      cpSync(
        join(root, "packages", zipDeck, "public", "downloads", "bioinfo-programming-demo-data.zip"),
        join(downloads, "bioinfo-programming-demo-data.zip"),
      );
    } else {
      console.warn("new-deck: no packaged deck carries bioinfo-programming-demo-data.zip; copy it manually");
    }
    run("uvx", [
      "--from",
      "nbconvert",
      "jupyter-nbconvert",
      "--to",
      "html",
      join(downloads, basename(notebook)),
      "--output",
      `lecture${s.n}-demo.html`,
      "--output-dir",
      downloads,
    ]);
  }

  console.log(`new-deck: scaffolded packages/${deckName}/ from ${basename(sourceMd)} (vite.config from ${fromDeck})`);
  if (subdirs.length) console.log(`new-deck: copied image dirs: ${subdirs.join(", ")}`);
} else if (!doInstall && !doVerify) {
  die(`packages/${deckName}/ already exists — pass --install or --verify to act on it`);
}

// --- install --------------------------------------------------------------

if (doInstall) {
  console.log("new-deck: npm install (this rewrites the theme pin to git+ssh; repairing next)");
  run("npm", ["install"]);

  const lockPath = join(root, "package-lock.json");
  const before = readFileSync(lockPath, "utf8");
  const after = before.replaceAll(
    "git+ssh://git@github.com/Lilong-Dong-Lab/slidev-theme-hebmu.git#",
    "git+https://github.com/Lilong-Dong-Lab/slidev-theme-hebmu.git#",
  );
  if (after !== before) {
    writeFileSync(lockPath, after);
    console.log("new-deck: repaired theme pin back to git+https in package-lock.json");
  }
  run("node", ["scripts/check-lockfile.mjs"]);
}

// --- verify ---------------------------------------------------------------

if (doVerify) {
  run("npm", ["run", "build-base", "-w", deckName]);

  const distDir = join(root, "dist", course, slug);
  if (!existsSync(join(distDir, "index.html"))) die(`dist/${course}/${slug}/index.html missing after build`);
  const indexHtml = readFileSync(join(distDir, "index.html"), "utf8");
  if (!indexHtml.includes(`/${course}/${slug}/`)) {
    die(`dist/${course}/${slug}/index.html has no asset URLs under /${course}/${slug}/ — build ran without --base?`);
  }

  const probe = await import(`./probe-built-deck.mjs?deck=${encodeURIComponent(deckName)}`);
  await probe.verifyBuiltDeck({ deckName, course, slug });
}

console.log("new-deck: done");
