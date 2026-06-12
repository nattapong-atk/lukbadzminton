---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [9]
milestone: mvp
---

# game module: score entry, winner/margin infer, correction before end

## What to build

Scoring per `docs/requirements/06-scoring.en.md`: Host/Admin enters each Game's full score
(e.g. 21–18) tied to its court/Match/Session; the system infers winner and margin (never
entered). Show a Saved state + winner badge. A mis-entered score can be corrected before the
Session ends. A Game is the atomic unit that will feed Rating (0021). Prototype ScoreDialog
(zod-validated) is the design source — the "เข้าคิวทั้งสนาม" checkbox in it belongs to 0018,
not here.

- Module: `apps/api/src/modules/game` — commands `record-score`, `correct-score`.
- Web: score dialog on the play-console wired to the API.

## Acceptance criteria

- [ ] Saving a score stores the Game with inferred winner + margin, tied to court and Session.
- [ ] Winner badge + Saved state render; invalid scores (negative, tie) rejected by validation.
- [ ] Correction overwrites a Game's score before Ended; rejected after Ended.
- [ ] api tests cover winner/margin inference and the correction window.

## Blocked by

- 0009
