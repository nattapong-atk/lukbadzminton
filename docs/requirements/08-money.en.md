# Money — Expenses & Settlement

Collecting the Session's costs and tracking who has paid. Adopted from CourtFair, adapted to
games-based splitting and extended with a full settlement flow (decided 2026-06-12 grilling).

## Requirements — expense entry (at Session end)

- Expenses are entered **when the Session ends**, not during setup or play — the Preparing and
  Playing screens carry no money UI.
- The money form **MUST** have three shapes:
  - **Court fee** — a single amount, split **equally** among everyone who came.
  - **Shuttle fees** — one or more rows of **count × price-per-shuttle** (different tubes may
    have different prices); the total splits **in proportion to real games played**
    (`realGames`; queueSeed never counts).
  - **Other items** — named amounts (e.g. "ค่าน้ำ 20") charged **only to the selected people**;
    multiple people split that item among themselves.
- The form **MAY** include an optional **management fee** — compensation for the Host's effort,
  separate from the venue costs: split **equally among everyone who came except the Host**
  (Admins and Guests pay like anyone else); the amount goes **to the Host**, never into the
  pooled expenses.
- Splitting by court time is **not** supported — games are this system's precise unit.
- The Host **SHOULD** store a **PromptPay number**; summaries and collection messages **MUST**
  include it when present. Money moves **outside the app**.

## Requirements — settlement

- Settlement is a **separate axis from the Session status** — the Session ends (Rank updated,
  results read-only) regardless of whether money is ever collected.
- Settlement states: **ไม่เก็บ** (not collecting) → **เรียกเก็บเงิน** (collecting) → **สำเร็จ**
  (settled).
- Ending a Session asks only for a plain confirmation — no money question. Collection starts
  from a **"เก็บเงิน" button on the summary page** (Host/Admin), which creates the Settlement
  for that Session; until then it stays at ไม่เก็บ.
- Starting collection **MUST** compute each player's owed amount and open the **slip** — a
  receipt-style page everyone in the Session can view, but only the **Host/Admin** can act on.
- When the Host has a PromptPay number, the payer-facing slip **MUST** show a **PromptPay QR**
  for the viewer's own owed amount, plus copy-the-number; downloading/sharing the QR image
  **SHOULD** be supported. (How the QR is generated is an implementation choice.)
- The Host/Admin **MUST** be able to mark each player paid, recording **who paid** — defaulting
  to the player themself, but selectable to another player (paying on behalf of others, Guests
  included). The slip **MUST** group amounts by payer (e.g. "เดียร์ จ่าย 200฿ — ตัวเอง 105 +
  จูน 95").
- Settlement **MUST** become สำเร็จ automatically when everyone is paid, and the Host/Admin
  **MAY** close it manually while amounts are still outstanding (with a confirm).
- Expenses **MUST** stay editable while collecting: a paid player keeps the amount they paid;
  if their owed amount grows, the difference re-opens as outstanding (never a full reset).
  A settled Session re-enters เรียกเก็บเงิน when amounts change.

## Cross-module notes

- A **removed** player's already-played games still count for money (see `05-rotation-queue`).
- A **Guest** owes like anyone else — money is per *player in the Session*, not per Member.
- Outstanding amounts **block new sign-ups** club-wide — rule lives in `03-roster`.
- Group announcements for collection live in `10-line`.
