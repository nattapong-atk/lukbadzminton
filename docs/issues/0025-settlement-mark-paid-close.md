---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [24]
milestone: mvp
---

# settlement module: mark-paid w/ payer + auto-settle + manual close + diff re-open

## What to build

Payment tracking per `docs/requirements/08-money.en.md`: Host/Admin marks each player paid,
recording **who paid** — defaults to the player, selectable to another player (paying on
behalf of others, Guests included); the slip groups amounts by payer ("เดียร์ จ่าย 200฿ —
ตัวเอง 105 + จูน 95"). Settlement turns สำเร็จ automatically when everyone is paid; Host/Admin
may close manually with outstanding amounts (confirm required). Expenses stay editable while
collecting: a paid player keeps what they paid; if their owed amount grows the difference
re-opens as outstanding (never a full reset); a settled Session re-enters เรียกเก็บเงิน when
amounts change.

- Module: `settlement` — commands `mark-paid`, `unmark`, `close`; expense-edit hook from 0023.
- Web: per-player paid checks + payer picker + payer-grouped summary (prototype design).

## Acceptance criteria

- [ ] Mark-paid records payer; slip groups by payer including pay-on-behalf and Guests.
- [ ] Auto-สำเร็จ when all paid; manual close with confirm while outstanding.
- [ ] Expense edit mid-collection re-opens only the difference; settled → collecting on change.
- [ ] api tests cover the re-open math (paid amount kept, never reset).

## Blocked by

- 0024
