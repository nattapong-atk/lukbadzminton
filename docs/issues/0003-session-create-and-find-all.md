---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [1]
milestone: mvp
---

# session module: create + find-all — sessions list & create pages go live

## What to build

The Session lifecycle's first two verbs per `docs/requirements/02-session.en.md`: any Member
creates a Session (date, start–end time, place, court count, booking status, optional
description, optional "sign myself up"); creator becomes Host and first Admin; status starts
at Recruiting; the system issues a short Session code. List shows this Club's Sessions with
status filters. Multiple Sessions may be open at once.

The prototype pages (`sessions`, `session-create`) are the design source — graduate them into
real pages backed by Eden instead of FlowStore. Until 0002 lands, use a dev-mode fake member
header so the slice stays AFK.

- Module: `apps/api/src/modules/session`, command `create`, query `find-all`.
- Routes: `POST /api/v1/sessions`, `GET /api/v1/sessions`; Eden `unwrap` on the web side.
- Web: real sessions list + create form (PrimeVue Forms + zod), routed outside `/prototype`.

## Acceptance criteria

- [ ] Creating a Session returns it with a unique code, Recruiting status, creator as Host+Admin.
- [ ] List page shows sessions filtered by status; create form validates per the spec fields.
- [ ] api tests cover create (Host/Admin assignment, code issue) and find-all.
- [ ] `bun lint` + `bun check-types` pass.

## Blocked by

- 0001
