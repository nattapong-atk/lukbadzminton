---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [4]
milestone: mvp
---

# roster module: check-in, set Class, appoint/revoke Admin (≥1 Admin invariant)

## What to build

Host-side roster management per `docs/requirements/01-identity.en.md` + `03-roster.en.md`:
Host/Admin checks players in; Host/Admin sets a player's Class (BG- … C+ ladder, default "N")
as the cold-start balancing input; the Host (only) promotes a signed-up Member to Admin and
revokes it. Every Session keeps ≥ 1 Admin at all times (the Host is the first Admin from 0003);
a Guest can never be Admin. The Host may withdraw their own roster entry while staying Host.

- Module: `apps/api/src/modules/roster` (commands `check-in`, `set-class`) +
  `session` (commands `appoint-admin`, `revoke-admin`).
- Web: roster page gains check-in toggles, Class picker, ตั้ง Admin action (prototype design).

## Acceptance criteria

- [ ] Check-in/out works for Host/Admin on anyone, in any state before Ended.
- [ ] Class persists per player on the BG-…C+ ladder; default "N" for new players.
- [ ] Only the Host can appoint/revoke Admins; only signed-up Members are eligible; Guests never.
- [ ] Removing the last Admin is rejected (api test proves the invariant).
- [ ] An Admin can run roster operations but cannot appoint/revoke Admins.

## Blocked by

- 0004
