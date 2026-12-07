// Render probe for a BUILT deck under dist/ (probe-slides.mjs is the dev-server
// equivalent for finding slide numbers). Serves the dist root, walks every
// slide via the SPA router, and screenshots cover, middle, and last slide into
// packages/<deck>/.render-check/ (gitignored).
//
// Used by `new-deck.mjs --verify`. Direct /N URLs 404 without SPA fallback, so
// navigation uses history.pushState + a manual popstate event.

import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-chromium";
import { randomInt } from "node:crypto";

const root = fileURLToPath(new URL("..", import.meta.url));
const ansiColor = /\u001B\[[0-9;]*m/g;
const port = randomInt(44000, 49000);

export async function verifyBuiltDeck({ deckName, course, slug }) {
  const distRoot = join(root, "dist");
  const base = `/${course}/${slug}/`;
  const server = spawn("npx", ["-y", "serve", distRoot, "-l", String(port), "--no-clipboard"], {
    cwd: root,
    detached: true,
    stdio: ["ignore", "pipe", "pipe"],
  });
  let serverLog = "";
  server.stdout.on("data", (chunk) => (serverLog += chunk.toString().replace(ansiColor, "")));
  server.stderr.on("data", (chunk) => (serverLog += chunk.toString().replace(ansiColor, "")));
  const killServer = () => {
    try {
      process.kill(-server.pid, "SIGTERM");
    } catch {
      server.kill("SIGTERM");
    }
  };
  process.on("exit", killServer);

  try {
    const deadline = Date.now() + 60_000;
    let up = false;
    while (Date.now() < deadline && !up) {
      up = await fetch(`http://localhost:${port}${base}`, { method: "HEAD" })
        .then((r) => r.ok)
        .catch(() => false);
      if (!up) await new Promise((resolve) => setTimeout(resolve, 300));
    }
    if (!up) throw new Error(`static server never answered on :${port}. Log tail:\n${serverLog.slice(-2000)}`);

    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

    async function goTo(n) {
      await page.evaluate(({ base, n }) => {
        history.pushState({}, "", `${base}${n > 1 ? n : ""}`);
        dispatchEvent(new PopStateEvent("popstate"));
      }, { base, n });
      try {
        await page.waitForSelector(`.slidev-page-${n}`, { timeout: 15_000 });
        await page.waitForTimeout(500);
        return page.evaluate((idx) => {
          const el = document.querySelector(`.slidev-page-${idx}`);
          if (!el || el.getBoundingClientRect().width < 1) return null;
          return el.textContent.replace(/\s+/g, " ").trim();
        }, n);
      } catch {
        return null;
      }
    }

    await page.goto(`http://localhost:${port}${base}`, { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForSelector(".slidev-page-1", { timeout: 30_000 });

    let count = 0;
    let misses = 0;
    const texts = [];
    for (let n = 1; n <= 200 && misses < 2; n++) {
      const text = await goTo(n);
      if (text === null) {
        misses++;
        continue;
      }
      misses = 0;
      count = n;
      texts[n] = text;
    }
    if (count < 2) throw new Error(`probe found only ${count} renderable slide(s)`);
    const empty = [];
    for (let n = 1; n <= count; n++) if (!texts[n]) empty.push(n);
    if (empty.length > 0) throw new Error(`empty slides: ${empty.join(", ")}`);

    const shots = join(root, "packages", deckName, ".render-check");
    mkdirSync(shots, { recursive: true });
    for (const [n, name] of [[1, "cover"], [Math.ceil(count / 2), "mid"], [count, "last"]]) {
      await goTo(n);
      await page.screenshot({ path: join(shots, `${name}.png`) });
    }

    console.log(`probe-built-deck: ${count} slides rendered, screenshots in packages/${deckName}/.render-check/`);
    await browser.close();
  } finally {
    killServer();
  }
}
