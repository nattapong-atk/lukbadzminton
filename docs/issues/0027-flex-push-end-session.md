---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [6, 20, 23]
milestone: mvp
---

# line module: end-session Flex pushes (Scoreboard + Money summary)

## What to build

Per `docs/requirements/10-line.en.md`: on Session end, push to the group (1) the
**Scoreboard Flex Message** — just-ended Session only, Best Pair + every player's result,
Guests included, with [View full] and [Check Rank] buttons; (2) the **money summary Flex** —
per-person totals with the Host's PromptPay when present. One or two messages —
implementation's choice. Every button carries the Session code.

- Module: `line` — push builders hooked to `session.end` (0020) reading 0023's per-person
  amounts (push still works when no expenses are entered — scoreboard only).

## Acceptance criteria

- [ ] Ending a session pushes the Scoreboard Flex with working LIFF buttons.
- [ ] Money summary push includes per-person amounts + PromptPay when expenses exist.
- [ ] api tests snapshot the Flex payloads (LINE client mocked).

## Blocked by

- 0006
- 0020
- 0023
