# Matchmaking & Court Forming

Putting players on court and the pairing conditions. Rotation and queue mechanics are specified
in full in `05-rotation-queue`.

## Requirements — format

- The Host/Admin **MUST** be able to choose the Session format: **2v2 doubles** (default) or
  **1v1 singles**.
- Varying the format per match — *v2*.
- A **Match** **MUST** contain 1 game; a 2-game match (ไป-กลับ) — *v2*.

## Requirements — conditions

- **Skill-Balanced** is a **toggle** (off = random) — full behaviour in `05-rotation-queue`.
  It is **not available in 1v1**; the UI **MUST** hide/disable it for singles.
- The system **MUST** provide a selectable **avoid-repeat partners/opponents** (variety) toggle,
  applied as the final tiebreak (see the priority stack in `05-rotation-queue`).
- The Host/Admin **MUST** be able to change conditions and court count during the Session
  (except `rotationMode`, locked at Preparing).

## Requirements — forming courts

- The system **MUST** form courts **one round at a time** (no fixed schedule up front), because
  people arrive and leave mid-session.
- The system **MUST** keep a **waiting queue** for players beyond the court capacity and show
  each player's games played (P) and wait time.
- The Host/Admin **MUST** be able to **reshuffle all courts** at any time.
- Hand-editing a single court's pairing — *v2*.

```mermaid
sequenceDiagram
  actor H as Host/Admin
  participant L as LIFF (play page)
  participant S as System
  H->>L: Tap "Start" → confirm courts + pick rotation mode/conditions
  L->>S: Transition → Preparing (self sign-up closed)
  H->>L: Begin play
  S->>S: Form first round (queue + conditions) — overflow → queue
  loop each round
    H->>L: Enter game score, save
    S-->>L: Show winner + "Next Match"
    H->>L: Tap "Next Match"
    S->>S: Rotate per the rotation mode (see 05-rotation-queue)
  end
```
