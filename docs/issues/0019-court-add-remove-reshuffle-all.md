---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [17]
milestone: mvp
---

# play module: add/remove court + reshuffle-all (SB strong+weak vs middle)

## What to build

Court-count management mid-session per `docs/requirements/04-matchmaking.en.md`: Host/Admin
adds a court (fills from the queue) or removes one (players re-queue) with a confirm.
**Reshuffle all courts**: every on-court player + the waiting pool re-form from scratch —
with SB on, the full re-form arranges strong+weak vs middle per court (prototype-proven
behavior); with SB off, queue order + locks + variety apply. Hand-editing a single court is
v2 — reshuffle-all is the MVP's only manual re-form.

- Module: `play` — commands `add-court`, `remove-court`, `reshuffle-all`.
- Web: add/remove with ConfirmDialog + reshuffle button (prototype design).

## Acceptance criteria

- [ ] Add court pulls the next players per the priority stack; remove re-queues its players.
- [ ] Reshuffle-all re-forms every court; locked pairs stay together; SB balances when on.
- [ ] Streak/block state resets on reshuffle (Winner Stays / Play Streak courts).
- [ ] api tests cover add/remove/reshuffle with locks + SB interplay.

## Blocked by

- 0017
