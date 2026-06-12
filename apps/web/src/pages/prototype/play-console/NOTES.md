# Play-console prototype — verdict log

**Question:** which Playing-console layout works across mobile / iPad / desktop?

## Round 1 (2026-06-12) — variant pick

Three structurally different variants were built (`?variant=` switcher):

- **A — Columns** (courtfair-style 3 columns, Tabs on mobile) — **WINNER**
- B — Court focus (big tappable cards, queue rail, stats drawer) — deleted
- C — Ops board (inline score inputs, merged roster table) — deleted

## Round 1 feedback (applied)

1. Dark mode disabled app-wide (`.app-dark` opt-in class, never set — `primevue.css` + `@custom-variant dark` in `main.css`).
2. Queue split: รอคิว vs คนพัก as separate sections; admin pause button per queue row; per-player pause on court (mid-game rest → substitute from queue head, score carries on).
3. "จัดใหม่" (re-pair) button per court.
4. สถิติ and ค่าใช้จ่าย split into separate cards/tabs.
5. Wait time shown as mm:ss, live-ticking; frozen while away.
6. Court card teams side-by-side (left VS right).
7. Theme primary switched to the logo's green (`--p-primary-*` in `packages/primevue-volt/src/primevue.css`).

## Round 2 (2026-06-12) — more pages, notice → Toast

- Inline notice banner replaced with PrimeVue Toast (`useToast` re-exported from
  `@repo/primevue-volt` — user-set convention).
- Four sibling prototype pages added, single layout each (layout direction already settled by
  round 1): `sessions/` (list), `session-create/` (PrimeVue Forms + zod), `roster/`
  (sign-ups, guest add, check-in, Start gate ≥4 checked), `scoreboard/` (Best Pair, results,
  money + PromptPay), `rank/` (Tier ladder Iron→God, God seat).
- Shared floating `PrototypeNav` links all prototype pages (dev-only).

## Round 3 (2026-06-12) — full frontend flow playable

- `FlowStore.ts` (Pinia, prototype-local, sessionStorage-persisted): create → list → roster →
  start (forms courts from checked-in players) → play (record game = stats + Rotation-mode
  re-queue) → end → scoreboard (computed results, Best Pair, money splits เท่ากัน/ตามเกม).
- All prototype pages now read/write the store via `?code=`; rank stays static mock.
- Browser-verified end-to-end: create P8S → +7 guests → start 2 courts → score game →
  scoreboard 960฿ → rank. Fixed en route: `<InputNumber>` → `<InputNumber>` (auto-import name),
  create-toast fired after navigation, store persisted per-tab.

## Round 4 (2026-06-12) — prepare step, money rework, settlement

- Prepare page (Preparing state): format/rotation/queue/SB/avoid-repeat + sliders; rotation
  modes live in store (Winner Stays real, Play Streak ≈ rotation).
- Money moved to Session end: court fee (equal) + shuttle rows count×price (by games) + other
  items per selected people (Multiselect); PromptPay on session.
- Settlement axis per grilled spec: end-session asks "เก็บค่าใช้จ่ายไหม?" → slip card on
  scoreboard — mark paid w/ payer (จ่ายแทนได้), payer-grouped summary, auto-settle + manual
  close w/ confirm, edits re-open differences, mock Flex push toasts.
- Variety (avoid-repeat) + locked pairs (ล็อคคู่ซ้อม) in queue picking & team forming;
  empty-court state + "ดึงคิวใหม่" fill; add/remove court w/ ConfirmDialog; latecomer queueSeed.

## Spec divergence audit (2026-06-12, vs docs/requirements)

Prototype shortcuts that the real implementation must NOT copy:

- **Play Streak is fake** — aliased to Rotation (`FlowStore.ts` maxStreak path). Spec
  `05-rotation-queue` defines a real 2-game block: game 1 pulls 4 → winners stay + 2
  challengers → after game 2 all 4 re-queue, with SB re-pairing across the court in game 2.
- **Skip-guard missing** — no `wasSkipped` flag anywhere; spec has it in v1.
- **Wait time ticks** every second in the store; spec requires compute-at-render from an
  entered-queue timestamp + frozen offset while away.
- **Guest debt block is name-only** — spec says a Guest's outstanding amount blocks the
  *Member who added them*; prototype only blocks the indebted name directly.
- End-session money question described in Round 4 above was later removed — current code
  matches the grilled spec (plain confirm; collection starts from the scoreboard button).

## Still open

- Final visual polish + which pieces graduate into the real Session pages.
