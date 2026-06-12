---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [14]
milestone: mvp
---

# play module: Play Streak — real 2-game block (NOT the prototype alias)

## What to build

Rotation mode 3 per `docs/requirements/05-rotation-queue.en.md`. The prototype aliases Play
Streak to Rotation — that is a documented spec divergence (see the prototype NOTES.md audit);
build the real thing: a fixed 2-game block, no config. Game 1 pulls 4 from the queue → the
game-1 winners stay + 2 challengers play game 2 → after game 2 **all 4 re-enter the queue
(full reset)**, P+1 per game played. Unlike Winner Stays the whole court resets every 2
games — the clean rebalance point Skill-Balanced exploits in 0017.

- Module: `play` — block state per court (game 1 vs game 2 of the block).
- Web: block indicator on the court card (which game of the block is live).

## Acceptance criteria

- [ ] Game 1 winners stay for exactly one more game; after game 2 the whole court re-queues.
- [ ] Block state is per court and survives other courts rotating.
- [ ] P increments per game (a stayer gets 2 P across the block).
- [ ] api tests walk a full block on one court while another runs plain Rotation.

## Blocked by

- 0014
