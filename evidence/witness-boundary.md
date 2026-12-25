# One Invoice, Two Grants • recipient trust check

The [HackQuest track](https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon) expects confidential intents in a core workflow. The selected nomination is **Confidential agents**. The [Agent API overview](https://docs.agentsonintents.com/integration/agent-api/overview) describes a mainnet-only beta. The [official quickstart](https://docs.agentsonintents.com/integration/agent-api/quickstart/introduction) explicitly states there is no testnet. No free, supported Agent API sandbox with hosted confidential withdrawals was identified. Neither a public metadata read nor an unrelated swap can stand in for that execution. The [receipt verifier](https://docs.agentsonintents.com/integration/agent-api/receipts) can check public evidence without a partner secret. A genuine hosted receipt and an independent recipient observation are still missing.

## Repeat

From the project root using Node 25.9.0, run these commands.

```sh
npm ci --ignore-scripts
node scripts/witness.mjs
```

The script uses public HTTPS GETs for the catalog, fresh nonce-bound witness response and hash tiles. It checks its API domain, log origin, witness verification key and log URL against the pinned [SDK 0.9.8 README](https://github.com/NEAR-Intents-Agent-API/sdk-typescript/tree/26be9db49ddedbfb601f8fefdbb23107e7b15ece). It never calls partner operations, authenticates, signs a user request, publishes an invoice or transmits a synthetic receipt. The optional `--record` flag overwrites the local public-witness.json file.

## Recorded on December 25, 2026 UTC

1. [The initial run](witness-initial.json) and [the expanded check](public-witness.json) independently verified checkpoint signatures on a tree of 20955 leaves. The second SDK witness check took 789 ms. The catalog listed the synthetic invoice’s BSC USDC identifier with 18 decimals. This does not establish confidential withdrawal eligibility.
2. The SDK fetched an 8192-byte public hash tile. In the expanded check it also read 81 complete subtree hashes and the trailing 219 leaf hashes. Using the log’s 256-leaf tile grouping and node hash convention, the script recomputed the root. It agreed byte for byte with the witness. The bounded helper supports trees between 256 and 65536 leaves and will stop on missing partial tiles. This consistency check cannot attest the operator’s deployment or identify any specific execution.
3. The official SDK accepted the isolated synthetic receipt with its isolated synthetic checkpoint. It rejected each single change in recipient, asset, reference, chain, amount or confidentiality. With the real origin and real checkpoint it rejected that same test receipt before requesting a tile. All eight control outcomes matched expectations.

The hosted withdrawal count is zero. The official witness and hash-tile reads are live infrastructure measurements. All payment and grant records in the demonstration remain synthetic. A real authorized operation, partner lookup, hosted receipt under pre-agreed terms, independent recipient confirmation and BSC payout remain unverified. The public competition brief does not explicitly require a transaction hash for this track. Evidence of a real confidential intent in the selected agent flow is incomplete.
