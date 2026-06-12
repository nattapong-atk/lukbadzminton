---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [2, 3, 4]
milestone: mvp
---

# line module: webhook `#ลงชื่อ <code>` + chat confirm + create-announcement Buttons

## What to build

The group-chat sign-up channel per `docs/requirements/03-roster.en.md` + `10-line.en.md`:
a Messaging API webhook receives `#ลงชื่อ <code>`, resolves the Session from the code (several
can be open at once), adds the sender to the roster, and replies with a confirmation in the
group ("สมชาย signed up (12 people)") — or a sign-up-closed reply outside Recruiting. On
Session creation (0003), push the Buttons template to the group with [Edit] [Sign up others]
[Sign up] — the last one a message action posting `#ลงชื่อ <code>` as social proof. Every
button carries the Session code.

- Module: `apps/api/src/modules/line` — webhook controller (signature verification) + push.
- Uses the channel credentials provisioned in 0002.

## Acceptance criteria

- [ ] Webhook signature is verified; bad signatures are rejected.
- [ ] `#ลงชื่อ <code>` adds the sender (auto-creating the Member if new) and replies in-group.
- [ ] Outside Recruiting the bot replies that sign-up is closed; unknown code handled gracefully.
- [ ] Creating a Session pushes the 3-button template; buttons open the right LIFF/session.
- [ ] api tests cover code resolution and the Recruiting/closed branches (LINE client mocked).

## Blocked by

- 0002
- 0003
- 0004
