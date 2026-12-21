# 0013 — Small tickets, an independent review and an owner who merges

Status: Accepted, with the merge rule amended by [0015](0015-dependabot-auto-merge.md),
the home of the skills by [0016](0016-shared-workflow-skills.md),
and the path to ready by [0018](0018-refine-before-ready.md)
Recorded: 2026-12-20

## Context

Most of this site is written by directing AI agents. Work went straight to
`main` with no check on GitHub, and the next stage of the site is large enough
to tempt one big rewrite.

## Decision

Use the smallest version that still puts a check at each step.

- **Plan.** Work starts as a Linear ticket that says who it should impress and
  how to tell it is done. The owner approves it before it is built.
- **Build.** One ticket, one branch, one pull request.
- **Check.** Lint, types, tests and builds run locally, then again on GitHub.
- **Review.** A fresh agent judges the diff against the ticket without the
  builder's account. Wording-only changes skip it, unless they touch a
  claim about the owner's work (`docs/content-rules.md`).
- **Merge.** Only the owner merges. `.claude/settings.json` refuses the plain
  commands for it, which guards against a slip and is not a security boundary.
- **Show it.** Public work gets a place on the site, or a written reason why not.

Left out on purpose: shared-name contracts, project branches, a second review
of every ticket before the build, a model that classifies small changes, and
video walkthroughs. Add one only when its absence has cost something twice.

Notes live in this project's own Obsidian vault, and no other vault is opened
from here. The skills that read and write it are shared by the owner's projects
and name none of them. The retrospective belongs to this project. A rule moves
into the shared skills only when a second project needs it too. Decisions stay
here.

## Consequences

- A change takes a pull request, even a small one.
- GitHub installs with `npm ci`, while Amplify deletes the lockfile first
  ([0007](0007-amplify-deployment.md)), so a green check does not prove the
  deployed install.
- The shared vault skills are missing in a cloud session.

## Code

- `.claude/skills/plan-tickets/SKILL.md`
- `.claude/skills/deliver-ticket/SKILL.md`
- `.claude/skills/retrospective/SKILL.md`
- `.claude/agents/stickler.md`
- `.claude/settings.json`
- `docs/content-rules.md`
- `.github/workflows/ci.yml`
- `.mcp.json`
