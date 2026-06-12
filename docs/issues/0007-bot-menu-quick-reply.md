---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [2, 3]
milestone: mvp
---

# line module: trigger keyword → Quick reply menu (sessions / create / rank)

## What to build

The bot menu per `docs/requirements/10-line.en.md`: in the group, the trigger keyword
(e.g. "น้องลูกแบด") gets a Quick reply with three actions — **See all sessions** (this Club's
session list LIFF), **Create session** (the create form — any Member), **Check rank** (the
Club Rank page; page itself ships in 0022, the link target can land later).

- Extends the `line` module webhook from 0006's plumbing (can share the controller).
- The trigger keyword should be configurable (env/config), not hardcoded.

## Acceptance criteria

- [ ] Typing the trigger keyword in the group returns the 3-item Quick reply.
- [ ] Each action opens the right LIFF page scoped to this Club.
- [ ] Non-trigger messages are ignored (no reply spam).
- [ ] api test covers keyword matching + menu payload shape (LINE client mocked).

## Blocked by

- 0002
- 0003
