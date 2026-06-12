# LINE Bot

Interaction in the LINE group — the menu, buttons, and announcements.

## Requirements

- The bot (LINE OA) **MUST** sit in the group and respond to a trigger keyword (e.g.
  "น้องลูกแบด") with a **Quick reply** menu: **See all sessions / Create session / Check rank**.
- **See all sessions** **MUST** open a page listing this Club's Sessions only.
- **Create session** **MUST** open the create form (any Member may create — see `01-identity`).
- **Check rank** **MUST** open the Club ranking page.
- On Session creation, the system **MUST** send a **Buttons template** to the group with 3
  actions:
  - **Edit** → that Session's LIFF page (Host/Admin manage; others edit only their own entries).
  - **Sign up others** → the same Session page.
  - **Sign up** → a message action that posts **`#ลงชื่อ <code>`** to the group (visible in
    chat as social proof).
- On **Session end**, the system **MUST** push to the group:
  1. The **Scoreboard Flex Message** — the just-ended Session only (Best Pair + every player's
     result, Guests included) with buttons [View full] and [Check Rank].
  2. The **money summary Flex Message** — per-person totals with the Host's PromptPay (see
     `08-money`). One or two messages — implementation's choice.
- On **starting collection** (settlement → เรียกเก็บเงิน), the system **MUST** push a Flex
  Message with per-person amounts, the Host's PromptPay, and a button opening the slip LIFF.
- On **settlement สำเร็จ**, the system **MUST** push a closing message ("ปิดยอดแล้ว ขอบคุณทุกคน").
- Any button or postback that refers to a specific Session **MUST** carry the Session code.

```mermaid
sequenceDiagram
  actor U as Member
  participant G as LINE group
  participant B as Bot (OA)
  U->>G: Type "น้องลูกแบด"
  G->>B: webhook (message)
  B-->>G: reply Quick reply [See all] [Create] [Check rank]
  U->>G: Tap a button → open the relevant LIFF
```
