---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [6, 25]
milestone: mvp
---

# line module: settlement Flex pushes (collection started + closed)

## What to build

Per `docs/requirements/10-line.en.md`: on starting collection (settlement → เรียกเก็บเงิน),
push a Flex with per-person amounts, the Host's PromptPay, and a button opening the slip
LIFF. On settlement สำเร็จ (auto or manual close), push the closing message
("ปิดยอดแล้ว ขอบคุณทุกคน").

- Module: `line` — push builders hooked to `settlement.start-collection` and the
  settled transition (0024/0025).

## Acceptance criteria

- [ ] Start-collection pushes the amounts + PromptPay + slip button Flex.
- [ ] Reaching สำเร็จ (either path) pushes the closing message exactly once.
- [ ] api tests cover both hooks with the LINE client mocked.

## Blocked by

- 0006
- 0025
