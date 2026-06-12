# Eden api layer (web → api)

The web app talks to the api through **Eden Treaty**, typed directly from the api's `App` type.
No manual DTOs, no provider classes, no codegen. Decision recorded in **ADR-0001**.

The configured client lives at `apps/web/src/resources/Api.ts`:

```ts
import { createApiClient } from '@repo/eden'

export const apiClient = createApiClient(import.meta.env.VITE_API_URL)

export { unwrap } from '@repo/eden'
export type { App, Treaty } from '@repo/eden'
```

## Default — `unwrap(...)`

`unwrap` returns a plain `Promise<T>` that rejects on any non-2xx. Use it for the vast majority of
call sites (composables, Pinia actions, top-level `await`, TanStack Query) — anywhere the caller
already handles promise rejection.

```ts
const result = await unwrap(apiClient.api.todos.get())
todos.value = result.data
```

## Exception — raw `{ data, error }`

Use the raw Eden form **only** when the UI must branch on `error.status` (e.g. a form mutation where
`409` → conflict toast, `400` → field errors). Eden narrows `error.value` per status, which `unwrap`
discards. Leave a one-line comment explaining the status-specific reason.

```ts
// raw eden: need to distinguish 409 (conflict) from 400 (validation) for the form
const { data, error } = await apiClient.api.todos.post(payload)
if (error) {
  if (error.status === 409) showConflictToast(error.value)
  else if (error.status === 400) setFieldErrors(error.value)
  return
}
```

Don't mix the two styles arbitrarily in the same flow — pick by use case.

## Why Eden here (and not the Axios provider pattern)

A sibling project (incha-beed-frontend) uses Axios + `I<Name>Provider` classes + `urlPrefix` + humps
camelCase + hand-written `Request`/`Response` DTO files per feature. This repo deliberately does not.

| | Eden Treaty (this repo) | Axios provider pattern |
|---|---|---|
| api contract | Compile-time, from the live `App` type | Hand-written DTOs, can drift |
| Boilerplate | None per route | A provider + 2 DTO files per feature |
| Breaking api change | Surfaces as `check-types` failure at PR time | Silent until runtime |
| web⇄api coupling | Coupled in the type graph (intended in a monorepo) | Decoupled |
| Best when | Single repo, TS on both ends | web + api may split repos / non-TS consumers |

We keep Eden because the provider pattern would fight the monorepo type graph and duplicate what Eden
gives for free. If a non-TS consumer ever appears, expose the OpenAPI doc and add a *second* client —
don't retire Eden for web (per ADR-0001).
