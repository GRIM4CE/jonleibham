# 0015 — Merge small Dependabot updates automatically

Status: Accepted
Recorded: 2026-12-20

## Context

Dependabot opens grouped pull requests every week, and they waited for weeks.
By December one of them held the fix for a critical Vite advisory.
[0013](0013-ticketed-agent-workflow.md) says only the owner merges, so nothing
could clear them without the owner.

## Decision

Minor and patch npm updates from Dependabot are the one exception to that rule.
A workflow turns on GitHub's auto-merge for them, and GitHub merges once the
`check` job passes.

- **Major versions wait for the owner.** A group counts as its largest bump.
- **GitHub Actions updates wait too.** The workflow's own token may not change
  workflow files, and those updates deserve a look.
- **Protection on `main` is what makes this safe.** It requires a pull request
  and a passing `check`. Without a required check, auto-merge has nothing to
  wait for.
- **Branches do not have to be current with `main` to merge.** Requiring it
  would leave updates waiting for someone to press a button.
- **No approval step.** `main` requires no reviews, so approving would only give
  the workflow more permission than it needs.

## Consequences

- A merge to `main` deploys, so these updates reach both live sites with nobody
  looking at them. The checks and Dependabot's seven-day cooldown are the guard.
- When two open updates touch the same lines, the second conflicts after the
  first merges. Dependabot rebases it, unless someone else has pushed to its
  branch.
- "Allow auto-merge" and the protection on `main` live in GitHub's settings, not
  in this repository.

## Code

- `.github/workflows/dependabot-auto-merge.yml`
- `.github/workflows/ci.yml`
- `.github/dependabot.yml`
