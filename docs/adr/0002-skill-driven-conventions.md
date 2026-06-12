# Skill-driven conventions over a monolithic AGENTS.md

The repo's how-we-build rules need a home that scales as the badminton domain lands. We split them
between a terse `AGENTS.md` (orientation) and a local `project-conventions` skill (`SKILL.md` index +
`reference/` topic files), rather than growing everything inline in `AGENTS.md`.

## Considered options

- **Skill-driven split** — chosen. `AGENTS.md` stays a short orientation and points to the skill; deep
  detail lives in per-topic files (`api-module-pattern`, `eden-api-layer`, `vue-conventions`,
  `naming`, `testing`, `authoring-work`). An agent loads only the topic it needs. This is the method a
  sibling project (incha-beed-frontend) uses, and the repo already has skill infrastructure
  (`.agents/skills/` + `.claude/skills/` symlinks).
- **Monolithic `AGENTS.md`** — one ~500-line source of truth, everything inline (the incha-beed-api
  style). Rejected: this is a **two-stack monorepo** (Vue+Eden web, Elysia api); a single file makes
  every agent read web rules to touch api and vice-versa, and the file grows unbounded as the domain
  fills in.
- **Leave `AGENTS.md` as-is, add nothing** — rejected: no home for the module/Eden/testing detail or
  the work-authoring method; conventions would live only in maintainers' heads.

## Consequences

- Detail is spread across topic files. Reversing to a monolith later is real work (re-merging topics),
  which is part of why this is recorded as a decision.
- The skill is **first-party and local**: it lives in `.agents/skills/project-conventions/`, is
  symlinked into `.claude/skills/`, and is deliberately **not** in `skills-lock.json` (hash-locking a
  local skill is pointless churn; locking is for the github-sourced `elysiajs`/`turborepo` skills).
- `AGENTS.md` must not duplicate topic detail — it points; the skill holds. Duplication is the failure
  mode to watch for.
- Topic files can drift from code. They're grounded in real paths (e.g. `apps/api/src/modules/todo/`,
  `apps/web/src/resources/Api.ts`) and should be updated alongside the code they describe.
- This does **not** reverse ADR-0001 (Eden Treaty) — `eden-api-layer.md` enshrines and links it.
