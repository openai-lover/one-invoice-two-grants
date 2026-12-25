import {test} from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {run} from '../scripts/experiment.ts'
import {check,challenge,matches,acknowledge} from '../src/recipient/check.ts'
import {trust,receipt,demo} from '../src/recipient/local.ts'
import invoice from '../fixtures/invoice.json' with {type:'json'}
import {Ledger,classify,seal,open} from '../src/server/ledger.ts'
test('20 workers, two grants, restart, separate invoice and replay',async()=>{
 const r=await run()
 assert.deepEqual([r.accepted,r.originalMockCalls,r.newCalls,r.closed,r.altered,r.duplicate,r.other],[1,1,0,true,false,false,true])
})
test('run SDK against pinned local checkpoint and sign with an ephemeral key',async()=>{
 const r=await demo()
 assert.equal(r.signed,true)
 assert.equal((await demo(true)).status,'rejected')
})
for(const key of ['recipient','reference','asset','chain','operation','confidential','amount_out','max_amount_in']){
 test('reject changed '+key,async()=>{
  const q={...invoice,[key]:key==='confidential'?false:key.includes('amount')?'42000000000000000001':'other'}
  assert.equal((await check(q,receipt,trust())).status,'rejected')
 })
}
test('missing receipt, old checkpoint, tile outage',async()=>{
 const t=trust()
 assert.equal((await check(invoice,null,t)).status,'inconclusive')
 assert.equal((await check(invoice,{...receipt,leaf_index:'2'},t)).status,'inconclusive')
 assert.equal((await check(invoice,receipt,{...t,readTile:async()=>null})).status,'inconclusive')
})
test('mismatched log or corrupted receipt',async()=>{
 const t=trust();t.trusted.root[0]^=1
 assert.equal((await check(invoice,receipt,t)).status,'rejected')
 assert.equal((await check(invoice,{...receipt,terms:receipt.terms+' '},trust())).status,'rejected')
})
test('pending, unlogged, uncertain, retired, repeated IDs and overpayment',()=>{
 const one={id:'a',status:'PROVEN' as const}
 assert.equal(classify([]),'Unknown')
 assert.equal(classify([one,one]),'Verifying')
 assert.equal(classify([one,{...one,id:'b'}]),'Overpayment')
 for(const status of ['INVALID','UNLOGGED','RETIRED'] as const)assert.equal(classify([one,{id:'b',status}]),'Review')
 for(const status of ['PENDING','UNKNOWN','UNCERTAIN'] as const)assert.equal(classify([one,{id:'b',status}]),'Unknown')
})
test('wrong key, other invoice and expiry',async()=>{
 const key=()=>crypto.subtle.generateKey({name:'Ed25519'},false,['sign','verify'])
 const a=await key(),b=await key(),c=challenge(invoice)
 const sig=await acknowledge(a.privateKey,c)
 assert.equal(await matches(b.publicKey,c,sig,invoice),false)
 assert.equal(await matches(a.publicKey,c,sig,{...invoice,id:'C'}),false)
 assert.equal(await matches(a.publicKey,{...c,until:0},sig,invoice),false)
})
test('uncertain claim before broadcast cannot be sent again',()=>{
 const db=new Ledger(':memory:'),key=randomBytes(32),terms=seal(invoice,'test',key)
 assert.throws(()=>open(terms,randomBytes(32)))
 assert.ok(db.reserve(invoice.org,invoice.id,'G1',terms))
 assert.equal(db.claim(invoice.org,invoice.id,'G2'),false)
 assert.ok(db.claim(invoice.org,invoice.id,'G1'))
 assert.equal(db.claim(invoice.org,invoice.id,'G1'),false)
 db.close()
})
