# 0017 — Publish the resume bullets as one JSON Resume file

Status: Accepted
Recorded: 2026-12-21

## Context

The approved resume bullets live in the owner's private notes. Two kinds of reader
need them as data: the owner's job-search app, which builds a resume for each
posting, and the AI tools that read the portfolio. A PDF serves neither. The
owner wanted the data out as soon as possible, ahead of any view of it on the
site.

## Decision

- **One file at a fixed address.** `https://jonleibham.com/data/resume.json`,
  committed at `apps/portfolio-site/public/data/resume.json` and served as a
  static file. It is public.
- **JSON Resume v1.0.0, plus extensions.** The standard sections (`basics`,
  `work`, `projects`, `education`, `skills`) so any reader can use it, and
  `x-` fields for what only the job-search app needs:
  - `x-bullets` on each job and project: `id`, `year`, `text` with its bracket
    marks (`[words]` optional, `[a | b]` pick one), `technology`, `skills`,
    `canLead` and `notWith`. `notWith` lists the ids of bullets that tell the
    same work, written on both bullets of a pair. `highlights` repeats the
    same bullets as plain sentences.
  - `x-summaries`: the opening lines, hooks, results, and each job's company
    and role sentences, with their groups and `{slots}`.
    Since 1.2.0 it also holds the pieces the top of a resume is put together
    from for each posting: one first sentence (`kind: intro`), fit phrases (`kind: fit`, with the `asks` each
    answers) and top results (`kind: proof`, with the `bulletIds` each stands
    on, and `asks` where a marked keyword is not a technology). Only fit phrases and top results may mark words for bold, with `**`. The older
    kinds stay until the job-search app stops reading them.
    Since 1.3.0 a top result is read from its card, not from a list of its
    own, so the wording sits beside the bullet it came from and is changed in
    one place. Each stands on one bullet and its id is `proof-` plus that
    bullet's id. `backup: true` marks a line to use only when the first picks
    fall short, and `sameAsBullet: true` marks a line that is the bullet
    itself, which a resume shows in one place only. The order of the entries
    is strongest first and breaks ties.
  - `x-oneLine` marks an earlier role shown as a single line.
- **Ids live on the cards.** Each card's `id` is written once into its notes
  and never derived from its file name again, so a rename keeps the id the
  reader saved grades against.
- **The version follows semver.** `meta.version` gets a major bump when a field
  is removed or renamed, a minor one when a field is added, and a patch for any
  other change. The publish step works the bump out against the committed file
  and refuses a lower one. The first release is 1.0.0.
- **Published by hand.** `npm run publish:bullets` reads the notes, checks the
  result and writes the file. It never writes to the notes, and neither the
  build nor CI runs it, since neither can see the notes.
- **A fixed list of fields.** The step copies only named fields, and a test
  fails on any other, so a card's story, notes or private marks cannot leak.
  The phone number is never in the file.
- **Findable without a visible link.** A `<link rel="alternate">` in the page
  head, a `subjectOf` pointer in the Person structured data, `/llms.txt` and a
  sitemap entry. Amplify caches `/data/*` for an hour.

## Consequences

- A change to the notes reaches the site only when someone runs the publish
  step and commits the result.
- The rules that choose and fill the summary lines stay in the job-search app.
  The file holds wording, not rules.
- A reader that refuses an unknown major version keeps its last good copy until
  it is updated.

## Code

- `apps/portfolio-site/scripts/publish-bullets.mjs`
- `apps/portfolio-site/src/resume/build.ts`
- `apps/portfolio-site/public/data/resume.json`
- `apps/portfolio-site/public/llms.txt`
- `apps/portfolio-site/index.html`
- `amplify.yml`
