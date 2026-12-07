import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const themeKey = "slidev-theme-hebmu";
const httpsPin = "git+https://github.com/Lilong-Dong-Lab/slidev-theme-hebmu.git";

export function checkLockfile(lock) {
  const errors = [];
  const packages = lock.packages ?? {};

  for (const [name, entry] of Object.entries(packages)) {
    if (name.includes(themeKey)) {
      const resolved = entry?.resolved ?? "";
      if (resolved.startsWith("git+ssh://") || !resolved.startsWith(httpsPin)) {
        errors.push(
          `${name} resolved must start with ${httpsPin} (found ${resolved || "nothing"}). ` +
            `Fix: edit package-lock.json, set resolved to ${httpsPin}#<same-commit-hash>, then rerun npm run check:lockfile.`,
        );
      }
    }

    if (
      name.includes("node_modules") &&
      entry?.link !== true &&
      typeof entry?.version !== "string"
    ) {
      errors.push(
        `${name} has no version. ` +
          `This is the npm 11 marker-entry bug: the entry looks like {"dev": true} and carries no data. ` +
          `Fix: delete this entry object from package-lock.json (keep its parent list valid), then rerun npm ci.`,
      );
    }
  }

  return errors;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const lock = JSON.parse(readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"));
  const errors = checkLockfile(lock);
  if (errors.length > 0) {
    for (const error of errors) console.error(error);
    process.exit(1);
  }
}
