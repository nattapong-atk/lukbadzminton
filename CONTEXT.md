# Context — lukbadzminton glossary

The canonical vocabulary for this project's domain. One term per entry: **bold name**, then a
definition that states the *business meaning* — not the UI, not the implementation.

This file grows **lazily**: terms land here only when a real decision or discussion resolves them,
via `/grill-with-docs`. An empty-ish glossary is expected early. `docs/agents/domain.md` explains how
agents should consume it.

When naming a domain concept anywhere (issue title, test name, refactor proposal), use the term as
defined here. If the concept you need isn't here yet, that's a signal — see `authoring-work.md`.

## Terms

**Todo**
A unit of work in the current scaffold: a `title`, an optional `description`, and a `completed`
flag, with creation/update timestamps. Placeholder domain — exists to exercise the api↔web slice
(see `apps/api/src/modules/todo/`) until the real badminton domain is modelled. Kept here as the
*format example* for future entries, not because it is the product's domain.

**Club** (ก๊วน)
One LINE group, treated as the scope of everything: all [[member]]s, [[session]]s, and the
cumulative [[rank]] belong to exactly one Club. The same person in two LINE groups has two
independent standings.

**Member** (สมาชิก)
A person with a LINE identity inside a [[club]]. Created automatically the first time they
interact with the bot — no registration, no verification. Any Member may create a [[session]].

**Host** (เจ้าของรายการ)
The [[member]] who created a given [[session]], holding full rights over that session only.
Creating a session requires nothing beyond being a Member.

**Admin** (ผู้ช่วยจัด)
A [[member]] the [[host]] appoints to co-manage one [[session]] at the operational level. A
session-level role, not a club-level one. A [[guest]] cannot be one.

**Session** (รายการ)
One badminton meetup in a [[club]], from creation through the result summary. Moves through
ordered statuses: **Recruiting** (sign-up open), **Preparing** (sign-up closed, configuring),
**Playing** (courts formed, results recorded), **Ended** (read-only). Preparing may revert to
Recruiting; Playing may not. Cancellable before Ended. Several may be open at once in a club.

**Guest** (แขก)
A name entered on a [[session]] by someone else, with no LINE identity. Earns no [[rank]].

**Match** (แมตช์)
One contest on one court — two sides, 1v1 (singles) or 2v2 (doubles).

**Game** (เกม)
A single scored set within a [[match]] (e.g. first to 21), recorded as a full score (e.g. 21–18) —
the winner and margin are derived, never entered. The atomic unit that feeds [[rating]]: each game
is one rating event.

**Class** (ระดับสกิล)
A player's real badminton class on the ladder **BG- … C+** (weak → strong), set by the [[host]].
An *input* for balancing teams while [[rating]] is still cold — a different axis from [[tier]].

**Rank** (อันดับก๊วน)
A [[member]]'s persistent standing within a [[club]], derived from [[rating]] across many
[[session]]s. Members only; [[guest]]s have none.

**Rating**
The numeric Elo-style value behind [[rank]], moved by win/loss and point margin (not points
accumulated). In doubles both partners move the same direction. A [[guest]] earns none — a
provisional estimate may stand in when computing opponents' expected result.

**Tier**
A named display layer over [[rating]], Valorant-style (Iron → Diamond), each with divisions 1–3
(1 lowest, promote after 3). Not a separately computed value.

**God**
The apex above the [[tier]] ladder, held by exactly one [[member]] per [[club]] — the #1 by
[[rating]] among those who have reached Diamond 3. Empty if no one qualifies.

**Scoreboard** (สกอร์บอร์ด)
The result table of a single [[session]] — everyone who played, [[guest]]s included, plus the
[[best-pair]]. Not carried across sessions; does not feed [[rank]].

**Locked Pair** (ล็อคคู่ซ้อม)
Two players in a [[session]] bound by the [[host]]/[[admin]] to always play on the same team —
e.g. a competition pair practising together. The queue still decides *when* the first of them
plays; the partner follows onto the court. A player belongs to at most one locked pair.
Doubles only.

**Best Pair** (คู่เด่น)
The 2v2 partnership with the most wins within one [[session]], highlighted on its [[scoreboard]].

**Expense** (ค่าใช้จ่าย)
A cost on a [[session]], entered when it ends, in three shapes: **court fee** (one amount, split
equally among everyone who came), **shuttles** (rows of count × price-per-shuttle, split in
proportion to real games played), and **other items** (named amounts charged only to the people
selected, e.g. someone's drink). Money moves outside the app via the [[host]]'s PromptPay.

**Settlement** (การเก็บเงิน)
The money-collection track of a [[session]], separate from its play status. Three states:
**ไม่เก็บ** (host chose not to collect), **เรียกเก็บเงิน** (collecting — each player owes a
computed amount), **สำเร็จ** (everyone is marked paid, or the host closed it). A payment records
*who paid it* — one person may pay on behalf of others, [[guest]]s included — and the slip groups
amounts by payer. Editing [[expense]]s mid-collection re-opens the difference for anyone whose
owed amount grew. A [[member]] with any outstanding amount in the [[club]] cannot sign up for
new [[session]]s until they pay or the debt is forgiven (closing the settlement clears it); a
[[guest]]'s debt blocks the member who added them.

**Management Fee** (ค่าบริหารจัดการ)
Optional compensation for the [[host]]'s effort, separate from venue [[expense]]s — split
equally among everyone who came except the host ([[admin]]s and [[guest]]s included), paid to
the host, not pooled.

<!-- More terms land here as the grill session resolves them. -->
