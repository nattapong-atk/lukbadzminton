---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [21]
milestone: mvp
---

# rank module: Tier/divisions + God seat + Club Rank page

## What to build

The display layer per `docs/requirements/07-rank.en.md`: map ratings to named tiers
Iron → Diamond with divisions 1–3 (1 lowest, promote after 3; direction follows rating),
derived from configurable rating bands — never separately computed. **God**: exactly one per
Club — must have reached Diamond 3 and be #1 by rating; overtaken → seat moves; nobody at
Diamond 3 → seat empty. The Club Rank page orders Members by rating with tier + division
shown first, raw rating second, plus W/L, games, win rate. Members only — Guests never
appear. Prototype `rank` page is the design source.

- Module: `rank` — tier mapping over 0021's standings query.
- Web: real Club Rank page (the "Check Rank" target from 0007).

## Acceptance criteria

- [ ] Tier + division derive from rating bands; promotions walk 1→2→3 then next tier.
- [ ] God seat: Diamond 3 + #1 rule, including the empty-seat and overtake cases (api tests).
- [ ] Rank page renders tiers, divisions, God, stats; Guests excluded.

## Blocked by

- 0021
