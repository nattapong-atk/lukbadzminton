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

<!-- Add badminton terms here as they get resolved — courts, sessions, players, etc. Do not invent them upfront. -->
