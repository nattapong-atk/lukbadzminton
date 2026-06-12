# Roster & Sign-up

Signing up for a Session — yourself, other people, and Guests.

## Requirements

- A Member **MUST** be able to sign themselves up only while the Session is **Recruiting**.
- A Member **MUST** be able to sign up other people or **Guests** (by typing a name).
- The system **MUST** support signing up via the group message **`#ลงชื่อ <code>`**, where
  `<code>` identifies the Session (several can be open at once), and **MUST** reply with a
  confirmation in the chat (social proof in the group).
- A non-Host **MUST** be able to remove only their own entry + Guests they added.
- The Host/Admin **MUST** be able to add / remove / check in anyone, in any state before the
  Session ends.
- The system **SHOULD** prevent a Member from signing up twice in the same Session.
- The system **SHOULD** show the current sign-up count and roster.

## Requirements — outstanding-debt block

- A Member with an **outstanding amount** in any Session of the Club (settlement เรียกเก็บเงิน,
  not yet paid) **MUST NOT** be able to sign up for a new Session — whether signing themselves
  up or being signed up by another Member — until they pay or the debt is forgiven (closing the
  settlement clears the block).
- A **Guest's** outstanding amount blocks the **Member who added them** (the Guest has no
  identity to block).
- The **Host/Admin** **MAY** still add a blocked person to their own Session's roster, after an
  explicit warning showing the outstanding amount and which Session it comes from.

## Sign-up channels

- **Sign up yourself** — the "Sign up" button on the Buttons template (sends `#ลงชื่อ <code>`
  to the group).
- **Sign up others / edit roster** — that Session's LIFF page (carries the Session code).

```mermaid
sequenceDiagram
  actor U as Member
  participant G as LINE group
  participant B as Bot
  participant S as System
  U->>G: Tap "Sign up" → sends "#ลงชื่อ A3F"
  G->>B: webhook (message)
  B->>S: Resolve Session from code A3F, add sender
  alt status = Recruiting
    S-->>G: Confirm "Somchai signed up (12 people)"
  else closed
    S-->>G: Reply that sign-up is closed
  end
```
