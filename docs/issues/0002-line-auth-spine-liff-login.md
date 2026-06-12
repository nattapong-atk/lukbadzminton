---
status: open
type: HITL
labels: [ready-for-human]
parent: null
blocked-by: [1]
milestone: mvp
---

# LINE auth spine: LIFF + LINE Login, ID-token middleware, auto-create Member

## What to build

The identity backbone per `docs/requirements/01-identity.en.md` and ADR-0003 (LINE-first).
A user opening the LIFF gets a LINE Login session; the api verifies the ID token server-side
and resolves (or auto-creates) the Member for that Club — no registration, no verification.

HITL: requires the human to create the LINE OA + LIFF channel and provide channel IDs/secrets
(env vars for both apps), and to decide the LIFF endpoint setup for dev.

- Web: LIFF init flow (in-LINE and external-browser LINE Login web flow both work).
- Api: an `auth` module per `docs/maps/api-side-map.md` — `login` (LIFF ID-token exchange),
  `authorize-url` + `callback` (external-browser LINE Login web flow; code exchange holds the
  channel secret server-side), `logout`; plus the auth middleware resolving the session to
  `{ club, member }`; first interaction creates the Member with LINE display name + avatar.
- One protected route + web call proving the loop (e.g. `GET /api/v1/members/me`).

## Acceptance criteria

- [ ] Opening the LIFF page logs in via LINE and shows the user's own display name from `/api/v1/members/me`.
- [ ] First-ever login creates the Member row automatically; second login reuses it.
- [ ] Invalid/expired ID token → 401 via the ErrorHandler domain errors.
- [ ] Works in an external browser through the LINE Login web flow (not only inside LINE).
- [ ] Secrets live in env vars, documented in the repo (no secrets committed).

## Blocked by

- 0001
