# Naming conventions

## apps/api (Elysia)

| File | Pattern | Example |
|---|---|---|
| HTTP controller | `<verb>.http.controller.ts` | `create.http.controller.ts` |
| Service | `<verb>.service.ts` | `create.service.ts` |
| TypeBox model | `<verb>.model.ts` | `create.model.ts` |
| Test (colocated) | `<verb>.spec.ts` | `create.spec.ts` |
| Module composition | `<feature>.module.ts` | `todo.module.ts` |

- **Folder and file slugs use kebab-case.** The `<verb>` and `<feature>` segments above are
  kebab-case when multi-word: folders `commands/find-all/`, `modules/meat-cut-type/`; files
  `find-all.http.controller.ts`, `meat-cut-type.module.ts`. Never camelCase or snake_case a path.
- Model namespace: `<Verb><Feature>Model` (e.g. `CreateTodoModel`); inside it export `body`, `item`,
  `response`, … each as a runtime value with a matching `typeof X.static` type.
- Controller instance: `<Verb><Feature>Controller`; service class: `<Verb><Feature>Service`.

## apps/web (Vue)

| Thing | Pattern | Example |
|---|---|---|
| Component | `PascalCase.vue` | `HomePage.vue` |
| Composable | `useName.ts`, exports `useName()` | `useTodos.ts` |
| Pinia store | `Name.ts`, exports `useNameStore()` | `Auth.ts` → `useAuthStore()` |
| Route module | `Name.router.ts` | `Auth.router.ts` |
| Resources entry | `Api.ts` | `src/resources/Api.ts` |

- **Folder names use kebab-case** (e.g. `src/router/modules/`, a `meat-cut-type/` feature folder),
  even though the files inside are PascalCase. Files follow the table above.

## Both apps

- Path aliases over deep relative paths: `@/` (web) and the api's configured aliases.
- TypeScript: prefer inline `import type`.
