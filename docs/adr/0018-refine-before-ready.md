# 0018 — Refine a ticket before it is ready

Status: Accepted, amending [0013](0013-ticketed-agent-workflow.md)
Recorded: 2026-12-21

## Context

[0013](0013-ticketed-agent-workflow.md) left out a second review of each
ticket before the build, and a model that classifies small changes, until their
absence had cost something. It has. A ticket went from planning straight into a
build, with vault edits, code, a commit and a review, before the owner said it
was ready, and it changed scope several times along the way.

The owner's other project already runs both steps. They are now the owner's
shared copies in `~/.claude`: the `junior-engineer` agent and the
`small-change` skill.

## Decision

- **Planning is the default.** Planned work goes to the vault's Future work,
  or to the Backlog once the owner says to create tickets. "Plan and implement
  this", or any other plain word from the owner to skip planning, skips Linear.
- **Small first.** Each drafted ticket goes through the `small-change` check.
  TypeSafe's Jev answers yes-or-no questions about its title and description,
  and a rule in code decides. A small ticket meets a shorter checklist and
  carries a stamp written from the check's output.
- **Otherwise, a junior engineer.** A fresh `junior-engineer` agent reads the
  ticket cold and lists every question it would have to guess, after every
  revision, until it says Ready.
- **Ready is Todo, on the owner's yes.** Linear's Todo status is this team's
  Ready. No ticket moves there without the owner's word.
- **Building waits for the owner.** Todo work is built only when the owner opens
  a session and asks for it.
- **The checklist is this project's own.** `docs/definition-of-ready.md`, named
  by the **Definition of ready** and **Small changes** rows in `CLAUDE.md`. The
  shared agent and skill stop without those rows.

## Consequences

- Ticket titles and descriptions go to TypeSafe, an outside service. Tickets
  already keep out private details, and that rule now also guards what leaves
  the machine.
- The check needs `TYPESAFE_API_KEY`. Without it every ticket takes the full
  review, which is slower but never wrong.
- Planning takes longer for any ticket that is not small, in exchange for
  builds that need no questions.

## Code

- `CLAUDE.md`
- `docs/definition-of-ready.md`
- `.env.example`
