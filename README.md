# One Invoice, Two Grants

## Current browser check

Verify signed log checks two public NEAR witness checkpoints. The earlier 21,920 entries match the prefix of 22,144. Change one boundary hash and the check fails. The synthetic receipt remains valid only in a test log. A separate local ledger accepted one of 20 concurrent reservations. No confidential intent or BSC payout was executed.

## Judge walkthrough · 26 December 2026

**Verify signed log** checks two captured NEAR Intents witness signatures and confirms that the tree at 22,144 leaves retains the 21,920-leaf prefix. The synthetic receipt passes in the test log and fails under the public origin. A separate 20-worker reservation test admitted one request across two grants. No confidential intent or BSC payout was executed.

[Open the interactive check](https://one-invoice-two-grants-kyuminkim.vercel.app/) · [Watch the new pitch](https://one-invoice-two-grants-kyuminkim.vercel.app/pitch.mp4) · [Verification capture](media/capture.json)

**NEAR Intents nomination • Confidential agents.** The user is a business paying an invoice through a replacement agent. The test checks whether the new agent can recognize the obligation without relying on a second payment. The receipt is synthetic. No confidential intent has been executed on the live network.

[Interactive demo](https://one-invoice-two-grants-kyuminkim.vercel.app/) · [English pitch](https://one-invoice-two-grants-kyuminkim.vercel.app/pitch.mp4) · [Sponsor integration](https://github.com/openai-lover/one-invoice-two-grants/blob/ede641a5eaea03ff937dd92522839cb23c98ff1d/src/recipient/check.ts) · [Release checks](deployments/release.json)

**The permission changed. The invoice didn’t.** An accounting agent lost a payment response. A replacement grant can admit a new operation under the same key. A reservation blocks the retry, but can a recipient verify just that one settlement?

[Link status](submission/links.json) · [SDK verification](src/recipient/check.ts) · [Local measurement](evidence/handoff.json) · [Independent inputs](fixtures/invoice.json)

1. Replay the handoff. Follow invoice A across both grants.
2. Select Ledger only. It blocks a new call while the invoice stays open.
3. Restore the receipt, change only the reference, then inspect the evidence for invoice C.

**Synthetic payment.** The browser runs the official SDK against an isolated two-entry test log, with a locally generated ephemeral recipient key. The local state shows what happens if a receipt matches. No real withdrawal, hosted payment receipt or BSC wallet receipt has been obtained. A separate read-only experiment verified a public witness checkpoint.

## Reproduce

Use Node 25.9.0, npm 11, a recent browser with Ed25519 support, and HTTPS or loopback.

```sh
npm ci --ignore-scripts
npm run lint
npm test
npm run verify:case
npm run build
npm run preview
```

The verifier starts twenty threads with two synthetic grants on a temporary SQLite database. It runs the SDK and rechecks the recipient signature on the server side before matching one operation. The private ledger persists an encrypted request and key before dispatch. The harness deliberately closes its database connection after the first mock call and reconnects. Timing covers receipt verification, acknowledgment and final matching. No partner action occurs. The public site contains no payment method or partner secret.

## Public witness and receipt isolation

The [separate public check](evidence/witness-boundary.md) used the official SDK to verify a fresh witness response. The observed tree contained 20,955 leaves. Hashes from two public tiles yielded the same tree root. The test receipt was rejected under the real origin before a tile request. This demonstrates the separation of the local proof and the hosted log. It cannot establish a payout.

- `npm run verify:records` checks stored summaries and repeats the SDK receipt isolation test offline. It runs as part of `verify:case`. The earlier summaries omit the full response. The two later browser captures retain public witness envelopes and hash tiles.
- `npm run verify:public` verifies a fresh witness response and reads public catalog and hash tiles. It needs no credentials, invokes no payment operation and leaves the repository unchanged. A new tree size is expected as the log grows.

[Recorded witness and controls](evidence/public-witness.json) · [Read-only script](scripts/witness.mjs) · [Earlier observation](evidence/witness-initial.json)

## Trust model

The [Agent API guide](https://docs.agentsonintents.com/integration/agent-api/status-and-errors) explains grant-scoped idempotency. Invoice identity uses the organization and the invoice ID. Unknown, retired, pending and contradictory operations cannot trigger a second send. Independent proven operations require overpayment review. If evidence is unavailable the app holds the invoice. A manual policy would require a statement, signed attribution and execution record reviewed separately by two people within 24 hours. This build does not automate manual closure.

[Official SDK 0.9.8](https://github.com/NEAR-Intents-Agent-API/sdk-typescript/tree/26be9db49ddedbfb601f8fefdbb23107e7b15ece) verifies terms, inclusion and exact output. The fixture uses a permanently isolated origin. The expected invoice and synthetic checkpoint are separate verifier inputs. Both fixtures were made for this test, so their agreement cannot prove a hosted settlement. Recreate them offline with node scripts/make-synthetic.mjs. The original unsigned synthetic inputs must never serve as real configuration.

On a private recipient machine, independently pin a trusted origin, log URL and witness public key as described in [.env.example](.env.example) and the [receipt guide](https://docs.agentsonintents.com/integration/agent-api/receipts). Pipe a JSON object with the approved receipt and independently pre-agreed invoice to `node scripts/recipient.ts`. It fetches a witness checkpoint and public tiles, never the payer’s ledger. The private [lookup adapter](src/server/partner.ts) supports read-only lookup, status and receipt retrieval with operator-supplied partner access. Keep keys and idempotency queries out of application and proxy logs. The code is not connected to an authorized partner service here.

## Measured scope

Run `node scripts/catalog.mjs` for five public reads. [Recorded samples](evidence/catalog.json) include BSC USDC at 18 decimal places. Catalog presence cannot establish eligibility for a confidential exact-output withdrawal. The [mainnet-only beta](https://docs.agentsonintents.com/integration/agent-api/overview) was not used to move funds. BSC payouts may be publicly visible. Receipt verification does not authenticate payer identity or establish wallet balances. External execution and local storage are not an atomic transaction.

KYUMIN KIM built this with OpenAI Codex assistance, original code and system fonts. The MIT-licensed SDK and other dependencies retain their licenses. No public redistribution license selected for project code.

## Reproducibility

[Browser measurements](evidence/browser/README.md) · [Video and captions](media/README.md) · [Review decisions](review/decisions.md) · [Submission evidence](submission/requirements.md)

The signed-out checks in the release record cover a browser demonstration and playback. They cannot establish live settlement, sponsor approval or acceptance by the event. To reproduce the web release, check out the source commit recorded there, install with npm ci, run npm run build and copy media/pitch.mp4, media/captions.en.srt and media/thumbnail.png into dist. Serve dist over HTTPS with the repository's headers when provided. Keep the prior build for rollback.

## Recheck the public log in the browser

Select **Verify signed log**. This runs locally on each click. The browser checks an Ed25519 signature over a saved public response with the witness key from the official SDK guide. It checks the captured nonce and origin, then combines 85 complete subtrees and 160 trailing hashes to recover the root for **21,920 leaves**. These are aggregate public hashes. The observation on 26 December is distinct from the earlier 20,955-leaf check. A saved nonce cannot establish current freshness.

The same click runs the official SDK on a synthetic receipt under two trust settings. Only its two-leaf training log accepts it. The public origin rejects the receipt before any tile request. A changed reference also fails locally. The recipient key is temporary and local. This does not establish hosted execution, BSC delivery or a genuine recipient's acknowledgment.

- Run `node --test tests/witness.test.ts` for offline controls including changed headers and incomplete tiles.
- Run `node scripts/sample.ts` for new anonymous reads. It requests a fresh official SDK witness and a second nonce-bound envelope in parallel, requires identical heads and verifies the public tiles. An advancing head can require another attempt. The browser reads [the earlier snapshot](evidence/signed-head.json) and [the extension](evidence/extension.json) and sends no invoice or grant to a service. Keep the earlier snapshot intact when checking its extension. The capture flags replace local evidence.

### Did the public log keep its earlier prefix?

**Verify signed log** now verifies two captured NEAR Intents witness signatures and reconstructs both log roots, including the 224 new leaves between 21,920 and 22,144. On 26 December 2026, SDK 0.9.8 checked the newer nonce-bound head during collection. The browser verifies Ed25519 again from the saved responses, using the public key pinned in the source. A saved nonce binds that capture only.

The earlier head ended 160 leaves into tile 85. The browser hashes all 256 entries in the subsequently completed tile, matches the result to the larger tree, then rebuilds the earlier root from its first 160 entries and the first 85 complete subtrees of the larger tree. Changing byte zero of the **next** leaf must fail even though the earlier prefix is unchanged. This checks consistency between the two observations only. It cannot exclude a different view served to another party.

The SDK keeps the synthetic receipt isolated from the public origin. No withdrawal, sponsorship or hosted grant is demonstrated. Run `npm run verify:case` offline or `node scripts/sample.ts --extension` to compare the original signed head with a new public read. The latter uses no account and leaves the saved sample untouched. Public infrastructure includes [the witness](https://api.agentsonintents.com/tee/witness) and [the bridge tile](https://log.agentsonintents.com/tile/0/085).
