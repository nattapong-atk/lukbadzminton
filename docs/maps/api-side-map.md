# API side map (`apps/api`)

Target shape of the api once the MVP issues (`docs/issues/0001-0030`) land. Every module follows
the `project-conventions` api module pattern (`modules/<feature>/commands|queries/<verb>/…`,
TypeBox namespace per verb, thin controller + static service). The `todo` module is scaffold-only
and dies once the first real module lands.

Club scope: after 0002, the auth middleware resolves `{ club, member }` from the LINE ID token —
routes don't carry `clubId` except the 0001 bootstrap slice.

## Routes, one line per endpoint

No body/response schemas yet — those land per issue in each `<verb>.model.ts`. Method
conventions: state transitions are `POST` on a sub-path; partial updates `PATCH`; idempotent
full replaces `PUT`; `DELETE` removes or revokes. Everything is under the global `/api/v1` prefix.

### `auth` — issue 0002

Two entry paths, one outcome: a verified LINE identity → upsert Member → app session
(httpOnly cookie). In-LINE the LIFF SDK already holds an ID token; an external browser must
round-trip the LINE Login web flow (the code exchange needs the channel secret, so it lives here).

| Method | Path | Verb | Description |
|---|---|---|---|
| POST | `/api/v1/auth/login` | `commands/login` | LIFF path: body = LIFF ID token → verify, auto-create Member on first login, issue app session |
| GET | `/api/v1/auth/line` | `queries/authorize-url` | External-browser path: redirect to LINE Login authorize (state + PKCE) |
| GET | `/api/v1/auth/line/callback` | `commands/callback` | Exchange authorization code → verify ID token → upsert Member → set session → redirect back to the LIFF page |
| POST | `/api/v1/auth/logout` | `commands/logout` | Clear the app session |

The `middlewares/auth` guard accepts the issued session (and may accept a raw LIFF ID token
directly as a stateless fallback) — every route below requires it except `/line/webhook`.

### `member` — issues 0001, 0002

| Method | Path | Verb | Description |
|---|---|---|---|
| GET | `/api/v1/members` | `queries/find-all` | Club members with LINE display name + avatar |
| GET | `/api/v1/members/me` | `queries/me` | The authenticated member (auth-spine proof route) |

### `session` — issues 0003, 0008, 0020

| Method | Path | Verb | Description |
|---|---|---|---|
| GET | `/api/v1/sessions` | `queries/find-all` | This Club's sessions, status filterable |
| POST | `/api/v1/sessions` | `commands/create` | Create session → Recruiting, code issued, creator = Host + first Admin |
| GET | `/api/v1/sessions/:code` | `queries/find-one` | One session: status, config, roster (drives the status-switched page) |
| GET | `/api/v1/sessions/:code/scoreboard` | `queries/scoreboard` | Single-session results, Guests included, + Best Pair |
| POST | `/api/v1/sessions/:code/start` | `commands/start` | Recruiting → Preparing; gate: ≥ 4 checked-in + ≥ 1 Host/Admin on roster |
| POST | `/api/v1/sessions/:code/revert` | `commands/revert-to-recruiting` | Preparing → Recruiting (re-opens self sign-up) |
| PATCH | `/api/v1/sessions/:code/config` | `commands/update-config` | Session config; `rotationMode` rejected after Preparing, queueOrder/SB/variety allowed mid-session |
| PUT | `/api/v1/sessions/:code/admins/:memberId` | `commands/appoint-admin` | Host only; member must be signed up, never a Guest |
| DELETE | `/api/v1/sessions/:code/admins/:memberId` | `commands/revoke-admin` | Host only; rejects removing the last Admin |
| POST | `/api/v1/sessions/:code/end` | `commands/end` | Playing → Ended; fires rating engine + end-session pushes |
| DELETE | `/api/v1/sessions/:code` | `commands/cancel` | Host only, before Ended; never touches Rank |

### `roster` — issues 0004, 0005, 0013, 0030

| Method | Path | Verb | Description |
|---|---|---|---|
| POST | `/api/v1/sessions/:code/roster` | `commands/sign-up` | Sign up self / another member / a Guest; debt gate + Host override live here |
| DELETE | `/api/v1/sessions/:code/roster/:playerId` | `commands/withdraw` | Remove an entry while Recruiting — own entry + own Guests, or Host/Admin anyone |
| PATCH | `/api/v1/sessions/:code/roster/:playerId/check-in` | `commands/check-in` | Host/Admin: check a player in/out |
| PATCH | `/api/v1/sessions/:code/roster/:playerId/class` | `commands/set-class` | Host/Admin: set Class on the BG-…C+ ladder |
| POST | `/api/v1/sessions/:code/roster/latecomers` | `commands/add-latecomer` | Mid-session join (3 sources) with the queueSeed choice (0 / group avg P) |
| POST | `/api/v1/sessions/:code/roster/:playerId/remove` | `commands/remove-player` | Gone home: out of queue/courts, played games still count |
| POST | `/api/v1/sessions/:code/roster/:playerId/re-add` | `commands/re-add` | Bring a removed player back into the queue |

### `play` — issues 0009, 0011, 0012, 0014–0019

| Method | Path | Verb | Description |
|---|---|---|---|
| GET | `/api/v1/sessions/:code/play` | `queries/court-state` | Courts + waiting queue + wait timestamps (host console & live view both poll this) |
| POST | `/api/v1/sessions/:code/play/begin` | `commands/begin-play` | Preparing → Playing; forms the first round |
| POST | `/api/v1/sessions/:code/play/courts` | `commands/add-court` | Add a court, fill per the priority stack |
| DELETE | `/api/v1/sessions/:code/play/courts/:courtId` | `commands/remove-court` | Remove a court; its players re-queue |
| POST | `/api/v1/sessions/:code/play/courts/:courtId/next-match` | `commands/next-match` | Rotate that court per rotationMode (Rotation / Winner Stays / Play Streak block) |
| POST | `/api/v1/sessions/:code/play/courts/:courtId/substitute` | `commands/substitute` | Mid-game rest: queue head replaces the rester, score carries on |
| POST | `/api/v1/sessions/:code/play/courts/:courtId/fill` | `commands/fill-court` | Refill an idle court ("ดึงคิวใหม่") per the priority stack |
| POST | `/api/v1/sessions/:code/play/reshuffle` | `commands/reshuffle-all` | Re-form every court (SB strong+weak vs middle when on) |
| POST | `/api/v1/sessions/:code/play/players/:playerId/away` | `commands/set-away` | Pause a player; wait clock freezes, skipped by pulls |
| POST | `/api/v1/sessions/:code/play/players/:playerId/return` | `commands/return-from-away` | Return to the queue from the frozen wait value |
| POST | `/api/v1/sessions/:code/play/locked-pairs` | `commands/lock-pair` | Lock two players onto the same team (partner-follows) |
| DELETE | `/api/v1/sessions/:code/play/locked-pairs/:pairId` | `commands/unlock-pair` | Unlock, effective next rotation |

### `game` — issues 0010, 0018

| Method | Path | Verb | Description |
|---|---|---|---|
| POST | `/api/v1/sessions/:code/games` | `commands/record-score` | Save a full score; winner/margin inferred; optional `restCourt` flag (whole court to queue) |
| PATCH | `/api/v1/sessions/:code/games/:gameId` | `commands/correct-score` | Fix a mis-entered score, only before Ended |

### `rank` — issues 0021, 0022

| Method | Path | Verb | Description |
|---|---|---|---|
| GET | `/api/v1/rank` | `queries/standings` | Members by rating → Tier/division/God + W/L, games, win rate (rating engine itself is a service on `session.end`, not a route) |

### `money` — issue 0023

| Method | Path | Verb | Description |
|---|---|---|---|
| PUT | `/api/v1/sessions/:code/money/expenses` | `commands/update-expenses` | Replace the expense sheet (court fee / shuttle rows / others / management fee); edits re-open settlement diffs |
| GET | `/api/v1/sessions/:code/money/costs` | `queries/costs` | Per-person owed amounts |

### `settlement` — issues 0024–0026

| Method | Path | Verb | Description |
|---|---|---|---|
| POST | `/api/v1/sessions/:code/settlement` | `commands/start-collection` | ไม่เก็บ → เรียกเก็บเงิน; snapshots owed amounts, fires the collection Flex |
| GET | `/api/v1/sessions/:code/settlement/slip` | `queries/slip` | Slip: owed + payments grouped by payer + Host PromptPay (everyone views, Host/Admin acts) |
| PUT | `/api/v1/sessions/:code/settlement/payments/:playerId` | `commands/mark-paid` | Mark paid, recording the payer (pay-on-behalf allowed); auto-สำเร็จ when all paid |
| DELETE | `/api/v1/sessions/:code/settlement/payments/:playerId` | `commands/unmark-paid` | Undo a mark-paid |
| POST | `/api/v1/sessions/:code/settlement/close` | `commands/close` | Manual close with outstanding amounts (confirmed) |

### `line` — issues 0006, 0007

| Method | Path | Verb | Description |
|---|---|---|---|
| POST | `/line/webhook` | `commands/webhook` | Messaging API webhook (signature-verified): `#ลงชื่อ <code>` sign-up + trigger-keyword Quick reply menu. Outside `/api/v1` — called by LINE, not by the web app |

`line` also exposes **push services** (not routes) consumed by other modules' services:
create-announcement Buttons (0006), Quick reply menu (0007), end-session Scoreboard + Money Flex
(0027), settlement collection/closed Flex (0028).

## Shared libs (`src/libs/`)

| Lib | Role | Issues |
|---|---|---|
| `middlewares/auth` | resolve the app session (or LIFF ID token) → `{ club, member }` context | 0002 |
| `middlewares/error-handler` | existing — domain errors (`BadRequestError`, `UnauthorizedError`, `ConflictError`; add what the gates need) | all |
| `libs/line` | LINE Messaging API client wrapper (mocked in specs) | 0006+ |
| `libs/prisma` | Prisma client; schema: Club, Member, Session, RosterEntry, Court, Game, RatingEvent, Expense, Settlement/Payment | 0001+ |
| `plugins/dayjs` | existing — only dayjs import path | all |

## Engine placement (pure domain logic, framework-free services)

- **Queue picking** — priority stack `queue order → locked pairs → skip-guard → SB → avoid-repeat`
  (one pure function used by `next-match`, `fill-court`, `add-court`, `reshuffle-all`, challenger
  pulls). Issues 0011–0019.
- **Wait time** — computed at render from entered-queue timestamp + frozen away offset. Never
  ticked. Issue 0012.
- **Rating** — Elo, margin-adjusted, doubles same-direction, guest provisional; runs once on
  `session.end`. Issue 0021. Tier/God mapping is a read-side band lookup. Issue 0022.
- **Money splits** — equal / by-`realGames` / per-selected / management-fee-except-Host; queueSeed
  never counts. Issue 0023.
