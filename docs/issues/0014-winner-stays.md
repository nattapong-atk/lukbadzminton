---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [11]
milestone: mvp
---

# play module: Winner Stays (per-court streak, max N forced-off)

## What to build

Rotation mode 2 per `docs/requirements/05-rotation-queue.en.md`: the winning side stays, the
losing side re-enters the queue, 2 challengers are pulled. Max win streak N (1–10, default 3,
set at Preparing in 0008); reaching N forces both winners off. Streak tracked per court,
reset to 0 on loss or forced-off. Rolling — winners keep playing without a full-court reset.
The incumbent team is never re-paired by later balancing.

- Module: `play` — `next-match` branches on rotationMode; streak state per court.
- Web: streak indicator on the court card (prototype design).

## Acceptance criteria

- [ ] Winners stay as a fixed team; losers re-queue; 2 challengers pulled by queue order.
- [ ] Streak increments per court, resets on loss, forces both off at N.
- [ ] Streak state survives other courts rotating (per-court isolation, api test).
- [ ] An away challenger is skipped when pulling challengers.

## Blocked by

- 0011
