---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [20]
milestone: mvp
---

# rank module: Elo rating events (margin-adjusted, doubles same-direction, guest provisional)

## What to build

The rating engine per `docs/requirements/07-rank.en.md`: a persistent Rating per Member per
Club, updated at Session end from each Game (one game = one rating event). Win/loss adjusted
by point margin — never cumulative points, so frequent attendees don't overtake stronger rare
players. Doubles: both partners move the same direction. Guests earn nothing but may stand in
as a provisional estimate for opponents' expected result. Substituted games credit the
end-of-game line-up using the substitute's pre-game rating. Cancelled sessions never touch
Rating.

- Module: `apps/api/src/modules/rank` — rating computation on session end (0020 hook),
  query `find-all` (members ordered by rating with W/L, games, win rate).
- Web: not in this slice beyond a raw standings endpoint check — the Rank page ships in 0022.

## Acceptance criteria

- [ ] Session end produces one rating event per Game; margin scales the adjustment.
- [ ] Doubles partners move together; Guests get no persistent rating.
- [ ] Ratings accumulate across multiple Sessions (api test over ≥ 2 sessions).
- [ ] Substituted-game credit follows the end-of-game line-up rule.

## Blocked by

- 0020
