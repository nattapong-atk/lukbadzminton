# Rank & Rating

Keep three concepts distinct:

- **Class (Skill Level)** — the player's real badminton class (BG-…C+), an *input* for forming
  teams. **Not** the in-app Tier.
- **Rank + Tier** — cumulative, cross-Session standing from the Elo rating, shown as a Tier
  (Iron→God); **Members only** (Guests have none).
- **Scoreboard** — the result of a **single Session**, including everyone who played, **Guests
  included**.

## Requirements

- The system **MUST** keep a **Class** per player on the real badminton ladder —
  **BG- BG BG+ N- N N+ S- S S+ P- P P+ C- C C+** (weak → strong) — as an input to team
  balancing. A different axis from the in-app Tier.
- The Host/Admin **MUST** set an initial Class for a newly appearing player (recommended
  default "N").
- The system **MUST** keep a **persistent Rating / Rank per Member per Club**, derived from
  game results across many Sessions.
- Rating **MUST** come from win/loss outcomes adjusted by point margin — **not** cumulative
  points — so frequent attendees don't overtake stronger but rarer players.
- For doubles (2v2), both partners' ratings **MUST** move in the same direction per result.
- A **Guest** **MUST NOT** earn a persistent rating (but **MAY** be used as a provisional
  estimate to compute the opponents' expected result).
- Once a Member has enough games, the system **SHOULD** use Rating instead of Class as the
  balancing input.
- The **Club Rank** page **MUST** order Members by rating with stats (W/L, games played, win
  rate).
- A Session's **Scoreboard** **MUST** include everyone who played, Guests included, plus the
  **Best Pair** and games played per player.
- At Session end, the system **MUST** show only the just-ended Session's Scoreboard — the Club
  Rank is reached separately via the "Check Rank" button.
- The system **MUST** map the numeric rating to a **named tier**, Valorant-style (Iron → God) —
  users see the tier name + division first, the raw rating second.
- Each tier (except the top) **MUST** have **divisions 1–3**, where 1 is the lowest, climbing
  1 → 2 → 3 before promoting to the next tier (starting at division 1) — direction follows
  rating, never 3 → 2 → 1.
- **God** (the top) **MUST** be held by exactly **one** player per Club: a player must first
  reach **Diamond 3**, and among those, the #1 by rating becomes God. If overtaken, God moves to
  the new leader; if no one has reached Diamond 3, the seat is empty.

## Tier ladder

| Tier | Divisions |
|---|---|
| 🟤 Iron | 1–3 |
| 🟫 Bronze | 1–3 |
| ⬜ Silver | 1–3 |
| 🟨 Gold | 1–3 |
| 🟩 Platinum | 1–3 |
| 💎 Diamond | 1–3 |
| 👑 God | — (one per Club, Diamond 3 + #1) |

> A tier is a **display layer** over the Elo rating, derived from configurable rating bands —
> not a separately computed value.

## Class vs Rank/Tier

| | Class (Skill Level) | Rank / Tier (Rating) |
|---|---|---|
| Scale | real badminton class BG-…C+ | Elo → Tier (Iron→God) |
| Role | input for team forming | output of playing |
| Source | set by Host/Admin | computed from win/loss |
| Changes | rarely | every Session end |
| Cold start | yes | replaces Class once enough games |

## End Session → summary

```mermaid
sequenceDiagram
  actor H as Host/Admin
  participant S as System
  participant G as LINE group
  H->>S: Tap "End Session"
  S->>S: Close Session + update Rank from all games (Members only)
  S->>S: Build Scoreboard (Guests included) + Best Pair + money summary
  S-->>G: push Flex "Scoreboard" + Flex "Money/PromptPay" (see 08-money, 10-line)
```
