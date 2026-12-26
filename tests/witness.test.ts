import test from 'node:test'
import assert from 'node:assert/strict'
import sample from '../evidence/signed-head.json' with {type:'json'}
import {compare,inspect} from '../src/recipient/witness.ts'

test('rebuild both public tiles and keep the SDK test receipt out of the production origin',async()=>{
 const r=await compare(sample)
 assert.equal(r.size,Number(JSON.parse(sample.payload).checkpoint.split('\n')[1]))
 assert.deepEqual([r.signedTest,r.publicOrigin,r.wrongReference,r.tileCalls],[true,'rejected','rejected',0])
})
test('independent witness checks fail closed on a changed signature, nonce, hash or incomplete row',async()=>{
 const flip=(v:string)=>(v[0]==='A'?'B':'A')+v.slice(1)
 for(const changed of [{signature:flip(sample.signature)},{payload:sample.payload+' '},{nonce:'0'.repeat(64)},
  {upper:flip(sample.upper)},{tail:flip(sample.tail)},{upper:sample.upper.slice(4)}]){
  await assert.rejects(inspect({...sample,...changed}))
 }
})

import {extend,auditExtension} from '../src/recipient/witness.ts'
import extension from '../evidence/extension.json' with {type:'json'}
test('two signed heads agree across a partially filled 256-leaf boundary',async()=>{
 const r=await auditExtension(sample,extension.sample,extension.bridge)
 assert.deepEqual([r.from,r.to,r.added,r.partial,r.changedRejected],[21920,22144,224,160,true])
 assert.equal(r.receiptTest.publicOrigin,'rejected')
 assert.equal(r.receiptTest.tileCalls,0)
})
test('hashes on both sides of the earlier boundary and head ordering matter',async()=>{
 const {sample:newer,bridge}=extension
 for(const offset of [0,159,160,255]){
  const data=Buffer.from(bridge,'base64')
  data[32*offset]^=1
  await assert.rejects(extend(sample,newer,data.toString('base64')),/Bridge hash mismatch/)
 }
 await assert.rejects(extend(newer,sample,bridge),/Expected a new complete tile/)
 await assert.rejects(extend(sample,sample,bridge),/Expected a new complete tile/)
 await assert.rejects(extend(sample,newer,bridge.slice(4)),/Incomplete public hashes/)
})
