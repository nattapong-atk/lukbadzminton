---
status: open
type: AFK
labels: [ready-for-agent]
parent: null
blocked-by: [24]
milestone: mvp
---

# settlement: payer-facing PromptPay QR (own amount, copy, download)

## What to build

The payer view per `docs/requirements/08-money.en.md`: when the Host has a PromptPay number,
the slip shows the viewing player a **PromptPay QR for their own owed amount**, plus
copy-the-number; downloading/sharing the QR image should work. How the QR is generated is an
implementation choice (the prototype used promptpay.io — a local generator is also fine).
Money always moves outside the app.

- Web-led slice over 0024's slip query (amount + PromptPay number already served).
- Web: Member-role slip view — QR, copy button, download (prototype design).

## Acceptance criteria

- [ ] A signed-in player sees a QR encoding the Host's PromptPay + their own amount.
- [ ] Copy-number and download/share QR work in the LIFF browser.
- [ ] No QR section when the Host has no PromptPay number.

## Blocked by

- 0024
