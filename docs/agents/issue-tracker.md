# Issue tracker: GitHub

Issues and specs live as GitHub issues on `Lilong-Dong-Lab/code2cure-slides`, driven with `gh`. The five triage labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`) are enforced by `scripts/check-labels.mjs`, which is their source of truth.

PRs are not a request surface here. Do not triage external PRs as feature requests.

## Wayfinding, used by /wayfinder

- The map is one issue labelled `wayfinder:map`. Tickets are its GitHub sub-issues, labelled `wayfinder:research`, `wayfinder:prototype`, `wayfinder:grilling`, or `wayfinder:task`.
- Blocking uses GitHub native issue dependencies. Add an edge with `gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`. The id is the database id from `gh api repos/<owner>/<repo>/issues/<n> --jq .id`, not the `#number`. A ticket is unblocked when every blocker is closed.
- The frontier is the map's open children with no open blocker and no assignee. First in map order wins.
- Claim a ticket with `gh issue edit <n> --add-assignee @me` as the session's first write. Resolve by commenting the answer, closing, and appending a pointer to the map's Decisions-so-far section.
