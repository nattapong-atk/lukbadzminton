# Frontend side map (`apps/web`)

Target shape of the web app once the MVP issues (`docs/issues/0001-0030`) land. The prototype
under `src/pages/prototype/` is the **design source** — each real page graduates its prototype
sibling (layout, Volt components, dialogs), swaps `FlowStore` for Eden calls, then the prototype
route dies. Conventions: Volt unstyled PrimeVue + Tailwind, auto-imported components, Pinia setup
stores, `unwrap(apiClient…)` by default (raw Eden only for status-branching forms).

## Pages (under `src/pages/`)

`/sessions/:code` is **one page that switches its view on the Session status** (the status is a
state machine; LINE Buttons/Flex deep links carry one stable URL per session for its whole life —
no stale-phase links, no redirect guards). Settlement keeps its own route: it is a separate axis
from the Session status, and the collection Flex push links straight into the slip.

| Page / view | Graduates from prototype | Backing API (Eden) | Issues |
|---|---|---|---|
| `sessions/SessionListPage.vue` | `sessions/` | `session.find-all` | 0003 |
| `session-create/SessionCreatePage.vue` (PrimeVue Forms + zod) | `session-create/` | `session.create` (raw Eden — field errors) | 0003 |
| `session/SessionPage.vue` — thin shell: fetch `session.find-one`, render the view for the status (views lazy via `defineAsyncComponent`) | — | `session.find-one` | 0003+ |
| ├─ `session/views/RosterView.vue` (Recruiting: sign-up, guests, check-in, Class, ตั้ง Admin, debt warnings) | `roster/` | `roster.*`, `session.appoint/revoke-admin` | 0004, 0005, 0030 |
| ├─ `session/views/PrepareView.vue` (Preparing: format/rotation/queue/SB/variety; revert → status flips, view follows) | `prepare/` | `session.start/revert/update-config` | 0008 |
| ├─ `session/views/PlayConsoleView.vue` (Playing: Host console; read-only **live view** for non-Host viewers) | `play-console/` | `play.court-state` (polling) + `play.*` commands, `game.record-score` | 0009–0019, 0029 |
| │   ├─ `ScoreDialog.vue` (zod, "เข้าคิวทั้งสนาม") | same | `game.record-score` | 0010, 0018 |
| │   └─ `partials/` — `CourtCard`, `PlayerSlot`, `QueueSection`, `StatsCard` | same | props from `court-state` | 0009+ |
| └─ `session/views/ScoreboardView.vue` (Ended: Best Pair, results, เก็บเงิน button) | `scoreboard/` | `session.scoreboard`, `settlement.start-collection` | 0020, 0024 |
| `settlement/SettlementPage.vue` (role-aware: Host tabs vs Member QR slip) + `ExpenseFormFields`, `ExpenseSummaryTable` | `settlement/` | `money.*`, `settlement.*` (slip) | 0023–0026 |
| `rank/RankPage.vue` (Tier ladder, God seat) | `rank/` | `rank.standings` | 0022 |

## Router modules (`src/router/modules/`, lazy-loaded)

| Module | Routes | Issues |
|---|---|---|
| `Session.router.ts` | `/sessions` · `/sessions/create` · `/sessions/:code` (status-switched) · `/sessions/:code/settlement` | 0003+ |
| `Rank.router.ts` | `/rank` | 0022 |
| `Prototype.router.ts` | existing, dev-only — shrinks as pages graduate, removed last | — |

Route guard: LIFF/LINE Login session required (redirect into the login flow); role-aware rendering
(Host/Admin controls vs viewer) and status-view switching happen in-page, not per-route.

## Stores & composables

| Thing | Role | Issues |
|---|---|---|
| `stores/Auth.ts` → `useAuthStore()` | LIFF init, LINE Login, `/api/v1/me` member + club, role helpers (`isHost`, `isAdmin` per session) | 0002 |
| `composables/useLiff.ts` | liff.init / in-LINE vs external-browser handling | 0002 |
| `composables/useLiveSession.ts` | polling wrapper over `play.court-state` + `session.scoreboard` (live view; render-computed wait times mm:ss) | 0012, 0029 |
| `resources/Api.ts` | existing — configured Eden client (`VITE_API_URL`) | all |

No global session store: pages fetch per `:code` via Eden + local refs/TanStack-style patterns;
`FlowStore` (prototype-only, sessionStorage) is deleted after the last graduation.

## Cross-cutting

- **Responsive**: mobile single-column baseline; play-console columns layout on iPad/desktop
  (round-1 verdict). PromptPay QR slip must work in the in-LINE browser (copy/download). 0026, 0029.
- **Volt**: add components only via `bunx volt-vue add` from `packages/primevue-volt`; tag casing
  = file name exactly.
- **Known prototype divergences NOT to copy** (see play-console `NOTES.md` audit): ticking wait
  clock, Play Streak alias, missing skip-guard, name-only debt block.
