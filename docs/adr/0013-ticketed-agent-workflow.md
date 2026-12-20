# 0013 — Small tickets, an independent review and an owner who merges

Status: Accepted
Recorded: 2026-12-20

## Context

Most of this site is written by directing AI agents. Work went straight to
`main` with no check on GitHub, and the next stage of the site is large enough
to tempt one big rewrite.

Job Finder, a private project, already runs a full agent workflow: tickets with
a definition of ready, build agents, reviewers and records. Its own
retrospective found that the process grew faster than the product. It began
with a course by Steve Kinney and was customized from there.

## Decision

Use the smallest version that still puts a check at each step.

- **Plan.** Work starts as a Linear ticket that says who it should impress and
  how to tell it is done. The owner approves it before it is built.
- **Build.** One ticket, one branch, one pull request.
- **Check.** Lint, types, tests and builds run locally, then again on GitHub.
- **Review.** A fresh agent judges the diff against the ticket without the
  builder's account. Wording-only changes skip it.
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
- `.github/workflows/ci.yml`
- `.mcp.json`
