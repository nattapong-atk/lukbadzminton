---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [11]
milestone: mvp
---

# queue: Waiting-Time order + timestamp wait clock + away freeze/return

## What to build

Per `docs/requirements/05-rotation-queue.en.md`: the second queue-ordering rule —
**Waiting Time** (longest wait first), switchable mid-session effective next rotation. Wait
time **must be computed at render from an entered-queue timestamp** plus a frozen offset
while away — NOT ticked server- or store-side (the prototype ticks every second; do not copy
that). The **away** state (pause + not-ready collapsed): shown in the queue with a badge,
skipped when their turn comes, wait clock frozen (no free climbing); on return they re-enter
from the frozen value. Host/Admin can set away/return on anyone.

- Module: `queue`/`play` — commands `set-away`, `return`; queue ordering in the pick logic.
- Web: away badge + admin pause buttons per queue row (prototype design), mm:ss display.

## Acceptance criteria

- [ ] Switching queueOrder mid-session changes the next pull, not the current courts.
- [ ] Wait time derives from timestamps (api test can assert without sleeping).
- [ ] An away player is skipped by pulls, shows frozen wait, resumes from the frozen value.
- [ ] Waiting-Time order pulls longest-wait first; P-based tiebreak preserved per spec key.

## Blocked by

- 0011
