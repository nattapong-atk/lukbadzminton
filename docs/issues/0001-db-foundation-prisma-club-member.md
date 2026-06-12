---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: []
milestone: mvp
---

# DB foundation: Prisma + PostgreSQL, club/member schema, member find-all slice

## What to build

Wire Prisma + PostgreSQL into `apps/api` and prove the stack with one thin slice: a Club and
its Members readable end-to-end. Schema covers Club (one per LINE group) and Member (LINE
identity inside a Club) per `CONTEXT.md`; a Member belongs to exactly one Club, and the same
person in two LINE groups is two independent Members.

- Module: `apps/api/src/modules/member`, query `find-all` (scoped by club).
- Model namespace: `FindAllMemberModel` (TypeBox, response = members with display name/avatar).
- Route: `GET /api/v1/clubs/:clubId/members`; web calls it via Eden `unwrap`.
- Web surface: minimal dev page (or extend an existing prototype-adjacent page) listing
  members of a seeded club.
- Seed script for one Club + a few Members so the slice is demoable without LINE.

## Acceptance criteria

- [ ] `bun dev` runs api with a reachable PostgreSQL via Prisma; migrations committed.
- [ ] `GET /api/v1/clubs/:clubId/members` returns the seeded members, typed end-to-end through Eden.
- [ ] A web page renders the member list from the real API (no FlowStore).
- [ ] api test (`bun test`) covers the find-all service against a test database.
- [ ] `bun lint` + `bun check-types` pass.

## Blocked by

None - can start immediately
