# Scope — MVP and v2

## In the MVP (single line, ships together)

- The full core path: create Session → sign up (`#ลงชื่อ` + Guests) → Start → form courts
  (full rotation/queue spec: 3 rotation modes, P-based + Waiting-Time queue order, away,
  latecomer queueSeed, locked pairs, Skill-Balanced in-window + skip-guard, mid-game substitute) → enter game
  scores → end → update Rank (Elo, Tier, God) + Scoreboard + money summary with PromptPay —
  pushed to the group and viewable in LIFF.
- Format per Session: **2v2 doubles** or **1v1 singles**.
- **Money**: entered at Session end — court fee (equal) + shuttle rows count × price (by games)
  + other items charged to selected people; optional management fee; per-person summary + Host
  PromptPay.
- **Settlement**: optional collect step after end — slip page, mark-paid with payer recorded
  (pay on behalf of others), auto-settle when complete + manual close, collection/closing Flex
  pushes.
- **Live view** for every player + **responsive UI** (mobile / iPad / desktop).
- No verification anywhere — any Member creates Sessions.

## Deferred to v2

- 2-game match (ไป-กลับ)
- Per-match format switching (1v1/2v2 per match)
- Hand-editing a court's pairing (MVP keeps only "reshuffle all courts") + manual drag swap
- On-court swap modal + scoped re-shuffle balancing
- FIFO and Smart (multi-factor) queue ordering
- Player self-serve via LIFF (self-away)
- Claiming a Guest into a Member

## Explicitly not adopted from CourtFair

- Public Discover page (cross-club session finding) — a Club is a closed LINE group
- Per-game time limits
- Court-time-based expense splitting (replaced by by-games)
- Standalone web sessions without LINE (the app is LINE-first — see ADR-0003)
