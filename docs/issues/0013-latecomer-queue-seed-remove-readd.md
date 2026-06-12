---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [11]
milestone: mvp
---

# queue: latecomer (3 sources, queueSeed 0/avg) + remove/re-add mid-session

## What to build

Mid-session roster motion per `docs/requirements/05-rotation-queue.en.md`. Latecomers join
with wait = 0 from three sources (prototype-proven): check in someone already signed up, add
a club Member not on the roster, add a new Guest. The Host/Admin chooses the initial
`queueSeed` — 0 (catch-up) or group avg(P) (no advantage); `realGames` always starts at 0 and
queueSeed never counts as a real game (money/stats/rating use realGames only). **remove**
takes a player out entirely (not called, not queued); their played games still count in
summary and money; Host/Admin can re-add them.

- Module: `play`/`roster` — commands `add-latecomer` (3 sources), `remove-player`, `re-add`.
- Web: latecomer dialog with the catch-up choice; remove with confirm (prototype design).

## Acceptance criteria

- [ ] All 3 latecomer sources work mid-Playing with the queueSeed choice applied.
- [ ] P-based ordering uses realGames + queueSeed; money/stats ignore queueSeed (api test).
- [ ] Removed player disappears from queue/courts but keeps played games in summaries.
- [ ] Re-adding a removed player restores them to the queue.

## Blocked by

- 0011
