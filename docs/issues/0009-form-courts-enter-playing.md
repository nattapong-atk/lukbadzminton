---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [8]
milestone: mvp
---

# play module: form first-round courts (P-based pick) + Playing transition

## What to build

Preparing → Playing per `docs/requirements/04-matchmaking.en.md`: form the first round one
round at a time from checked-in players — fill each court from the queue (P-based key
`realGames + queueSeed`), overflow stays in the waiting queue showing queue rank and games
played (P). Playing is not reversible. Multiple courts draw independently from the shared
pool. Supports both 2v2 and 1v1 court sizes. The prototype play-console (columns layout,
CourtCard/QueueSection partials) is the design source for the real Playing page.

- Module: `apps/api/src/modules/play` (or within `session`) — command `begin-play`,
  query `court-state` (courts + queue for the page).
- Web: real play-console page rendering courts + waiting queue from the API.

## Acceptance criteria

- [ ] Begin-play forms courts from checked-in players only; overflow lands in the queue in order.
- [ ] Playing cannot revert to Preparing or Recruiting.
- [ ] 1v1 sessions form 2-player courts; 2v2 form 4-player courts with two teams.
- [ ] Page shows courts (teams side-by-side) + queue with P per player.
- [ ] api tests cover court formation counts and queue overflow ordering.

## Blocked by

- 0008
