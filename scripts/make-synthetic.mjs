// Local interoperability fixture only, unconnected to the hosted NEAR log.
import {createHash} from 'node:crypto'
import {writeFileSync} from 'node:fs'
import catalog from '../evidence/catalog.json' with {type:'json'}
const h=v=>createHash('sha256').update(v).digest()
const write=(file,body)=>writeFileSync('fixtures/'+file+'.json',JSON.stringify(body,null,2)+'\n')
const usdc=catalog.attempts.flatMap(r=>r.tokens||[]).find(t=>t.symbol==='USDC'&&t.blockchain==='bsc'&&t.decimals===18)
if(!usdc)throw Error('Recheck catalog')
const origin='synthetic.invoice.invalid'
const invoice={org:'studio',id:'A',operation:'op_local_A',recipient:'illustration.invalid',asset:usdc.asset_id,reference:'training-invoice-a-38457',chain:'bsc',confidential:true,amount_out:'42000000000000000000',max_amount_in:'43000000000000000000'}
write('invoice',invoice)
const {org,id,operation,...expect}=invoice
const terms=JSON.stringify({type:'withdraw',...expect,tx_hash:'synthetic-only'})
const opening='near-intents-agent-api/audit/v1\n'+JSON.stringify({action:'execute.receipt',createdAt:'2026-12-25T00:00:00Z',evidenceHash:h(terms).toString('hex'),resourceId:operation,salt:Buffer.alloc(32,9).toString('base64')})
const first=h(Buffer.concat([Buffer.of(0),h(opening)])),second=h(Buffer.concat([Buffer.of(0),h('synthetic neighbor')]))
const root=h(Buffer.concat([Buffer.of(1),first,second]))
write('isolated-log',{origin,root:root.toString('hex'),tile:Buffer.concat([first,second]).toString('hex')})
write('receipt',{version:1,origin,leaf_index:'0',opening,terms})
