# 0016 — Use the owner's shared workflow skills, and limit each project to its own

Status: Accepted
Recorded: 2026-12-20

## Context

[0013](0013-ticketed-agent-workflow.md) kept the planning, delivery and
retrospective skills and the Stickler agent in this repository, and said the
retrospective belongs to this project. The owner now runs the same steps in
other projects, with shared versions that name none of them. Two copies of one
name do not sit side by side: a shared skill hides the project's copy, while a
project's agent hides the shared one. The retrospective here was already unused
for that reason.

The Linear sign-in also reached every team the owner has, though this project
needs one.

## Decision

- **One copy of each.** `plan-tickets`, `deliver-ticket`, `retrospective` and
  the `stickler` agent are the owner's shared copies, in `~/.claude`. This
  repository's copies are deleted. This replaces the line in 0013 that says the
  retrospective belongs to this project.
- **The project's facts stay here.** "Shared skills" and "Review" in `CLAUDE.md`
  hold what differs, under the row names the shared copies look for.
- **What only fits this repository stays here.** `delete-comment` and
  `design-push`.
- **One Linear team.** `.mcp.json` signs in to Linear with a key limited to the
  `POR` team, read from `LINEAR_API_KEY` in the environment. The key is never in
  a file here.
- **One vault.** Each machine's untracked settings refuse the other vaults.
  They also refuse the owner's account-wide Linear connector, which the key does
  not limit.

The steps in 0013 do not change: plan, build, check, review, and an owner who
merges.

## Consequences

- A change to a shared skill reaches this project with no commit here.
- A clone without the owner's `~/.claude`, a cloud session included, has none of
  these skills and no Stickler.
- Without `LINEAR_API_KEY`, the Linear server refuses the connection. It does
  not fall back to a browser sign-in.
- The refusals for other vaults match the text of a command, so they guard
  against a slip and are not a security boundary.

## Code

- `CLAUDE.md`
- `.mcp.json`
- `.claude/skills/delete-comment/SKILL.md`
- `.claude/commands/design-push.md`
