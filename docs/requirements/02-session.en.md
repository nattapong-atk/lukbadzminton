# Session Lifecycle

A **Session** is one badminton meetup, from creation to the result summary.

## Requirements — creation

- A Member **MUST** create a Session by entering: date, start–end time, place (text), number of
  courts, and court-booking status (booked / not yet booked).
- The creator **MAY** add an optional description and **MAY** tick "sign myself up" on creation.
- On creation, the system **MUST** announce the Session to the group (see `10-line`).

```mermaid
sequenceDiagram
  actor H as Member (becomes Host)
  participant L as LIFF (create form)
  participant S as System
  participant G as LINE group
  H->>L: Enter date/place/courts/booking status
  L->>S: Submit new Session
  S->>S: Set status "Recruiting" + issue code + set creator as Host
  S-->>G: push Buttons template [Edit] [Sign up others] [Sign up]
```

## Requirements — states

- **Recruiting** — sign-up open; anyone signs themselves up; Host/Admin edit everything; others
  remove only their own entries + Guests they added.
- Moving to Preparing ("Start") **MUST** require at least one **Host or Admin on the roster** —
  a Host who isn't attending that day must appoint an attending Member as Admin first, otherwise
  nobody present can run the Session.
- **Preparing** — Host/Admin tapped "Start"; confirm court count + set matchmaking conditions;
  self sign-up is closed; only Host/Admin edit the roster; reversible back to Recruiting.
- **Playing** — courts formed, scores saved, queue rotates; only Host/Admin add/remove players;
  **not reversible**.
- **Ended** — finished, read-only for play results: Scoreboard shown, Rank updated (terminal
  state for the game axis). Money collection runs on a **separate Settlement axis** after this —
  see `08-money`; collecting or settling never re-opens the Session itself.
- **Only the Host** **MAY** cancel a Session before it ends; cancelling **MUST NOT** affect Rank
  (Admins cannot cancel).
- The system **MUST** allow multiple Sessions open at the same time within one Club.

```mermaid
stateDiagram-v2
  [*] --> Recruiting
  Recruiting --> Preparing: Host/Admin taps "Start"
  Preparing --> Recruiting: revert
  Preparing --> Playing: form first round
  Playing --> Ended: end Session
  Recruiting --> [*]: cancel (no Rank impact)
  Preparing --> [*]: cancel
  Playing --> [*]: cancel
  Ended --> [*]
```
