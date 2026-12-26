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
