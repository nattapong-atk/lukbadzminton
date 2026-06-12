---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [11]
milestone: mvp
---

# session: player live view (read-only, polling)

## What to build

Per `docs/requirements/09-live-view.en.md`: every signed-up player can open the Session's
LIFF page during Playing and see, live without manual refresh (polling is fine): their own
queue position + wait time, the courts and current matchups, the waiting queue with away
badges, their own running cost so far, and the Session Scoreboard so far. Read-only for
non-Host/Admin (self-serve actions are v2). Guests have no personal view. Responsive per the
spec: mobile single-column baseline; the Host console multi-column on iPad/desktop already
comes from the play-console design.

- Web-led slice over existing queries (court-state 0009, scoreboard 0020, costs 0023 —
  running cost may show 0 until expenses exist; extend the query if needed).
- Web: viewer-role rendering of the play page + a polling composable.

## Acceptance criteria

- [ ] A non-Host player sees courts/queue/own position updating without refresh.
- [ ] No mutating controls render for non-Host/Admin viewers.
- [ ] Own running cost + session scoreboard visible during Playing.
- [ ] Layout holds on mobile width (single column) and uses columns on desktop.

## Blocked by

- 0011
