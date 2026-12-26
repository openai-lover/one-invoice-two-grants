// Offline consistency and fixture isolation. Fresh signature verification uses witness.mjs.
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { verifyPaymentReceipt, NoteError } from '@near-intents-agent-api/sdk'

const read = name => JSON.parse(readFileSync(name + '.json', 'utf8'))
const current = read('evidence/public-witness')
const prior = read('evidence/witness-initial')
const invoice = read('fixtures/invoice')
const receipt = read('fixtures/receipt')
const isolated = read('fixtures/isolated-log')
const { recipient, asset, reference, chain, confidential, amount_out } = invoice
const expect = { recipient, asset, reference, chain, confidential, amount_out }
for (const report of [prior, current]) {
  assert.equal(report.sdk, '0.9.8')
  assert.equal(report.api, 'https://api.agentsonintents.com')
  assert.equal(report.pin.origin, 'api.agentsonintents.com/log')
  assert.notEqual(receipt.origin, report.pin.origin)
  assert.ok(report.reads.every(r => r.ok))
  const [catalog, head, tile] = report.reads
  assert.deepEqual([catalog.asset, catalog.chain, catalog.decimals], [asset, chain, 18])
  assert.equal(42n * 10n ** BigInt(catalog.decimals), BigInt(amount_out))
  assert.equal(head.origin, report.pin.origin)
  assert.match(head.root, /^[a-f0-9]{64}$/)
  assert.equal(tile.length, 8192)
  assert.equal(report.controls.length, 8)
  assert.equal(report.controls.filter(c => c.accepted).length, 1)
  assert.ok(report.controls.every(c => c.passed))
  assert.equal(report.noTileRequestForWrongOrigin, true)
  assert.equal(report.payments + report.partnerOperations, 0)
}
const [, head, , reconciliation] = current.reads
assert.equal(head.root, reconciliation.recomputed)
assert.equal(reconciliation.matchesWitness, true)
const [upper, lower] = reconciliation.paths
assert.equal(upper.length, Math.floor(Number(head.size) / 256) * 32)
assert.equal(lower?.length ?? 0, (Number(head.size) % 256) * 32)
const synthetic = {
  origin: isolated.origin,
  trusted: { origin: isolated.origin, root: Buffer.from(isolated.root, 'hex'), size: 2n, extensions: [] },
  readTile: async () => Buffer.from(isolated.tile, 'hex'),
  expect
}
const accepted = await verifyPaymentReceipt(receipt, synthetic)
assert.equal(accepted.correlationId, invoice.operation)
assert.equal(accepted.amountOut, invoice.amount_out)
assert.equal(accepted.maxAmountIn, invoice.max_amount_in)
let requests = 0
await assert.rejects(verifyPaymentReceipt(receipt, {
  origin: head.origin,
  trusted: { origin: head.origin, root: Buffer.from(head.root, 'hex'), size: BigInt(head.size), extensions: [] },
  readTile: async () => { requests++; throw Error('Unexpected tile read') },
  expect
}), NoteError)
assert.equal(requests, 0)
console.log('Stored checkpoint and tile summaries agree. Local receipt accepted only with the isolated fixture. No hosted payment verified.')

const {auditExtension}=await import('../src/recipient/witness.ts')
const extension=read('evidence/extension')
const audit=await auditExtension(read('evidence/signed-head'),extension.sample,extension.bridge)
assert.ok(audit.added>0 && audit.changedRejected && audit.receiptTest.publicOrigin==='rejected')
console.log('Signed log growth',audit)
