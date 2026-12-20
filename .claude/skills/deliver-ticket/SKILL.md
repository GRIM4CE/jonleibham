---
name: deliver-ticket
description: Build one ready Linear ticket from the Portfolio (POR) team through to an open pull request - branch, build, checks, an independent review by the stickler agent, then the pull request. Use when the owner asks to build, deliver, pick up or work on a POR ticket. Never merges.
---

# Deliver a ticket

One ticket, one branch, one pull request. The owner asking for a ticket to be delivered is the yes to commit, push and open that pull request. The owner merges.

## Steps

1. **Check it is ready.** Read the ticket and hold it against "Ready means" in the `plan-tickets` skill. If it fails, say what is missing and stop.
2. **Start clean.** Fetch. Work in a worktree on a new branch from `origin/main`, named `por-<number>-<short-name>`. Run `npm ci`. Move the ticket to In Progress.
3. **Build what the ticket says**, and nothing else. A small choice is yours: make it and list it in the pull request. If the ticket is wrong, or needs a fact, a package or a service it does not name, ask the owner.
4. **Check it.** Run everything in "Done means" in `CLAUDE.md`, the independent commands at the same time. For a changed screen, use `loupe:ui-verify` at phone and desktop width.
5. **Commit, then review.** Start a fresh `stickler` agent with the ticket id, the worktree path and `origin/main`, and nothing about how the build went. Fix what it finds and start a new one. After three failed rounds, stop and ask the owner.
   - **Wording only:** skip this step when the diff changes nothing but words on the page or in Markdown, with no claim about the owner's work added or made stronger. Say so in the pull request.
6. **Open the pull request** into `main` and move the ticket to In Review. Keep it short:
   - what changed and why, with the ticket id,
   - a screenshot of each changed screen,
   - which checks ran and how they came out, and what was not checked,
   - Stickler's verdict and rounds, or "Wording only",
   - the choices made along the way,
   - what is worth the owner's eye.
7. **See the GitHub checks through.** If one fails, fix it and repeat steps 4 and 5 for the new commit. Then hand over. Never merge.

## After the owner merges

1. Confirm the live site shows the change, then move the ticket to Done.
2. **Show it.** If the work made something public, such as a repository, a demo or a write-up, it needs a place on the site that says why it should interest someone hiring. Propose a ticket for it, or write the reason it needs none on this ticket.
3. **Keep what was learned.** A small problem goes through `log-improvement`. After two or more related tickets, run `retrospective`.

## The ticket's log

Comment on the ticket only when something blocked or changed the work, when Stickler fails it, and when the pull request opens. Three lines at most.
