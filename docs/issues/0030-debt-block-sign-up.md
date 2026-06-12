---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [5, 25]
milestone: mvp
---

# roster module: outstanding-debt sign-up block (club-wide, Guest→adder, Host override)

## What to build

The debt gate per `docs/requirements/03-roster.en.md`: a Member with an outstanding amount in
ANY Session of the Club (settlement เรียกเก็บเงิน, unpaid) cannot sign up for a new Session —
self sign-up, being signed up by others, and the `#ลงชื่อ` chat path all blocked — until paid
or the settlement is closed (forgiven). A **Guest's** outstanding amount blocks **the Member
who added them** (the prototype only blocks the indebted name directly — documented
divergence; build the adder-linkage). Host/Admin may still add a blocked person to their own
Session after an explicit warning showing the amount and which Session it comes from.

- Module: `roster` — debt lookup against 0025's settlement state, wired into every sign-up
  verb (0004) and the webhook path (0006).
- Web: blocked state + Host override confirm with the debt details (prototype design).

## Acceptance criteria

- [ ] Outstanding debt anywhere in the Club blocks all sign-up channels, incl. `#ลงชื่อ`.
- [ ] A Guest's debt blocks the adding Member, not the Guest's name only (api test).
- [ ] Paying or closing the settlement lifts the block immediately.
- [ ] Host/Admin override works only after the warning showing amount + source Session.

## Blocked by

- 0005
- 0025
