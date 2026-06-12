---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [23]
milestone: mvp
---

# settlement module: start collection + slip view (all view, Host/Admin act)

## What to build

The Settlement axis per `docs/requirements/08-money.en.md` — separate from Session status.
States ไม่เก็บ → เรียกเก็บเงิน → สำเร็จ. Collection starts from the "เก็บเงิน" button on the
summary page (Host/Admin only); until then the Session stays at ไม่เก็บ forever, fully Ended
regardless. Starting collection computes each player's owed amount and opens the **slip** — a
receipt-style page everyone in the Session can view, but only Host/Admin can act on.
Prototype `settlement` page (role-aware Host/Member views) is the design source.

- Module: `apps/api/src/modules/settlement` — command `start-collection`, query `slip`.
- Web: เก็บเงิน button on the scoreboard + slip page with role-aware rendering.

## Acceptance criteria

- [ ] Ending a session never asks about money; settlement stays ไม่เก็บ until the button.
- [ ] Start-collection snapshots owed amounts and flips to เรียกเก็บเงิน.
- [ ] Every signed-up player can view the slip; only Host/Admin see action controls.
- [ ] api tests cover the axis independence (Ended + ไม่เก็บ is a terminal-valid combo).

## Blocked by

- 0023
