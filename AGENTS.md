# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> `CLAUDE.md` is a symlink to `AGENTS.md`. Edit `AGENTS.md`; both stay in sync.

## What this is

**Lukbadzminton** — a LINE-first casual badminton group manager (ก๊วนแบด): a bot in a LINE group
+ LIFF pages + LINE Login. Two product pillars: a persistent per-Club Elo **Rank** and a smart
**queue/rotation** system; expenses/settlement adapted from CourtFair. The product spec lives in
`docs/requirements/00-…11-*.en.md` (`.en.md` canonical, `.th.md` translations — Thai is generated
via translation, never hand-written). Platform decision: ADR-0003 (LINE-first, no standalone web
product).

## Project conventions skill

This file is the orientation. **Detailed conventions live in the `project-conventions` skill** —
load it (or read the topic files directly under `.agents/skills/project-conventions/reference/`)
before non-trivial work:

- api module pattern → `api-module-pattern.md`; web→api Eden calls → `eden-api-layer.md`
- Vue UI → `vue-conventions.md`; file naming → `naming.md`; tests → `testing.md`
- breaking a feature into roadmap/issues → `authoring-work.md`

New subsystems follow the skill; existing code mirrors what's already there. Domain vocabulary lives
in `CONTEXT.md` (grows lazily via `/grill-with-docs`). The rationale for this split is ADR-0002.

## Stack

- **Package manager**: Bun 1.3.14 (declared in `packageManager` field). Use `bun install`, not `npm`/`pnpm`/`yarn`. Lockfile: `bun.lock`.
- **Monorepo**: Turborepo 2.9 with workspaces `apps/*` and `packages/*`.
- **`apps/web`**: Vue 3.5 + Vite 7 + Pinia + Vue Router + PrimeVue (unstyled, Volt PT) + Tailwind v4 + Vitest. Vite dev server on `:8080`.
- **`apps/api`**: Bun + ElysiaJS 1.4 + `@elysiajs/cors` + `@elysiajs/openapi` + `@tqman/nice-logger` + dayjs. CQRS-flavoured module layout. Listens on `:3000`.

## Commands

Run from repo root unless noted.

```sh
bun install                       # install all workspaces
bun dev                           # turbo run dev — web (:8080) + api (:3000)
bun run build                     # turbo run build (apps/web → dist/; apps/api has no build) — DO NOT use bare `bun build` (bun bundler builtin)
bun lint                          # turbo run lint — eslint --max-warnings 0 (zero-warning policy)
bun lint:fix                      # turbo run lint:fix — eslint --fix
bun check-types                   # turbo run check-types — vue-tsc / tsc --noEmit per app
bun run test                      # turbo run test — vitest (web), bun test (api) — DO NOT use bare `bun test` (bun test runner builtin)
```

`apps/web` extra build modes: `bun --filter web run build:alpha` (`--mode development`), `bun --filter web run build:staging` (`--mode staging`).

Scope to a single workspace with a turbo filter (use `bunx turbo`, not `bun exec turbo` — `bun exec` does not resolve workspace `node_modules/.bin`):

```sh
bunx turbo dev --filter=web
bunx turbo build --filter=web
bunx turbo lint --filter=api
```

Run a single test (cd into the app — `bun --filter <app> exec <bin>` cannot find workspace bins either):

```sh
cd apps/web && bunx vitest run src/path/to/file.spec.ts   # single web test file
cd apps/web && bunx vitest -t "test name"                  # by test name
cd apps/api && bun test src/path/to/file.spec.ts           # single api test file
```

## Architecture

- `apps/web` (Vite, port 8080) — Vue 3 SPA. Conventions: Volt unstyled PrimeVue + Tailwind, Pinia setup stores, `@/` path alias, lazy-loaded route modules under `src/router/modules/`. HTTP layer is `@repo/eden` (Eden Treaty over the `App` type from `apps/api`); the configured client lives at `src/resources/Api.ts` and reads `import.meta.env.VITE_API_URL`.
- `apps/api` (Bun + ElysiaJS, port 3000) — REST API. Module layout: `src/modules/<feature>/` contains `commands/<verb>/<verb>.{http.controller,service,model}.ts` and `queries/<verb>/...`; each feature is composed in `<feature>.module.ts` and re-exported. TypeBox schemas live in `<verb>.model.ts` exported as a namespace, both as a runtime value and its `typeof X.static` type (e.g. `namespace FindAllTodoModel { export const response = t.Object(...); export type response = typeof response.static }`). Custom errors live in `src/libs/middlewares/error-handler/domain/` and are caught by `ErrorHandler` middleware. `dayjs` is imported via `@/libs/plugins/dayjs.plugin` (already extended with the required plugins — do not import bare `dayjs`).
- `packages/primevue-volt` (`@repo/primevue-volt`) — Volt PT (pass-through) bindings for unstyled PrimeVue, consumed by `apps/web`.
- `packages/eden` (`@repo/eden`) — Eden Treaty client factory typed from `apps/api`'s `App`. Exports `createApiClient(baseUrl, options?)`, `unwrap(promise)`, and the `App` / `Treaty` types. See `docs/adr/0001-eden-treaty-for-api-client.md`.
- `packages/eslint-config` — Two flat-config presets:
  - `@repo/eslint-config/base` — js + ts + `@stylistic/*` rules common to both apps. Used by `apps/api`.
  - `@repo/eslint-config/vue` — base + `eslint-plugin-vue` flat/recommended + Vue-strict TS rules (`explicit-function-return-type`, `typedef`, `explicit-module-boundary-types`) + Vue stylistic conventions. Used by `apps/web`.
- `packages/typescript-config` — Five presets: `base.json` (strict common flags), `vue-app.json` (extends `@vue/tsconfig/tsconfig.dom.json` + base, for `apps/web/tsconfig.app.json`), `vue-node.json` (Vite config flavour, for `apps/web/tsconfig.node.json`), `vue-package.json` (Vue libraries, e.g. `packages/primevue-volt`), `bun.json` (bun-types, ES2022 module, for `apps/api/tsconfig.json`), `package-dom.json` (framework-agnostic browser packages with DOM lib, e.g. `packages/eden`).
- `turbo.json` — `build` outputs `dist/**`. `dev` is `cache: false, persistent: true`. `lint:fix` is `cache: false`. `test` depends on `^build` so package builds run first.
- **Target shape of the real app** (pre-implementation): `docs/maps/api-side-map.md` — every api endpoint one line per route under the global `/api/v1` prefix, module by module; `docs/maps/frontend-side-map.md` — pages/views, the 4-route plan (`/sessions/:code` is one page that switches its view on the Session status, so LINE deep links stay stable), stores/composables. MVP work items: `docs/issues/0001-0030`.

## Prototype (`apps/web/src/pages/prototype/`)

Throwaway but **the product's design source of truth** — a full frontend flow (sessions → create →
roster → prepare → play-console → scoreboard → settlement → rank) backed by `FlowStore.ts` (Pinia,
in-memory, sessionStorage-persisted), routed dev-only via `Prototype.router.ts`. Real pages
graduate from it (layout + components), then swap FlowStore for Eden calls.

- **Do not modify the prototype without asking the user first.**
- `play-console/NOTES.md` logs the round-by-round verdicts **and the spec-divergence audit** —
  four shortcuts the real implementation must NOT copy (Play Streak aliased to Rotation, missing
  skip-guard, ticking wait clock, name-only debt block).

## Pre-commit

Root-level Husky + lint-staged. `prepare: husky` lives only in the root `package.json`. The `.husky/pre-commit` hook runs `bunx lint-staged`; `lint-staged.config.js` at the root routes per-app file globs to `bun --filter <app> exec eslint --fix`.

## Conventions worth knowing

- ESLint also runs **inside Vite** in `apps/web` via `vite-plugin-eslint2` — lint errors surface during `dev`/`build`, not just `bun run lint`.
- Vue components and PrimeVue widgets in `apps/web` are **auto-imported** by `unplugin-vue-components` — the generated registry lives in `apps/web/components.d.ts` (gitignored, regenerated by the dev server). Tags like `<Card>` / `<Button>` resolve without an explicit `import`. Composables, types, third-party non-component modules (e.g. `@iconify/vue`'s `Icon`) still need explicit imports.
- `lint-staged.config.js` only covers `apps/{web,api}/**` and `packages/primevue-volt/**`. Source files under any other `packages/*` (e.g. `packages/eden`) are not lint-gated by the pre-commit hook today — rely on `bun lint` in CI / locally for those.
- `apps/web` uses project references: `tsconfig.json` references `tsconfig.app.json` (extends `@repo/typescript-config/vue-app.json`) and `tsconfig.node.json` (extends `@repo/typescript-config/vue-node.json`).
- `apps/api` has no build step — `bun run --watch src/app.ts` runs TypeScript directly. `check-types` is `tsc --noEmit`. The `App` type is re-exported from `src/type.ts` (type-only) so `@repo/eden` can import it via `api/type` without pulling the `.listen` bootstrap into the type graph at the consumer's import site.
- Adding a new app: create under `apps/`, extend the relevant `@repo/typescript-config` preset, import the relevant `@repo/eslint-config` preset, and pick an unused dev port (8080 and 3000 are taken).

### API calls (web → api)

The web app calls the API through the configured Eden client at `apps/web/src/resources/Api.ts` (exported as `apiClient`). Two response styles are available; pick by use case, do not mix arbitrarily.

**Default — `unwrap(apiClient.x.y.get())`**: the helper returns a plain `Promise<T>` that rejects on any non-2xx response. Use this for the vast majority of call sites — composables, Pinia actions, top-level `await`, TanStack Query, anywhere the caller already handles `Promise` rejection. Less boilerplate, one mental model (resolve = success, reject = error).

```ts
const result = await unwrap(apiClient.api.todos.get())
todos.value = result.data
```

**Exception — raw Eden `{ data, error }`**: use only when the UI must branch on `error.status` (e.g. form mutation where `400` → field error, `409` → conflict toast, `500` → retry banner). Eden narrows `error.value` per status, which `unwrap` discards. Whenever you use the raw form, leave a one-line comment explaining the status-specific reason.

```ts
// raw eden: need to distinguish 409 (conflict) from 400 (validation) for the form
const { data, error } = await apiClient.api.todos.post(payload)
if (error) {
  if (error.status === 409) showConflictToast(error.value)
  else if (error.status === 400) setFieldErrors(error.value)
  return
}
```

### Issue tracker

Issues live as local markdown files under `docs/issues/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default canonical vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout: `CONTEXT.md` (glossary — use its terms in issues/tests/code) + `docs/adr/`
at the repo root. See `docs/agents/domain.md`. Requirements: `docs/requirements/` (12 modules,
MUST/SHOULD/MAY, `.en.md` canonical). Requirement changes go through `/grill-with-docs`, which
updates `CONTEXT.md` and the en→th requirement pair inline.
