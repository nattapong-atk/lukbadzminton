---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [11]
milestone: mvp
---

# session module: end + Scoreboard query + Best Pair

## What to build

Playing → Ended per `docs/requirements/02-session.en.md` + `07-rank.en.md`: ending asks a
plain confirmation (no money question — settlement is a separate axis, 0024). Ended is
read-only for play results. The Scoreboard covers the single Session: everyone who played,
Guests included, W/L + games per player, and the Best Pair (the 2v2 partnership with most
wins). Removed players' games still count. At session end only this Scoreboard shows — Club
Rank is a separate page (0022). Prototype `scoreboard` page is the design source.

- Module: `session` command `end`; query `scoreboard` (results + Best Pair).
- Web: real scoreboard page.

## Acceptance criteria

- [ ] End requires only a confirm; Ended rejects score entry/roster ops (read-only).
- [ ] Scoreboard includes Guests and removed players' games; Best Pair computed correctly.
- [ ] Only the Host can cancel before Ended; cancel never affects Rank.
- [ ] api tests cover Best Pair ties and the Ended read-only matrix.

## Blocked by

- 0011
