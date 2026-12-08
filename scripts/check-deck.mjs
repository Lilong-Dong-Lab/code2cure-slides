// Validates per-deck package conventions that docs used to state in prose.
// Truth source: the package.json files themselves. Run in CI (ci.yaml) and
// before any deck packaging lands:
//   node scripts/check-deck.mjs            # all decks
//   node scripts/check-deck.mjs <deck-name>  # one deck (also used as an eval rubric)
//
// Encoded rules (each replaces a prose claim):
// - deck dir name === package name
// - name starts with a known course prefix: bioinfo-, bioinfo-programming-, medbio-
// - type: "module", private: true
// - slidev-theme-hebmu dependency pinned to the git+https repo (never semver, never ssh)
// - dev/build/export scripts exist; playwright-chromium devDependency exists
// - build-base maps to dist/<course>/<slug> with base /<course>/<slug>/
//   (slug = deck name minus the course prefix; this is the real site layout)
// - build-base is required for chapter decks (bioinfo*, medbio decks opt in:
//   its presence is the publish switch, see docs/adr/0003)
// - a package with package.json "kind": "downloads" is not a deck: it ships
//   static files only, needs no theme/scripts beyond a copy-only build-base,
//   and must not carry slides.md (see checkDownloadsPackage)

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

const themePin = "git+https://github.com/Lilong-Dong-Lab/slidev-theme-hebmu.git";
const courses = ["bioinfo", "bioinfo-programming", "medbio"];

export function parseCourse(name) {
  for (const course of [...courses].sort((a, b) => b.length - a.length)) {
    if (name.startsWith(`${course}-`)) return { course, slug: name.slice(course.length + 1) };
  }
  return null;
}

// A downloads-only package (kind: "downloads" in package.json) ships static
// files into the aggregate dist tree. It is not a slidev deck: no theme, no
// slides.md, and a build-base that copies public/ into dist/<course>/<slug>/.
function downloadsBuildBase(course, slug) {
  return `mkdir -p ../../dist/${course}/${slug} && cp -R public/. ../../dist/${course}/${slug}/`;
}

function checkDownloadsPackage(name, pkg, parsed, hasSlidesMd) {
  const errors = [];
  const { course, slug } = parsed;
  const expected = downloadsBuildBase(course, slug);

  if (pkg.name !== name) {
    errors.push(`${name}: package.json "name" is "${pkg.name}" but must equal the directory name "${name}"`);
  }
  if (pkg.type !== "module") {
    errors.push(`${name}: set "type": "module" in package.json`);
  }
  if (pkg.private !== true) {
    errors.push(`${name}: set "private": true in package.json`);
  }
  if (pkg.scripts?.["build-base"] !== expected) {
    errors.push(`${name}: build-base must be exactly "${expected}" (fix the mkdir and cp paths)`);
  }
  if (hasSlidesMd) {
    errors.push(
      `${name}: a downloads package must not ship slides.md (it is not a slidev deck — remove slides.md or drop the kind marker)`,
    );
  }

  return errors;
}

export function checkDeck(name, pkg, hasViteConfig, hasSlidesMd = false) {
  const errors = [];
  const parsed = parseCourse(name);

  if (!parsed) {
    errors.push(
      `${name}: package name must start with a course prefix (${courses.join(", ")}). Rename the package and its directory.`,
    );
    return errors;
  }
  if (pkg.kind === "downloads") {
    return checkDownloadsPackage(name, pkg, parsed, hasSlidesMd);
  }
  const { course, slug } = parsed;

  if (pkg.name !== name) {
    errors.push(`${name}: package.json "name" is "${pkg.name}" but must equal the directory name "${name}"`);
  }
  if (pkg.type !== "module") {
    errors.push(`${name}: set "type": "module" in package.json`);
  }
  if (pkg.private !== true) {
    errors.push(`${name}: set "private": true in package.json`);
  }
  if (pkg.dependencies?.["slidev-theme-hebmu"] !== themePin) {
    errors.push(
      `${name}: dependencies["slidev-theme-hebmu"] must be exactly "${themePin}". Never use a version range or git+ssh.`,
    );
  }
  if (!pkg.devDependencies?.["playwright-chromium"]) {
    errors.push(`${name}: add devDependency "playwright-chromium" (render checks and export need it)`);
  }
  for (const script of ["dev", "build", "export"]) {
    if (!pkg.scripts?.[script]) errors.push(`${name}: add the "${script}" script to package.json`);
  }

  const expected = `slidev build --out ../../dist/${course}/${slug} --base /${course}/${slug}/`;
  if (course === "medbio") {
    // ADR-0003: build-base is the publish switch. Absent = unpublished, which is fine.
    if (pkg.scripts?.["build-base"] !== undefined && pkg.scripts["build-base"] !== expected) {
      errors.push(`${name}: build-base must be exactly "${expected}" (fix the --out and --base paths)`);
    }
  } else if (pkg.scripts?.["build-base"] !== expected) {
    errors.push(`${name}: build-base must be exactly "${expected}" (fix the --out and --base paths)`);
  }

  if (course !== "medbio" && !hasViteConfig) {
    errors.push(
      `${name}: vite.config.ts is missing. Copy it verbatim from the newest packaged deck — a deck without it misses theme images at build. (medbio decks are exempt: medbio-bioinfo-tools ships without one.)`,
    );
  }

  return errors;
}

export function checkAllDecks(root) {
  const errors = [];
  const entries = readdirSync(new URL("packages/", root), { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const manifest = new URL(`packages/${entry.name}/package.json`, root);
    if (!existsSync(manifest)) {
      errors.push(`packages/${entry.name}/ has no package.json (stray directory)`);
      continue;
    }
    const pkg = JSON.parse(readFileSync(manifest, "utf8"));
    const hasViteConfig = existsSync(new URL(`packages/${entry.name}/vite.config.ts`, root));
    const hasSlidesMd = existsSync(new URL(`packages/${entry.name}/slides.md`, root));
    errors.push(...checkDeck(entry.name, pkg, hasViteConfig, hasSlidesMd));
  }
  return errors;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = new URL("..", import.meta.url);
  const only = process.argv[2];
  let errors;
  if (only) {
    const pkg = JSON.parse(readFileSync(new URL(`packages/${only}/package.json`, root), "utf8"));
    const hasViteConfig = existsSync(new URL(`packages/${only}/vite.config.ts`, root));
    const hasSlidesMd = existsSync(new URL(`packages/${only}/slides.md`, root));
    errors = checkDeck(only, pkg, hasViteConfig, hasSlidesMd);
  } else {
    errors = checkAllDecks(root);
  }
  if (errors.length > 0) {
    for (const error of errors) console.error(error);
    process.exit(1);
  }
  console.log(only ? `check-deck: ${only} ok` : `check-deck: all decks ok`);
}
