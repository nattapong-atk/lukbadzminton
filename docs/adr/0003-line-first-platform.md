# LINE-first platform, not a standalone web app

The product lives inside LINE: a bot in the group chat (Messaging API), LIFF pages for every
screen, and LINE Login as the only identity. This is recorded because the closest reference app
(CourtFair, courtfair.vercel.app) proves the opposite choice works — a plain web app, no login,
share-a-link — so a future reader will reasonably ask why we took on LINE OA setup, webhook
infrastructure, and LIFF constraints instead.

## Considered options

- **LINE-first (bot + LIFF + LINE Login)** — chosen. Thai casual badminton groups already
  organise in a LINE group chat; the sign-up moment ("#ลงชื่อ" visible to everyone) happens
  where the conversation already is, and the announcement/summary pushes reach people without
  anyone installing or bookmarking anything. The decisive constraint is pillar #1, the
  **persistent per-Club Rank**: it needs a stable identity per person per group across many
  sessions, and LINE gives both for free (userId + groupId) with zero registration friction.
  Cost: LINE OA/LIFF setup, webhook hosting, in-LINE-browser quirks, platform lock-in.
- **Plain web app (CourtFair-style)** — rejected. Zero-install for the organiser and trivially
  shareable, but identity is just a typed name per session — fine for CourtFair because its data
  dies with the session, fatal for a cumulative Rank (same name ≠ same person; no way to stop
  duplicate/forged entries). Bolting on email/Google auth to fix identity reintroduces exactly
  the friction LINE Login avoids for this audience.
- **Hybrid (web MVP now, LINE layer later)** — rejected. Ships something playable sooner, but
  the identity model would launch wrong (name-based) and every Rank record created before the
  LINE layer lands would need migration or abandonment; the "later" LINE work also duplicates
  the auth/share surface already built for web.

## Consequences

- Every screen must work inside the LINE in-app browser; the LIFF must also open in an external
  browser (LINE Login web flow) for desktop hosts — see `docs/requirements/09-live-view.en.md`.
- Local development and testing need LINE channel credentials and a webhook tunnel from day one.
- A Club is structurally a LINE group: features that cross group boundaries (public discovery,
  cross-club play) are out of scope by construction, not just by preference.
- Guests (players without LINE) exist as a first-class concept precisely because identity is
  LINE-bound — someone has to be enterable by name only.
