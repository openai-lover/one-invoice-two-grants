# One Invoice, Two Grants

## Judge walkthrough · 26 December 2026

Verify signed log checks two public NEAR witness checkpoints. The earlier 21,920 entries match the prefix of 22,144. Change one boundary hash and the check fails. The synthetic receipt remains valid only in a test log. A separate local ledger accepted one of 20 concurrent reservations. No confidential intent or BSC payout was executed.

[Open the interactive check](https://one-invoice-two-grants-kyuminkim.vercel.app/) · [Watch the new pitch](https://one-invoice-two-grants-kyuminkim.vercel.app/pitch.mp4) · [Verification capture](../media/capture.json)

## Previous submission record

## HackQuest entry fields

BNB Privacy Hackathon · SUBMITTED · 2026-12-25 UTC

Project — One Invoice, Two Grants

Prize track — NEAR Intents

Codebase URL — https://github.com/openai-lover/one-invoice-two-grants

App website URL — https://one-invoice-two-grants-kyuminkim.vercel.app/

URL of your X post introducing the product — https://x.com/AlphaGgang/status/2136671744790536558

Video pitch URL — https://one-invoice-two-grants-kyuminkim.vercel.app/pitch.mp4

Custom Track — NEAR Intents

[One Invoice, Two Grants](https://www.hackquest.io/ko/projects/One-Invoice-Two-Grants) received a success message for NEAR Intents at BNB Privacy Hackathon on 25 December 2026 at 12:55 UTC. The refreshed dashboard listed this submission. We reopened its entry at 12:56 UTC and verified both track selections and all four URLs. Judging eligibility remains unconfirmed.

The public NEAR witness signature and 20,955-leaf checkpoint matched. The local SDK rejected the synthetic receipt against the real checkpoint without transmitting the receipt. Confidential execution and BSC payout remain unverified. [Witness evidence](../evidence/witness-boundary.md).

## Saved project profile

A payment reply disappears. A replacement agent has a new grant. Can it verify the recipient without paying the same invoice twice?

One Invoice, Two Grants keeps the invoice stable across permission changes. A local reservation blocks the retry. The NEAR Intents SDK checks a synthetic confidential withdrawal receipt. Change only the recipient reference to see the invoice remain open.

Twenty local workers produced one reservation. The official witness signed a 20,955-leaf checkpoint whose root we reconstructed. The local SDK rejected the synthetic receipt against the real checkpoint. No partner payment, hosted withdrawal receipt, confidential intent or BSC payout was verified.

KYUMIN KIM is the solo builder of One Invoice, Two Grants. I designed the use case and used OpenAI Codex for implementation, tests and English demo production.

## Supporting project description

NEAR Intents — Confidential agents · KYUMIN KIM · solo

A new permission should not pay an old invoice twice.

One invoice survives a lost payment reply and a grant change. In the local experiment, twenty workers produced one reservation. The official SDK checked a synthetic exact-output withdrawal receipt against a two-entry local log. An ephemeral recipient key signed a single-use challenge. A different invoice for the same amount could still enter review.

Replay the handoff, compare ledger only with the matching receipt and change just the recipient reference. A missing proof holds the invoice. The public metadata and signed witness checkpoint were verified separately. Access to the mainnet beta, a BSC payout and a hosted withdrawal receipt remain unverified. OpenAI Codex assisted implementation, testing and media. No redistribution license selected.

## Review links

[Website](https://one-invoice-two-grants-kyuminkim.vercel.app/) · [Pitch](https://one-invoice-two-grants-kyuminkim.vercel.app/pitch.mp4) · [Source](https://github.com/openai-lover/one-invoice-two-grants) · [Verification](https://github.com/openai-lover/one-invoice-two-grants/blob/main/submission/requirements.md)

OpenAI tools assisted with implementation and media.
