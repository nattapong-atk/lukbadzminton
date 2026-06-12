# Rotation & Queue

How players rotate on/off court, queue order and wait time, Skill-Balanced, and in-session
queue/roster management. Extends `04-matchmaking`.

## Requirements — rotation mode

- The Host/Admin **MUST** pick **one rotation mode** per Session, from three:
  1. **Rotation** *(default)* — game ends, all 4 leave the court and re-enter the queue; the
     system pulls the next 4 from the front.
  2. **Winner Stays** — the winning side stays, the losing side re-enters the queue, 2
     challengers are pulled. The Host **MUST** set a **max win streak** N (1–10, default 3);
     reaching N forces both off. Streak is tracked **per court**, reset to 0 on loss or
     forced-off. **Rolling** (winners keep playing).
  3. **Play Streak** — a fixed **2-game block** (no config): game 1 pulls 4 from the queue →
     the game-1 winners stay + 2 challengers play game 2 → after game 2 **all 4 re-enter the
     queue (full reset)**, P+1. Unlike Winner Stays it resets the whole court every 2 games —
     a clean rebalance point, so Skill-Balanced gets a full-court arrangement each block.
- The system **MUST** form matches **one round at a time**, never from a fixed schedule.
- Multiple courts **MUST** rotate **independently per court** from a shared pool.
- **`rotationMode` is locked at Preparing** — it cannot change mid-session.

## Requirements — queue order & wait time

- The system **MUST** keep a **waiting queue**, showing each player's **queue rank**,
  **wait time**, and **games played (P)**.
- The Host/Admin **MUST** pick **one queue-ordering rule** (applies to all 3 rotation modes):
  - **By games played (P-based)** — fewest games first.
  - **By wait time (Waiting Time)** — longest wait first (CourtFair-style).
  - **FIFO** — *v2*.
- The P-based sort key **MUST** be **`realGames + queueSeed`**, not raw `realGames` (see
  latecomers below).
- The system **MUST** track and show **wait time** under both rules — it starts on
  enter-queue / leave-court and resets to 0 on play. Wait time is **computed at render from an
  entered-queue timestamp** (plus the frozen offset while away), not ticked.
- **`queueOrder` MAY change mid-session** — effective next rotation.

## Requirements — Skill-Balanced

- Skill-Balanced is a **toggle** (off = random); it **MAY** change mid-session.
- **Not available in 1v1** — hidden/disabled for singles.
- **Lower priority than the queue**: the queue picks order; Skill-Balanced adjusts **within a
  window of the next 1–2 players** to balance teams (strong+weak vs the two middle, for the 4).
- **Skip-guard**: a player skipped by Skill-Balanced **MUST** get a `wasSkipped` flag; next
  rotation they are **locked in** — Skill-Balanced cannot skip them again.
- **In Winner Stays**: Skill-Balanced picks the 2 challengers (within window + skip-guard) whose
  combined strength ≈ the incumbents. It does **not** break the incumbent team lock.
- **In Play Streak (SB on)**: game 1 balances the full court; **game 2 takes the 4 on court (the
  2 stayers + 2 pulled from the queue) and re-runs SB across all of them** (re-pairing allowed —
  winners stay on court but teams may change); if still unbalanced → fall back to keeping the
  incumbent pair + matched challengers.
- **When the waiting pool cannot be balanced** *(whole mechanism v2)*:
  - Single court finishing mid-session → raise a **confirm modal** proposing a swap with a
    specific on-court player; host confirms/declines. **Never silent/automatic.**
  - Re-shuffle → the balance pool = the selected courts' players + waiting; balance only within
    that scope; untouched courts stay untouched.

## Requirements — locked pairs

- The Host/Admin **MUST** be able to **lock a pair** (ล็อคคู่ซ้อม) — two players who always play
  **on the same team** — and unlock it at any time mid-session (effective next rotation).
  Lock/unlock is **Host/Admin-only**.
- A player **MUST** belong to **at most one** locked pair.
- **Queue semantics — the partner follows**: the first member of a pair is picked only when
  **their own turn** comes under the queue order; once picked, the partner (if **waiting**)
  **joins immediately, jumping the queue** regardless of the partner's own sort key. Accepted:
  players who out-wait the jumping partner are passed over that round.
- When only **one slot** remains, the system **SHOULD** prefer a candidate whose locked partner
  is not waiting, so a pair is not split; if no such candidate exists, the pair splits for that
  round (the lock survives).
- Team forming **MUST NOT** split a locked pair across teams — Skill-Balanced and avoid-repeat
  choose only among splits that keep every locked pair together.
- **In Winner Stays**, a lock never overrides the incumbent team: if one member is on court as
  an incumbent, the lock simply has no effect that game.
- If one member is **away** or **removed**, the lock is dormant (the remaining player queues
  alone) — it is **not** auto-removed, and resumes when both are active.
- **Not available in 1v1** — hidden/disabled for singles.

## Requirements — priority stack

- The system **MUST** apply, in order: **queue order → locked pairs → skip-guard →
  Skill-Balanced → avoid-repeat**.
- **Avoid-repeat** (partners/opponents variety) is a toggle used as the **final tiebreak** when
  several options are equally good — it never overrides queue, locks, or balance.

## Requirements — player states & queue/roster management

- Each player **MUST** be in one state: **waiting**, **playing**, or **away** (paused /
  not-ready, collapsed into one) — or removed from the Session entirely.
- **Who can act**: Host/Admin does any operation on anyone; a player **MAY** act only on
  themselves (self-away) via the LIFF — the host-side path **MUST NOT** depend on self-serve.
- **away**: shown in the queue with a badge but **skipped when their turn comes** (including as
  challengers in Winner Stays); the **wait clock freezes** (no free climbing). On return they
  re-enter the queue from the frozen value.
- **remove**: leaves the Session entirely (gone home) — not called, not in queue or court; games
  already played still count in the summary (and money); the Host/Admin can re-add them.
- **Latecomer**: may join mid-session with **wait = 0**; the Host/Admin **MUST** choose the
  initial **`queueSeed`** — **0** (catch-up: plays soon under P-based) or **group avg(P)** (no
  queue advantage). **`realGames` always starts at 0** — queueSeed only affects ordering and
  **never counts as a real game** (money / stats / rating use `realGames` only).
- **Resting a whole court** ("เข้าคิวทั้งสนาม"): when saving a game's score, the Host/Admin
  **MAY** tick a per-game option sending **all 4 players back to the queue**, overriding the
  rotation mode for that game only (in Winner Stays the winners do not stay; the court's streak
  resets). The court then goes **idle** — it **MUST** stay empty until the Host/Admin taps
  **"ดึงคิวใหม่"** (fill court), which pulls the next 4 per the priority stack; an idle court is
  **never auto-filled**. Available in all rotation modes.
- **A playing player requests rest → takes effect immediately**: pull the queue head (by queue
  order + skip-guard, no SB mid-game) as a **substitute** and play on — the game does not stop,
  the score carries over; the rester → away. **The game's credit goes to whoever is on court at
  game end** — the substitute gets P + rating, the rester gets none (one game = one rating
  event, per `06-scoring`/`07-rank`).

## Cross-module decisions

- **A substituted game feeds rating normally**, credited to the lineup on court at game end.
  Accepted: a substitute who played only a few points gets a full Elo event (rare). The rating
  event uses the substitute's pre-game rating, scored against the opponents as actually played.
- **pause + not-ready are one "away" state with a frozen wait clock** — so not-ready cannot
  out-climb pause.

## v1 / v2 line

- **v1:** all 3 rotation modes · queue order P-based + Waiting Time · wait time + away ·
  add/remove + queueSeed split · locked pairs (partner-follows) · Skill-Balanced as in-window
  arrange + skip-guard (no on-court swap modal) · mid-game rest → substitute · whole-court rest
  + manual fill.
- **v2:** on-court swap (modal + scoped re-shuffle) · FIFO · Smart multi-factor queue ·
  player self-serve via LIFF (self-away) · manual drag swap.
