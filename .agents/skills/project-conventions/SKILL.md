---
name: project-conventions
description: This repo's how-we-build conventions for the lukbadzminton monorepo (Bun + Turborepo; apps/web Vue 3 + Eden, apps/api ElysiaJS). Load before non-trivial work and open the matching reference topic. Covers api module pattern, the Eden HTTP layer, Vue conventions, naming, testing, and how to author roadmap work.
---

# Project conventions

Detailed conventions for the **lukbadzminton** monorepo. `AGENTS.md` is the terse orientation;
this skill holds the deep detail. Load the topic you need — don't read all of them.

**Policy:** new subsystems follow the skill; existing code mirrors what's already there. If a topic
and existing code disagree, the existing code wins for that area — note the drift, don't silently
rewrite.

## Topic map

| You are about to… | Open |
|---|---|
| Add or edit an `apps/api` feature (Elysia module, command/query, TypeBox model) | `reference/api-module-pattern.md` |
| Call the api from `apps/web` (Eden, `unwrap` vs raw `{ data, error }`) | `reference/eden-api-layer.md` |
| Write Vue UI (Volt/PrimeVue, Tailwind, Pinia, routing, auto-import) | `reference/vue-conventions.md` |
| Name a file in either app | `reference/naming.md` |
| Write or run a test | `reference/testing.md` |
| Break a feature into a roadmap / issues | `reference/authoring-work.md` |

## What this skill is not

- Not a domain glossary — that's `CONTEXT.md` at the repo root (grows lazily via `/grill-with-docs`).
- Not a framework manual — for ElysiaJS / Turborepo internals, the locked external skills
  (`.agents/skills/elysiajs`, `.agents/skills/turborepo`) are authoritative.
- Not a feature roadmap — `authoring-work.md` describes *how* to author work, not *what* to build.
