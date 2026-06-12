# Eden Treaty for the API client

The web app needs a typed client for the ElysiaJS API. We chose Eden Treaty (`@elysiajs/eden`) over OpenAPI codegen and hand-rolled `fetch` because Eden derives the client type directly from the live `App` type (`apps/api/src/app.ts`) — no build step, no generated artefact to keep in sync, and types update the moment the route changes.

## Considered options

- **Eden Treaty** — chosen. Type-safe by construction; the client and API share the same TypeScript graph via a `workspace:*` dep on `api`.
- **OpenAPI codegen** (e.g. `openapi-typescript`). `@elysiajs/openapi` is already installed for docs, so the spec exists. Rejected: codegen adds a build step, the generated file can drift from the live API between runs, and we lose the runtime narrowness of TypeBox-derived types.
- **Hand-rolled fetch** with shared DTO types. Rejected: every route is a new boilerplate site for the wrong status/body shapes to creep in.

## Consequences

- The web app builds against the API's TypeScript source. A breaking change in `apps/api` surfaces as a `check-types` failure in `apps/web` — caught at PR time, not at runtime.
- `@elysiajs/eden` and `elysia` versions must move together. Mismatched versions produce confusing type errors. Both are pinned in the relevant `package.json`s.
- A non-TS consumer (mobile in another stack, third-party integrator) cannot use this client. If that becomes a requirement, expose the OpenAPI document and add a second client; do not retire Eden for the web consumer.
- `apps/api/src/app.ts` keeps both the Elysia instance and the `.listen` bootstrap together (single entrypoint). The `App` type is re-exported from `apps/api/src/type.ts` as a type-only re-export; consumers import via `api/type`. Type-only imports are erased at compile time, so the `.listen` side effect never reaches a client bundle.
