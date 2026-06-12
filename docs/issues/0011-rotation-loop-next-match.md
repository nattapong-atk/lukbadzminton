---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [10]
milestone: mvp
---

# play module: Rotation mode re-queue + Next Match loop

## What to build

The default rotation mode per `docs/requirements/05-rotation-queue.en.md`: when a Game's
score is saved and the Host taps Next Match, all 4 leave the court, re-enter the queue
(P + 1 via `realGames`), and the next 4 are pulled from the queue front by the active queue
order. Courts rotate independently — one court's rotation never touches another. Wait time
resets to 0 on entering a court and starts on entering the queue.

- Module: `play` — command `next-match` (per court).
- Web: Next Match button per court on the play-console; queue re-renders.

## Acceptance criteria

- [ ] Next Match re-queues all 4 with incremented realGames and pulls the next 4 in queue order.
- [ ] Other courts' line-ups are untouched by one court's rotation.
- [ ] Wait time resets on play and restarts on re-entering the queue.
- [ ] api tests cover the rotate-and-refill cycle across two courts.

## Blocked by

- 0010
