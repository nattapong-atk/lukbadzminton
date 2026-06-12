# Testing

Two runners — one per app. `bun run test` (turbo) runs both. `test` depends on `^build`.

| App | Runner | Test files |
|---|---|---|
| `apps/web` | Vitest | `*.spec.ts` |
| `apps/api` | `bun test` | `*.spec.ts`, colocated next to the verb (e.g. `commands/create/create.spec.ts`) |

> Do **not** run a bare `bun test` from the repo root — that invokes Bun's built-in test runner across
> everything. Scope it (below) or go through `bun run test`.

## Run a single test

`bun --filter <app> exec <bin>` can't resolve workspace bins — `cd` into the app:

```sh
# web — one file / by name
cd apps/web && bunx vitest run src/path/to/file.spec.ts
cd apps/web && bunx vitest -t "test name"

# api — one file
cd apps/api && bun test src/modules/<feature>/commands/<verb>/<verb>.spec.ts
```

## Conventions

- Colocate the test with the code it covers (the `todo` module does this per verb).
- api services are framework-free static classes — test `Service.execute(...)` directly, no HTTP needed.
- Type checks are separate: `bun check-types` (vue-tsc / tsc --noEmit per app). Green tests ≠ green types.
