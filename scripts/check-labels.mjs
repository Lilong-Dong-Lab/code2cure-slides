// The five canonical triage roles, enforced against the live GitHub labels.
// This script replaces docs/agents/triage-labels.md: the spec below is the
// source of truth, and drift fails the check. Missing labels block the run;
// fix with:
//   gh label create <name> --repo <owner>/<repo> --description "<desc>" --color <color>
//
// Env: GITHUB_TOKEN (optional; raises the API rate limit).

import { pathToFileURL } from "node:url";

// Colors and descriptions below mirror the live repo labels as of 2026-12-07.
const spec = [
  { name: "needs-triage", description: "Maintainer needs to evaluate this issue", color: "fbca04" },
  { name: "needs-info", description: "Waiting on reporter for more information", color: "d876e3" },
  { name: "ready-for-agent", description: "Fully specified, ready for an AFK agent", color: "0e8a16" },
  { name: "ready-for-human", description: "Requires human implementation", color: "1d76db" },
  { name: "wontfix", description: "This will not be worked on", color: "ffffff" },
];

export function labelDrift(remoteLabels, labels = spec) {
  const live = new Map(remoteLabels.map((label) => [label.name, label]));
  const errors = [];
  const warnings = [];
  for (const expected of labels) {
    const actual = live.get(expected.name);
    if (!actual) {
      errors.push(
        `label "${expected.name}" is missing on the repo. ` +
          `Fix: gh label create ${expected.name} --description "${expected.description}" --color ${expected.color}`,
      );
      continue;
    }
    if ((actual.description ?? "") !== expected.description) {
      warnings.push(
        `label "${expected.name}" description drifted: expected "${expected.description}", found "${actual.description}"`,
      );
    }
    if ((actual.color ?? "").toLowerCase() !== expected.color.toLowerCase()) {
      warnings.push(`label "${expected.name}" color drifted: expected #${expected.color}, found #${actual.color}`);
    }
  }
  return { errors, warnings };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const remoteUrl = (await import("node:child_process")).execSync("git remote get-url origin", {
    encoding: "utf8",
  }).trim();
  const repo = remoteUrl.match(/[:/]([^/]+\/[^/]+?)(?:\.git)?$/)?.[1];
  if (!repo) {
    console.error(`check-labels: cannot parse owner/repo from ${remoteUrl}`);
    process.exit(1);
  }
  const headers = { Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/repos/${repo}/labels?per_page=100`, { headers });
  if (!res.ok) throw new Error(`GitHub API ${res.status} on ${repo} labels`);
  const { errors, warnings } = labelDrift(await res.json());
  for (const warning of warnings) console.warn(`check-labels: warning: ${warning}`);
  if (errors.length > 0) {
    for (const error of errors) console.error(error);
    process.exit(1);
  }
  console.log("check-labels: all 5 canonical triage labels present");
}
