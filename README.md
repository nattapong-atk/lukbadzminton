# lukbadzminton

Turborepo monorepo for a Vue 3 web app and an ElysiaJS backend.

## Apps & packages

- `apps/web` — Vue 3 + Vite + Pinia + Vue Router + PrimeVue (unstyled, Volt PT) + Tailwind v4 + Vitest. Dev server on `:8080`.
- `apps/api` — Bun + ElysiaJS (`@elysiajs/cors`, `@elysiajs/openapi`, nice-logger, dayjs). CQRS-flavoured module layout. Listens on `:3000`.
- `packages/eden` — `@repo/eden`: Eden Treaty client factory typed end-to-end against `apps/api`'s `App`. Consumed by `apps/web` at `src/resources/Api.ts` (reads `VITE_API_URL`).
- `packages/primevue-volt` — `@repo/primevue-volt`: Volt PT (pass-through) bindings for unstyled PrimeVue.
- `packages/eslint-config` — Shared ESLint flat-config presets: `@repo/eslint-config/base` (TS + stylistic) and `/vue` (extends base + `eslint-plugin-vue` + Vue-strict TS rules).
- `packages/typescript-config` — Shared `tsconfig`s: `base.json`, `vue-app.json`, `vue-node.json`, `vue-package.json`, `bun.json`, `package-dom.json`.

## Commands

Run from repo root.

```sh
bun install         # install all workspaces
bun dev             # apps/web on :8080, apps/api on :3000
bun run build       # production build for apps/web (apps/api uses bun runtime directly).
                    # NOTE: bare `bun build` is the bun bundler builtin — always use `bun run build`.
bun lint            # eslint across all workspaces (--max-warnings 0)
bun lint:fix        # eslint --fix
bun check-types     # vue-tsc / tsc --noEmit per workspace
bun run test        # vitest in apps/web, bun test in apps/api.
                    # NOTE: bare `bun test` is the bun test runner builtin — always use `bun run test`.
```

Scope a task to one workspace (use `bunx turbo`, not `bun exec turbo` — `bun exec` doesn't resolve workspace `node_modules/.bin`):

```sh
bunx turbo dev --filter=web
bunx turbo dev --filter=api
bunx turbo lint --filter=@repo/eslint-config
```

## Pre-commit

Husky + lint-staged at the repo root. Pre-commit runs `bunx lint-staged` which routes per-app file globs to `bun --filter <app> exec eslint --fix`.

## Stack

- **Package manager**: Bun 1.3.14
- **Monorepo**: Turborepo 2.9
- **Lockfile**: `bun.lock`

For deeper guidance (per-app conventions, the `api/type` re-export pattern, the `unwrap` vs raw Eden convention, etc.) see [`AGENTS.md`](./AGENTS.md).
