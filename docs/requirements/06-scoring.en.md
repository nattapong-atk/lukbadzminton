# Scoring

Entering per-game scores and determining the winner.

## Requirements

- The Host/Admin **MUST** enter each game's full score (e.g. 21–18) and save; the system
  **MUST** infer the winner and point margin itself — they are never entered.
- A **Game** **MUST** be the atomic unit that feeds Rank (a 2-game match = 2 rating events, so
  there is no 1–1 tie to resolve).
- The system **MUST** show a "Saved" state + a winner badge, and allow moving to **Next Match**.
- The system **SHOULD** allow correcting a mis-entered score before the Session ends.
- Each score **MUST** be tied to the correct court / Match / Session.

## Notes

- The Host enters only the final game score; the system handles the rest (who won, by how much).
- Every game result is the raw material for computing **Rating** at Session end (see `07-rank`).
- CourtFair records only game duration, no scores — full score entry is a deliberate divergence:
  the persistent Rank pillar needs real results, and the margin feeds the rating adjustment.
