---
name: plan-tickets
description: Turn an idea or a piece of the portfolio plan into small Linear tickets in the Portfolio (POR) team, each one pull request, with what done looks like and who it should impress. Use when the owner asks to plan, scope, break down or ticket something for this site, or to check whether a ticket is ready to build. Creates tickets only after the owner approves them.
---

# Plan tickets

Turn one piece of work into tickets small enough to build, check and review in one sitting.

## Steps

1. **Read first.** The plan note in the project's vault (through `obsidian-vault`), the records in `docs/adr/` that touch the area, and the open tickets in the `POR` team, so nothing is planned twice.
2. **Ask what is not settled.** Offer a recommended answer. Never fill in a fact about the owner's career, a number or a date: ask for it.
3. **Cut the work.** One ticket is one pull request that leaves the site better on its own. Split anything that mixes a content change with a redesign, or needs more than one sitting to review.
4. **Draft each ticket** in the layout below.
5. **Show the owner the list**: title, why, and what blocks it. Change it until they approve it.
6. **Create the approved tickets** in Linear, in the order they should be built, with blocking relations. Approved tickets go to Todo. Anything still open stays in Backlog.

## Ticket layout

```markdown
## Why

What is wrong or missing today. Who this should impress (a recruiter, a hiring manager, an engineer on the panel), and what they should take from it.

## Done when

- [ ] Something a person can see or a command can prove.

## Not doing

- The nearest thing that stays out.

## Sources

- Where each claim comes from, the records that apply, and the mock if there is one. Or `none`.
```

## Ready means

A ticket is ready to build when all of these hold. If one fails, say which, and leave the ticket in Backlog.

- **Why** names a reader and what they take away. "Cleanup" is a reason when it says what gets easier.
- Every line of **Done when** can be checked. "Looks better" and "works" cannot.
- A changed screen says what it shows at phone and desktop width.
- Every claim about the owner's work has a source, and the owner has approved the wording.
- It fits in one pull request, and everything blocking it is Done.
- Nothing in it is undecided.

## Public text

Tickets feed a public repository. Keep private details out of them, as "Private details" in `CLAUDE.md` says.
