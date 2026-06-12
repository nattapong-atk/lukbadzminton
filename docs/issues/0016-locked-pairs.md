---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [11]
milestone: mvp
---

# queue: locked pairs (partner-follows, team-forming constraint)

## What to build

Locked Pair per `CONTEXT.md` and the locked-pairs section of
`docs/requirements/05-rotation-queue.en.md`: Host/Admin locks two players to always play on
the same team, unlockable any time (effective next rotation); at most one pair per player;
doubles only (hidden in 1v1). Queue semantics — the partner follows: the first member is
picked only when their own turn comes; the partner (if waiting) joins immediately, jumping
the queue. With one slot left, prefer a candidate whose partner isn't waiting; team forming
never splits a pair; in Winner Stays a lock never overrides the incumbent team; if one member
is away/removed the lock lies dormant (not auto-removed). The prototype's
`pickFromQueue`/`formTeams` logic encodes these decisions precisely — mirror its joiner/fit
rules, which the spec text was derived from.

- Module: `queue`/`play` — commands `lock-pair`, `unlock-pair`; pick + team-form constraints.
- Web: 🔗 lock UI on the play-console (prototype design).

## Acceptance criteria

- [ ] Partner-follows: partner jumps the queue when the first member is picked (api test).
- [ ] Last-slot prefers an unlocked candidate; a pair splits only when unavoidable.
- [ ] Team forming keeps every locked pair on one team across all rotation modes.
- [ ] Lock dormant while a member is away/removed; resumes on return; 1v1 hides the feature.

## Blocked by

- 0011
