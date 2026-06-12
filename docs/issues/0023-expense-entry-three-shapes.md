---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [20]
milestone: mvp
---

# money module: expense entry (court fee / shuttles / others) + management fee + per-person costs

## What to build

Expense entry per `docs/requirements/08-money.en.md`, at Session end only (no money UI in
Preparing/Playing). Three shapes: **court fee** (one amount, split equally among everyone who
came — optionally by games, per prototype), **shuttle fees** (rows of count × price-per-
shuttle; total splits in proportion to `realGames` — queueSeed never counts), **other items**
(named amounts charged only to selected people, split among them). Plus the optional
**management fee**: split equally among everyone except the Host (Admins and Guests pay),
goes to the Host, never pooled. The Host stores a PromptPay number on the session. Computes
each player's owed amount. Guests owe like anyone else; removed players' games count.
Prototype `settlement` expense form/table is the design source.

- Module: `apps/api/src/modules/money` — command `update-expenses`, query `per-person costs`.
- Web: expense form (shuttle rows, others with people picker) + summary table.

## Acceptance criteria

- [ ] All three shapes + management fee compute per-person amounts per the split rules.
- [ ] queueSeed never affects money; removed players' games do (api tests).
- [ ] Expenses editable only from Ended; Preparing/Playing have no money surface.
- [ ] PromptPay number persists on the session.

## Blocked by

- 0020
