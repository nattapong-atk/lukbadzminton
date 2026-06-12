# Overview

**Lukbadzminton** is a casual badminton group-management system living inside LINE — sign up to
play, form courts, keep score, split the costs, and build a **persistent in-club ranking**, all
without leaving the LINE chat.

## Goals

- Let a group of friends schedule a badminton meetup, sign up, form courts, score games, and
  settle costs end-to-end inside LINE.
- Keep a **cumulative Rank per Club** across many sessions — pillar #1 over the reference apps.
- Rotate players on/off courts with a **smart, fair, configurable queue** — pillar #2.
- Split expenses and produce a per-person payment summary with the host's PromptPay — adopted and
  adapted from CourtFair.

## Out of scope (entire product)

- Public session discovery across clubs (CourtFair's Discover page) — a Club is a closed LINE group.
- Per-game time limits.
- In-app payment processing — money moves outside the app (PromptPay transfer between friends).

## Tech stack

| Part | Technology |
|---|---|
| Monorepo | **Bun** + **Turborepo** |
| Frontend (LIFF) | **Vue 3** + Vite + Pinia + Vue Router + **PrimeVue (Volt)** + Tailwind |
| Backend (API) | **Bun** + **ElysiaJS** — type-safe client via **Eden** |
| Database | **PostgreSQL** + **Prisma** |
| LINE | **Messaging API** + **LIFF** + **LINE Login** |
| Rating | **Elo-style** algorithm |

## Flow at a glance

```mermaid
flowchart LR
  A["Call the bot in the group"] --> B["Create a Session"]
  B --> C["Sign up"]
  C --> D["Start, form courts"]
  D --> E["Score games, rotate queue"]
  E --> F["End, summarise"]
  F --> G["Update Club Rank + push money summary"]
```

## Module map

| Module | Covers |
|---|---|
| `01-identity` | Club, Member, Host, Admin, Guest — who may do what |
| `02-session` | Session lifecycle: Recruiting → Preparing → Playing → Ended |
| `03-roster` | Signing up — `#ลงชื่อ <code>` in chat + LIFF |
| `04-matchmaking` | Format, pairing conditions, court forming |
| `05-rotation-queue` | Rotation modes, queue order, wait time, player states |
| `06-scoring` | Entering game scores, winner inference |
| `07-rank` | Rating (Elo), Class vs Tier, God, Scoreboard |
| `08-money` | Expenses, split methods, management fee, PromptPay summary |
| `09-live-view` | Live LIFF view for everyone + responsive UI (desktop/iPad/mobile) |
| `10-line` | Bot UX in the group — menu, buttons, pushes |
| `11-scope` | MVP line and the v2 list |

## Glossary

Canonical domain vocabulary lives in the repo-root **`CONTEXT.md`** — terms are defined once
there, not repeated per module. Each requirement uses **MUST / SHOULD / MAY** for priority.
