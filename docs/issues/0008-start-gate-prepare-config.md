---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [5]
milestone: mvp
---

# session module: start gate + Preparing config (format, rotationMode lock, queue, SB, variety)

## What to build

The Recruiting → Preparing transition per `docs/requirements/02-session.en.md` +
`04-matchmaking.en.md` + `05-rotation-queue.en.md`. "Start" requires at least one Host or
Admin on the roster (a non-attending Host must appoint an attending Admin first); the
prototype additionally gates on ≥ 4 checked-in players — keep that. Preparing closes self
sign-up, is revertible to Recruiting, and configures: format (2v2 default / 1v1), rotation
mode (Rotation / Winner Stays + max streak 1–10 default 3 / Play Streak), queue order
(P-based / Waiting Time), Skill-Balanced toggle (hidden for 1v1), avoid-repeat toggle.
`rotationMode` locks at Preparing; `queueOrder`, SB, and variety may change mid-session.
Prototype `prepare` page is the design source.

- Module: `session` commands `start` (gate + transition), `revert`, `update-config`.
- Web: real prepare page; config controls disabled per state rules.

## Acceptance criteria

- [ ] Start rejected without a Host/Admin on the roster or with < 4 checked-in players.
- [ ] Preparing closes self sign-up; revert to Recruiting re-opens it.
- [ ] rotationMode immutable after Preparing; queueOrder/SB/variety editable later.
- [ ] SB control hidden/disabled when format = 1v1.
- [ ] api tests cover the gate, the revert, and the config lock matrix.

## Blocked by

- 0005
