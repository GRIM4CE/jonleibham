# Content rules

What this repository may say about the owner's work: the site, the resume files
and the README. This is the only place these rules are written.

## Rules

1. Every number, date, title and result traces to wording the owner approved.
   If there is no source, ask. Never fill the gap.
2. Never make an approved claim stronger.
3. Keep out what "Private details" in `CLAUDE.md` lists.

## How they are checked

- A ticket that adds or changes a claim names its source.
- Wording the owner gives in chat is approved as given. A fix that uses exactly
  that wording needs no ticket and no review.
- In a ticket, the `stickler` agent checks any diff that touches a claim against
  this file. Such a diff is never "Wording only".
