# api module pattern (apps/api)

ElysiaJS, CQRS-flavoured. Every feature is one folder under `apps/api/src/modules/<feature>/`.
The canonical, working reference is **`apps/api/src/modules/todo/`** — copy it, don't invent a shape.

## Layout

```
modules/<feature>/
  commands/<verb>/<verb>.http.controller.ts   # route + validation
  commands/<verb>/<verb>.service.ts            # business logic
  commands/<verb>/<verb>.model.ts              # TypeBox schemas (namespace)
  commands/<verb>/<verb>.spec.ts               # colocated bun test
  queries/<verb>/...                           # same four files, read side
  <feature>.module.ts                          # composes every controller
```

`commands/` mutate, `queries/` read. Verbs seen in `todo`: `create`, `update`, `delete` (commands);
`find-all`, `find-one` (queries).

## Model = TypeBox namespace (runtime value + `.static` type)

Export a `namespace` per verb. Each schema is declared once as a runtime value, and its type is
pulled with `typeof X.static`. From `commands/create/create.model.ts`:

```ts
import { t } from 'elysia'

export namespace CreateTodoModel {
  export const item = t.Object({
    id: t.String({ format: 'uuid' }),
    title: t.String({ minLength: 1, maxLength: 120 }),
    description: t.Nullable(t.String({ maxLength: 500 })),
    completed: t.Boolean(),
    createdAt: t.String({ format: 'date-time' }),
    updatedAt: t.String({ format: 'date-time' })
  })
  export type item = typeof item.static

  export const body = t.Object({
    title: t.String({ minLength: 1, maxLength: 120 }),
    description: t.Optional(t.Nullable(t.String({ maxLength: 500 })))
  })
  export type body = typeof body.static

  export const response = t.Object({
    message: t.Literal('success'),
    data: item
  })
  export type response = typeof response.static
}
```

## Controller = thin route, named Elysia instance

```ts
import { Elysia } from 'elysia'
import { CreateTodoModel } from './create.model'
import { CreateTodoService } from './create.service'

export const CreateTodoController = new Elysia({ name: 'CreateTodoController' })
  .post('/', async ({ body, set }) => {
    set.status = 201
    const data = await CreateTodoService.execute(body)
    return { message: 'success' as const, data }
  }, {
    body: CreateTodoModel.body,
    detail: { summary: 'Create a new todo', tags: ['Todo'] },
    response: { 201: CreateTodoModel.response }
  })
```

Notes: name every Elysia instance (chaining + dedup rely on it). Validate via `body`/`params`/`query`
and declare `response` per status. `detail.tags` drives the OpenAPI grouping.

## Service = static class, framework-free

```ts
export class CreateTodoService {
  static async execute (body: CreateTodoModel.body): Promise<CreateTodoModel.item> { /* … */ }
}
```

No Elysia imports in services — they take a typed `body`/args and return the model type. (The current
`todo` service persists to a `*.mock.json`; real features will swap that for a repo/db without
changing the controller contract.)

## Compose the module

```ts
const TodoModule = new Elysia({ name: 'TodoModule', prefix: '/todos', tags: ['Todo'] })
  .use(FindAllTodoController)
  .use(CreateTodoController)
  // …one .use() per controller
export default TodoModule
```

The module sets the route `prefix`; mount it in the app composition root under the global `/api` prefix.

## Errors

Throw a custom error from `src/libs/middlewares/error-handler/domain/exceptions/` — existing classes:
`BadRequestError`, `UnauthorizedError`, `ConflictError`. The global `ErrorHandler` middleware catches
them and shapes the response. Don't hand-roll status codes in a controller for error cases.

## dayjs

Import from `@/libs/plugins/dayjs.plugin` (already extended with the required plugins). Never import
bare `dayjs`.

## Adding a new module — checklist

1. `mkdir modules/<feature>`, copy `todo`'s `commands/`+`queries/` shape for the verbs you need.
2. Per verb: write `<verb>.model.ts` (namespace), `<verb>.service.ts` (static class), `<verb>.http.controller.ts` (named instance), `<verb>.spec.ts`.
3. Compose them in `<feature>.module.ts` with a `prefix` + `tags`.
4. Mount the module in the app composition root.
5. `cd apps/api && bun test src/modules/<feature>` and `bun check-types` (see `testing.md`).
6. The web client picks up the new routes automatically through Eden — no codegen (see `eden-api-layer.md`).
