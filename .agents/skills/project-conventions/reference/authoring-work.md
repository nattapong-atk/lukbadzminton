# Authoring work (roadmap → issues)

How to turn a feature idea into buildable work for this repo. This is a *method*, not a backlog.

## The shape

- **Roadmap = `milestone` frontmatter.** A milestone groups the issues for one coherent capability.
- **Work item = a local issue file** under `docs/issues/`, authored with the installed skills:
  `/to-prd` (capture the spec from context) → `/to-issues` (break the PRD into
  independently-grabbable issues). Tracker details and the file format live in
  `docs/agents/issue-tracker.md`; triage labels in `docs/agents/triage-labels.md`.
- **Slice = a vertical tracer bullet**, not a horizontal layer. One issue should cut top-to-bottom:
  an `apps/api` module verb **and** the `apps/web` page/route/Eden call that exercises it — so the
  slice is demoable on its own. Avoid "build all api, then all web" issues.

There is intentionally **no `.ai-task/` folder** and no Figma dependency — work lives in the issue
tracker, agent-grabbable.

## A good issue names

- **Module** — the `apps/api/src/modules/<feature>` folder (new or existing).
- **Verb(s)** — which `commands/` and/or `queries/` (e.g. `create`, `find-all`).
- **Model namespace** — the TypeBox `namespace` and its `body`/`response` shape.
- **Route** — the Elysia `prefix` + method, and the Eden call path the web side will use.
- **Web surface** — the page/component + route module + whether it uses `unwrap` or raw Eden.
- **Test** — the `*.spec.ts` that proves the slice (see `testing.md`).
- **Done** — an observable acceptance check (a request returns X; the page renders Y).

## Sizing

Prefer the smallest slice that's still demoable end-to-end. If an issue can't be cut vertically
without a giant blast radius, split by verb (read slice before write slice) rather than by layer.

## Vocabulary

Name domain concepts using `CONTEXT.md`. If the term you need isn't there yet, that's a signal —
either you're inventing language the project doesn't use, or there's a real gap to resolve with
`/grill-with-docs` before writing the issue.
