# SUBMITTED · One Invoice, Two Grants

## Judge walkthrough · 26 December 2026

Verify signed log checks two public NEAR witness checkpoints. The earlier 21,920 entries match the prefix of 22,144. Change one boundary hash and the check fails. The synthetic receipt remains valid only in a test log. A separate local ledger accepted one of 20 concurrent reservations. No confidential intent or BSC payout was executed.

[Open the interactive check](https://one-invoice-two-grants-kyuminkim.vercel.app/) · [Watch the new pitch](https://one-invoice-two-grants-kyuminkim.vercel.app/pitch.mp4) · [Verification capture](media/capture.json)

## Previous submission record

2026-12-25 UTC · NEAR Intents · KYUMIN KIM

[Website](https://one-invoice-two-grants-kyuminkim.vercel.app/) · [Pitch](https://one-invoice-two-grants-kyuminkim.vercel.app/pitch.mp4) · [X post](https://x.com/AlphaGgang/status/2136671744790536558) · [Event](https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon)

[One Invoice, Two Grants](https://www.hackquest.io/ko/projects/One-Invoice-Two-Grants) received a success message for NEAR Intents at BNB Privacy Hackathon on 25 December 2026 at 12:55 UTC. The refreshed dashboard listed this submission. We reopened its entry at 12:56 UTC and verified both track selections and all four URLs. Judging eligibility remains unconfirmed.

The public NEAR witness signature and 20,955-leaf checkpoint matched. The local SDK rejected the synthetic receipt against the real checkpoint without transmitting the receipt. Confidential execution and BSC payout remain unverified. [Witness evidence](evidence/witness-boundary.md).

See [form fields](submission/form.en.md), [actual links](submission/links.json), [event requirements](submission/requirements.md) and [published app checks](deployments/release.json). No public chain write or real payment. The announced deadline is 2027-01-15 23:59 UTC.

## Earlier development notes


# One Invoice, Two Grants

BUILDING · 2026-12-25T10:21:02.474Z UTC. About 21 days to the stated deadline of 2027-01-15 23:59 UTC.

First check — Confidential Agent API read only, local synthetic handoff first. Local development and free, read-only tests only. No authorization for live credentials, mainnet, external publications or payments inferred. No remote linked, no confirmed deployment or submission.

Next run npm install then npm test.

## Local verification

2026-12-25 10:34 UTC · BLOCKED for live claims. Five public metadata reads succeeded. Fifteen tests passed, including 20 concurrent reservations across two grants, a simulated dispatch, SQLite reopen, local SDK proof and acknowledgment. No authorized partner operation, independent production trust setup, hosted proof, exact BSC payout or account submission has been confirmed. Continue with npm run verify:case. Never use a replacement grant to retry an uncertain payment.
