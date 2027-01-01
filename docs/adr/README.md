# Architecture decision records

Code in this repository carries no comments. A decision that the code cannot
show on its own — why this approach over the obvious one, a constraint from
outside the code, a trap that tidying would spring — is recorded here instead.

Each record is short: Context, Decision, Consequences, and a **Code** list
naming the files the decision governs, so it can be found from the code side
with a search for the file name.

To change a decision, add a new record that supersedes the old one and mark the
old one `Superseded by NNNN`. Do not rewrite history in place.

| No. | Decision |
| --- | --- |
| [0001](0001-static-prerender-zero-javascript.md) | Prerender to static HTML and ship no JavaScript |
| [0002](0002-target-routing-and-data-attribute-hooks.md) | Route with `:target`; hook across modules with data attributes |
| [0003](0003-css-only-state.md) | Hold interactive state in radios, checkboxes and counters |
| [0004](0004-tone-classes-instead-of-inline-styles.md) | Tone classes instead of inline styles |
| [0005](0005-design-system-package.md) | Design-system package boundaries and component conventions |
| [0006](0006-claude-design-card-bundle.md) | The Claude Design card bundle |
| [0007](0007-amplify-deployment.md) | Amplify deployment: installs, caching and headers |
| [0008](0008-storybook-hosting.md) | Storybook hosting, theming and story conventions |
| [0009](0009-responsive-layout.md) | Responsive layout: one nav, one grid, three desktop steps |
| [0010](0010-content-and-visual-conventions.md) | Content and visual conventions |
| [0011](0011-tooling-configuration.md) | Tooling configuration: lint, typecheck and test splits |
| [0012](0012-no-comments-in-code.md) | No comments in code |
| [0013](0013-ticketed-agent-workflow.md) | Small tickets, an independent review and an owner who merges |
| [0015](0015-dependabot-auto-merge.md) | Merge small Dependabot updates automatically |
| [0016](0016-shared-workflow-skills.md) | Use the owner's shared workflow skills, and limit each project to its own |
| [0017](0017-resume-data-file.md) | Publish the resume bullets as one JSON Resume file |
| [0018](0018-refine-before-ready.md) | Refine a ticket before it is ready |
| [0019](0019-case-study-pages.md) | Case studies are separate static pages |
| [0020](0020-case-study-diagrams.md) | One flow diagram and one before and after figure for case studies |
| [0021](0021-work-screen-groups.md) | Case studies and projects are separate groups on Work, with no numbers |
| [0022](0022-map-search-case-study.md) | A case study can list its parts, hold steps, and recreate another product |
| [0023](0023-page-scripts.md) | A script may add to a page, never hold its main content |
