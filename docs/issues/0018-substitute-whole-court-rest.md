---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [11]
milestone: mvp
---

# play module: mid-game substitute + whole-court rest "เข้าคิวทั้งสนาม" / fill

## What to build

Two in-game reliefs per `docs/requirements/05-rotation-queue.en.md`. (1) **Mid-game rest →
substitute, immediately**: pull the queue head (queue order + skip-guard, no SB mid-game) as
a substitute; the game continues, score carries over; rester → away. Game credit goes to
whoever is on court at game end — substitute gets P + (later) rating, rester gets none.
(2) **Whole-court rest**: a per-game option on score save sending all 4 back to the queue,
overriding the rotation mode for that game (Winner Stays winners don't stay; streak resets);
the court goes idle and stays empty until Host/Admin taps "ดึงคิวใหม่" (fill, per the priority
stack) — never auto-filled. All rotation modes.

- Module: `play` — commands `substitute`, score-save flag `restCourt`, `fill-court`.
- Web: per-player pause on court + checkbox in the score dialog + empty-court state with
  fill button (prototype design).

## Acceptance criteria

- [ ] Substitution swaps mid-game without ending it; rester → away; score carries.
- [ ] Game credit (P, later rating) lands on the end-of-game line-up (api test).
- [ ] restCourt re-queues all 4, resets streak, leaves the court idle.
- [ ] Idle court fills only on explicit fill; the fill respects the priority stack.

## Blocked by

- 0011
