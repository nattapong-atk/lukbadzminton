# Live View & Responsive UI

Everyone in the Session can watch it live — not just the Host. Adopted from CourtFair's join-link
viewer, delivered through the LIFF (no separate share link needed: the group already has the
Session's LIFF entry points).

## Requirements — live view

- Every signed-up player **MUST** be able to open the Session's LIFF page during **Playing** and
  see, live:
  - **Their own queue position** and wait time.
  - **The courts** — who is playing where, current matchup.
  - **The waiting queue** — order, wait times, away badges.
  - **Their own running cost** (from the expense items entered so far).
  - The Session **Scoreboard** so far.
- The view **MUST** update without a manual refresh (polling or push — implementation's choice).
- Read-only for non-Host/Admin viewers, except self-serve actions specced in
  `05-rotation-queue` (self-away, *v2*).
- A **Guest** has no LINE identity and therefore no personal live view — Guests appear in
  everyone else's view.

## Requirements — responsive UI

- Every LIFF page **MUST** be responsive across **mobile, iPad/tablet, and desktop**.
- **Mobile** (in-LINE browser) is the baseline: single-column, thumb-reachable controls.
- **iPad/desktop** — the Host's run-the-session console **SHOULD** use the extra width
  (CourtFair-style multi-column: courts | queue | stats side by side), because hosts often run a
  Session from a bigger screen at the court.
- The LIFF **MUST** also open in an external browser (LINE Login web flow) so desktop use does
  not require the LINE desktop app.
