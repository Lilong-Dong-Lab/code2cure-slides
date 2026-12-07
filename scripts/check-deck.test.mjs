import assert from "node:assert/strict";
import test from "node:test";
import { checkDeck } from "./check-deck.mjs";

const themePin = "git+https://github.com/Lilong-Dong-Lab/slidev-theme-hebmu.git";

function pkg(overrides = {}) {
  return {
    name: "bioinfo-programming-ch16-report",
    type: "module",
    private: true,
    scripts: {
      dev: "slidev --open",
      build: "slidev build",
      "build-base":
        "slidev build --out ../../dist/bioinfo-programming/ch16-report --base /bioinfo-programming/ch16-report/",
      export: "slidev export --with-clicks --per-page",
    },
    dependencies: { "slidev-theme-hebmu": themePin },
    devDependencies: { "playwright-chromium": "^1.52.0" },
    ...overrides,
  };
}

test("a well-formed chapter deck passes", () => {
  assert.deepEqual(checkDeck("bioinfo-programming-ch16-report", pkg(), true), []);
});

test("a missing vite.config fails for chapter decks but not medbio decks", () => {
  const chapter = checkDeck("bioinfo-programming-ch16-report", pkg(), false);
  assert.equal(chapter.length, 1);
  assert.match(chapter[0], /vite\.config\.ts/);

  const { "build-base": _dropped, ...scripts } = pkg().scripts;
  const medbio = { ...pkg(), name: "medbio-tools", scripts };
  assert.deepEqual(checkDeck("medbio-tools", medbio, false), []);
});

test("a wrong build-base path fails with the expected value in the message", () => {
  const bad = pkg({
    scripts: { ...pkg().scripts, "build-base": "slidev build --out ../../dist/wrong --base /wrong/" },
  });
  const errors = checkDeck("bioinfo-programming-ch16-report", bad, true);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /ch16-report/);
});

test("an unknown course prefix fails, a semver theme dep fails", () => {
  const stray = checkDeck("my-deck", { ...pkg(), name: "my-deck" }, true);
  assert.equal(stray.length, 1);
  assert.match(stray[0], /course prefix/);

  const semver = pkg({ dependencies: { "slidev-theme-hebmu": "^0.2.0" } });
  const errors = checkDeck("bioinfo-programming-ch16-report", semver, true);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /git\+https/);
});

test("an unpublished medbio deck without build-base passes; a published one must match", () => {
  const { "build-base": _dropped, ...scripts } = pkg().scripts;
  const base = { ...pkg(), name: "medbio-tools", scripts };
  assert.deepEqual(checkDeck("medbio-tools", base, false), []);

  const published = { ...base, scripts: { ...scripts, "build-base": "slidev build --out ../../dist/medbio/wrong --base /medbio/wrong/" } };
  const errors = checkDeck("medbio-tools", published, false);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /medbio\/tools/);
});
