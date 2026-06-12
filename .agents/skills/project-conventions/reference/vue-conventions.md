# Vue conventions (apps/web)

Vue 3.5 + Vite + Pinia + Vue Router + PrimeVue (unstyled, Volt PT) + Tailwind v4. Dev server `:8080`.

## PrimeVue + Volt + Tailwind

PrimeVue runs **unstyled**; styling comes from the Volt pass-through (PT) bindings in
`@repo/primevue-volt`. Never re-enable PrimeVue's default theme. Style with Tailwind v4 utilities.

## Auto-import (don't add imports for components)

`unplugin-vue-components` auto-imports Vue components and PrimeVue widgets — tags like `<Card>` /
`<Button>` resolve with no `import`. The generated registry is `apps/web/components.d.ts` (committed).

Still need explicit imports: composables, types, and third-party **non-component** modules (e.g.
`@iconify/vue`'s `Icon`).

## State — Pinia setup stores

Use the setup-store form only:

```ts
export const useExampleStore = defineStore('example', () => {
  const items = ref<Item[]>([])
  return { items }
})
```

## Routing

Lazy-loaded route modules under `src/router/modules/<Name>.router.ts`, merged at the router root.
Page components are lazy `() => import(...)`. (Current modules: `Auth.router.ts`.)

## HTTP

Call the api via the Eden client — see `eden-api-layer.md`. Don't add Axios or a fetch wrapper.

## Path alias

`@/` → `apps/web/src`. Use it instead of relative paths that climb out of a folder.

## Lint runs inside Vite

ESLint runs during `dev`/`build` via `vite-plugin-eslint2`, not only in `bun run lint`. Zero-warning
policy (`--max-warnings 0`) — a stray warning fails the build, so fix as you go.
