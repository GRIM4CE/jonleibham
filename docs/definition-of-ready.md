# Definition of ready

What a ticket must hold before it is built. A ticket that meets it can be built
in one pass by someone who has only the ticket and this repository.
[0018](adr/0018-refine-before-ready.md) has the reasoning.

## How a ticket gets here

1. The draft is a ticket in the Portfolio (`POR`) team's Backlog in Linear.
2. **Small-change check.** The shared `small-change` skill runs on the title and
   description as saved in Linear.
   - `small`: the ticket meets "Small changes" below instead of the full
     checklist, and gets the stamp.
   - `full-process`: go on to the junior engineer.
3. **Junior engineer.** A fresh `junior-engineer` agent reviews the ticket after
   every revision, until its verdict is `Ready`. Its last report goes on the
   ticket as a comment.
4. **The owner's yes.** Only then, and only on the owner's word, does the ticket
   move to **Todo**, which is this team's Ready.

The owner may skip all of this by saying so, for example "plan and implement
this". Work then needs no ticket.

## Checklist

A ticket is ready when every item holds. If one fails, say which, and leave the
ticket in Backlog.

1. **Sections.** It has Why, Done when, Not doing and Sources, in the layout of
   the shared `plan-tickets` skill.
2. **Why.** It names who the work is for, from the **Audience** row in
   `CLAUDE.md`, and what they get from it. "Cleanup" is a reason when it says
   what gets easier.
3. **Done when.** Every line can be checked by a person or a command. "Looks
   better" and "works" cannot.
4. **Screens.** A changed screen says what it shows at each of the **Widths**:
   phone 390 by 844 and desktop 1440 by 900.
5. **Size.** It fits in one pull request.
6. **Nothing undecided.** No "TBD", no open question, no choice left to the
   builder that would change what is built or tested.
7. **Sources.** It lists the records, files and mocks it relies on, and each
   path exists. `none` is fine when nothing applies.
8. **Claims.** A change to what this repository says about the owner's work
   names the approved source of each claim, as `docs/content-rules.md` asks.
9. **Static site.** The page's main content needs no JavaScript. Tabs, filters
   and navigation are done in CSS, with no inline `style` and no hook or event
   handler in a component. A script only adds to a page: the ticket names the
   page, and says what it shows without the script
   ([0001](adr/0001-static-prerender-zero-javascript.md),
   [0003](adr/0003-css-only-state.md),
   [0004](adr/0004-tone-classes-instead-of-inline-styles.md),
   [0023](adr/0023-page-scripts.md)).
10. **Records.** A decision that is costly to undo names the record it needs in
    `docs/adr/`.
11. **Storybook.** A ticket that changes a component or a story lists
    `npm run build-storybook` among its checks.
12. **Relations.** Every ticket it waits on is a blocking relation in Linear.
13. **Private details.** It holds nothing that "Private details" in `CLAUDE.md`
    keeps out. Its title and description are sent to TypeSafe by the
    small-change check.
14. **Review.** It carries the junior engineer's `Ready` comment, or the
    small-change stamp.

## Small changes

A ticket the `small-change` skill judges `small` meets this shorter checklist in
place of items 1 to 4 and 14 above. Items 5 to 13 still hold.

- **What changes,** stated exactly: the new wording, the package and version, or
  the new value.
- **Not doing:** what stays out, or `none`.
- **One pull request.**
- **Sources:** the paths it relies on, or `none`.
- **Relations:** its blocking tickets.

### The stamp

When the skill's verdict is `small`, add this comment to the ticket. Fill it in
from the skill's output, and write no part of it by judgment.

```
Small change: approved
Model: <model from the output>
Kind: <each kind that matched, with its answer>
Answers:
- <question id>: <answer>
- … one line for every question
```

After any edit to a stamped ticket, run the check again on the saved text. If
the verdict is no longer `small`, delete the stamp and take the full process.
