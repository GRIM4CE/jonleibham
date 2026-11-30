# Issues to file from the comment cleanup

The GitHub tracker could not be reached from the session that removed the
comments (`gh` failed TLS verification behind the sandbox proxy), so the issues
are drafted here. File each on `GRIM4CE/jonleibham`, then delete this file.

Line numbers refer to commit `3b576bd`, before the comments were removed.

---

## 1. Project detail hero is an empty placeholder

**Where:** `apps/portfolio-site/src/components/ProjectDetail/ProjectDetail.module.css:58`
(the `.hero` rule) and the hero well in `ProjectDetail.tsx`.

**Deleted comment:**

> Pinned with flex:none so it never gives up its height to the rest of the
> column. Awaiting a real screenshot per project.

**What is hacky:** every project detail screen ships a fixed-height well with no
content in it. The layout reason for `flex: none` is recorded in
`docs/adr/0009-responsive-layout.md`; the missing content was only ever noted
in a comment and in `TODO.md` ("Add a screenshot per project for the detail
hero").

**Proper fix:** add an optional image field to `Project` in
`src/data/projects.ts`, render it in the well with real `alt` text, and either
supply a screenshot for all twelve items or drop the well for items that have
none. Remove the `TODO.md` line when done.

---

## 2. Amplify installs are not lockfile-reproducible

**Where:** `amplify.yml:23-49`, the `preBuild` commands of both applications
(`rm -rf node_modules package-lock.json` followed by `npm install`).

**Deleted comment (excerpt):**

> The cost is that CI installs are not lockfile-reproducible. The lockfile still
> governs local development, where `npm ci` works.
>
> The old single-package spec used --omit=dev. It is dropped here rather than
> carried over: a root install now resolves three workspaces at once, and the
> flag's exact effect on workspace linking has not been verified on the builder.
> Worth revisiting as an optimisation once both apps deploy green.

**What is hacky:** the deploy deletes the lockfile to work around
[npm/cli#4828](https://github.com/npm/cli/issues/4828), so production builds can
resolve different dependency versions from the ones tested locally. Separately,
both apps install every devDependency of every workspace because `--omit=dev`
was never re-verified after the workspaces split. Full context is in
`docs/adr/0007-amplify-deployment.md`.

**Proper fix:** check whether the npm version on the Amplify image has fixed
#4828 (or pin an npm that has) and return to `npm ci` with the committed
lockfile. Once both apps deploy green that way, test `--omit=dev` on the
builder for the portfolio. Also remove the `typescript` ignore in
`.github/dependabot.yml` once typescript-eslint's peer range allows newer
TypeScript.
