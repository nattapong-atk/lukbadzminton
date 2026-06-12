---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [14, 15, 16]
milestone: mvp
---

# queue: Skill-Balanced + skip-guard + full priority stack

## What to build

Per `docs/requirements/05-rotation-queue.en.md`. Skill-Balanced toggle (off = random,
changeable mid-session, never in 1v1): the queue picks order; SB adjusts within a window of
the next 1–2 players to balance teams (strong + weak vs the two middle). Balancing input is
Class (BG-…C+) until a Member has enough games, then Rating (`07-rank`). **Skip-guard**: a
player skipped by SB gets `wasSkipped` and is locked in next rotation (the prototype lacks
this — documented divergence; build it). Mode interactions: in Winner Stays SB picks the 2
challengers ≈ incumbents' strength without breaking the incumbent team; in Play Streak game 2
re-runs SB across the 4 on court (re-pairing allowed), falling back to incumbent pair +
matched challengers. The full priority stack MUST hold: **queue order → locked pairs →
skip-guard → Skill-Balanced → avoid-repeat**, with avoid-repeat as the final tiebreak only.

- Module: `queue`/`play` — SB window logic, wasSkipped state, stack-ordered pick.
- Web: SB + variety toggles live on the play-console (already configured in 0008).

## Acceptance criteria

- [ ] SB arranges strong+weak vs middle within the 1–2 player window, never beyond it.
- [ ] A skipped player is locked in next rotation (api test for the wasSkipped round-trip).
- [ ] Winner Stays: challengers matched to incumbents; incumbent team untouched.
- [ ] Play Streak game 2: SB re-pairs across the court with the fallback rule.
- [ ] Stack order proven by tests: locks beat skip-guard beat SB beat variety; queue beats all.

## Blocked by

- 0014
- 0015
- 0016
