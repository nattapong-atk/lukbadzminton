# Issue tracker: local files

Issues and PRDs for this repo live **in the repo** as markdown files under `docs/issues/`.
No GitHub issues, no external tracker — work items are version-controlled next to the code
they describe.

## Layout

```
docs/issues/
├── 0001-some-slice.md
├── 0002-another-slice.md
└── ...
```

- One file per issue: `NNNN-kebab-slug.md` (zero-padded, monotonically increasing — never reuse
  a number).
- A PRD is just an issue whose `type` is `prd`; child issues point back via `parent`.

## File format

```markdown
---
status: open            # open | in-progress | closed
type: AFK               # AFK | HITL | prd
labels: [ready-for-agent]
parent: null            # NNNN of the parent issue/PRD, or null
blocked-by: []          # list of NNNN that must close first
milestone: mvp          # free-form grouping, ~ a roadmap line
---

# Title

(body — use the issue template from the to-issues skill)

## Comments

- **2026-06-12 boss_makewebbkk:** comment text appended chronologically.
```

## Operations

- **Create**: write the next-numbered file. Find the next number with
  `ls docs/issues | sort | tail -1`.
- **Read**: read the file (body + Comments section = the full thread).
- **List**: `grep -l "status: open" docs/issues/*.md` (combine with `type`/`labels` greps as
  needed).
- **Comment**: append a dated bullet under `## Comments`.
- **Label / status changes**: edit the frontmatter in place.
- **Close**: set `status: closed` and add a closing comment.

## When a skill says "publish to the issue tracker"

Write a new `docs/issues/NNNN-*.md` file.

## When a skill says "fetch the relevant ticket"

Read `docs/issues/NNNN-*.md`.
