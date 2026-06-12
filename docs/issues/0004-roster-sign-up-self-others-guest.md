---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [3]
milestone: mvp
---

# roster module: sign-up (self / others / Guest) + withdraw own entry

## What to build

Roster sign-up per `docs/requirements/03-roster.en.md`: a Member signs themselves up while
Recruiting; anyone can sign up other people or Guests (a typed name, no LINE identity); a
non-Host removes only their own entry and Guests they added; Host/Admin add/remove anyone in
any state before Ended. Duplicate self-sign-up is prevented. The page shows the sign-up count
and the roster. Prototype `roster` page is the design source (multi-guest modal).

- Module: `apps/api/src/modules/roster`, commands `sign-up`, `withdraw`; query via session.
- Web: real roster page (sign-up button, add-others/Guest modal, own-entry removal).
- Debt-block is NOT in this slice (see 0030) — sign-up always allowed here.

## Acceptance criteria

- [ ] Self sign-up works only while Recruiting; closed states reject with a domain error.
- [ ] Adding Guests by name works; a Guest never gets a LINE identity or Rank.
- [ ] A non-Host can withdraw only themself + own Guests; Host/Admin can remove anyone.
- [ ] Duplicate self-sign-up is rejected; roster + count render live on the page.
- [ ] api tests cover the permission matrix (self vs Host/Admin vs other Member).

## Blocked by

- 0003
