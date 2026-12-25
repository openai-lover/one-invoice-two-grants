// Public HTTPS reads only. No partner key, account, grant, wallet or payment action.
import {DEFAULT_BASE_URL,fetchWitnessCheckpoint,logTileReader,verifyPaymentReceipt,NoteError,ProofError} from '@near-intents-agent-api/sdk'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const open=n=>JSON.parse(readFileSync(n,'utf8')),fixture=n=>open('fixtures/'+n+'.json')
const sdk=open('node_modules/@near-intents-agent-api/sdk/package.json').version
assert.equal(sdk,'0.9.8')
assert.equal(DEFAULT_BASE_URL,'https://api.agentsonintents.com')
const pin={origin:'api.agentsonintents.com/log',log:'https://log.agentsonintents.com/',witnessKey:'598165a18b588f504e159c0e2573d73983ae22bf15cf80d36902276d63a11101'}
const docs=readFileSync('node_modules/@near-intents-agent-api/sdk/README.md','utf8')
for(const value of Object.values(pin))assert.ok(docs.includes(value))
const receipt=fixture('receipt'),invoice=fixture('invoice'),test=fixture('isolated-log')
const {recipient,asset,reference,chain,amount_out,confidential}=invoice
const expect={recipient,asset,reference,chain,amount_out,confidential}
const report={scope:'Public witness and hash-tile reads. Synthetic receipt isolation test. No transfer or authenticated operation.',at:new Date().toISOString(),sdk,pin,api:DEFAULT_BASE_URL,reads:[],controls:[],payments:0,partnerOperations:0}
const hash=x=>createHash('sha256').update(x).digest('hex')
const call=async(label,fn)=>{
 const t=performance.now(),r={label,time:new Date().toISOString()}
 try{const x=await fn(r);r.ok=true;return x}
 catch(e){r.ok=false;r.reason=(e.message||'').replace(/[a-f0-9]{50,}/gi,'[redacted]').slice(0,96);r.code=e.cause?.code||e.name}
 finally{r.ms=Math.round(performance.now()-t);report.reads.push(r)}
}
const check=async(label,shouldAccept,trust,changes={})=>{
 let accepted=false,reason=''
 try{
  const p=await verifyPaymentReceipt(receipt,{...trust,expect:{...expect,...changes}})
  accepted=p.type==='withdraw'&&p.amountOut===amount_out&&p.maxAmountIn===invoice.max_amount_in&&p.correlationId===invoice.operation
 }catch(e){if(!(e instanceof NoteError||e instanceof ProofError))throw e;reason=e.message.slice(0,92)}
 report.controls.push({label,accepted,reason,passed:accepted===shouldAccept})
 assert.equal(accepted,shouldAccept)
}
const local={origin:test.origin,trusted:{origin:test.origin,size:2n,root:Buffer.from(test.root,'hex'),extensions:[]},readTile:async()=>Buffer.from(test.tile,'hex')}
await check('Synthetic terms and synthetic checkpoint',true,local)
for(const [name,value] of Object.entries({recipient:'second.invalid',asset:'nep141:other.near',reference:'invoice-X',chain:'eth',amount_out:String(BigInt(amount_out)-1n),confidential:false}))await check('Synthetic mismatch in '+name,false,local,{[name]:value})
await call('Public token catalog',async r=>{
 const resp=await fetch(DEFAULT_BASE_URL+'/v1/tokens',{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(8000)})
 assert.equal(resp.status,200)
 const {data}=await resp.json()
 const x=data.find(t=>t.asset_id===asset&&t.blockchain==='bsc')
 assert.ok(x&&x.decimals===18&&x.symbol==='USDC')
 Object.assign(r,{asset,chain,decimals:x.decimals,symbol:x.symbol,atomic42:42n*10n**18n===BigInt(amount_out)})
})
const reader=logTileReader(pin.log)
const trusted=await call('SDK nonce-bound witness signature verification',async r=>{
 const head=await fetchWitnessCheckpoint(DEFAULT_BASE_URL,pin.origin,pin.witnessKey)
 Object.assign(r,{size:String(head.size),root:Buffer.from(head.root).toString('hex'),origin:head.origin})
 return head
})
if(trusted){
 const before=report.reads.length
 let reads=0
 await check('Synthetic receipt with production witness and origin',false,{origin:pin.origin,trusted,readTile:async()=>{reads++;throw Error('Unexpected access')}})
 assert.equal(reads,0)
 report.noTileRequestForWrongOrigin=before===report.reads.length
}
await call('SDK public hash tile read',async r=>{
 const path='tile/0/000'
 const bytes=await reader(path)
 assert.ok(bytes?.length===8192)
 Object.assign(r,{path,length:bytes.length,sha256:hash(bytes)})
})
// Reconcile the signed tree head with public hash tiles, independent of receipt contents.
// A level-1 row covers one complete group of 256 leaves per 32-byte hash.
if(trusted)await call('Reconcile public hash tiles to the witnessed tree root',async r=>{
 const size=Number(trusted.size)
 if(size<256||size>65536)throw Error('Unsupported head size for this bounded probe')
 const complete=Math.floor(size/256),trailing=size%256
 r.paths=[]
 const fetchHashes=async(level,index,count)=>{
  const path='tile/'+level+'/'+String(index).padStart(3,'0')+(count===256?'':'.p/'+count)
  const row=await reader(path)
  r.paths.push({path,length:row?.length||0,sha256:row?hash(row):null})
  if(!row||row.length!==count*32)throw Error('Public partial tile unavailable')
  return Array.from({length:count},(_,i)=>row.subarray(32*i,32*i+32))
 }
 const upper=await fetchHashes(1,0,complete)
 const lower=trailing?await fetchHashes(0,complete,trailing):[]
 const combine=(left,right)=>createHash('sha256').update(Buffer.of(1)).update(left).update(right).digest()
 const tree=nodes=>{
  if(nodes.length===1)return nodes[0]
  const n=2**Math.floor(Math.log2(nodes.length-1))
  return combine(tree(nodes.slice(0,n)),tree(nodes.slice(n)))
 }
 if(lower.length)upper.push(tree(lower))
 const actual=Buffer.from(tree(upper))
 r.recomputed=actual.toString('hex')
 r.matchesWitness=actual.equals(trusted.root)
 assert.ok(r.matchesWitness)
})
report.completedAt=new Date().toISOString()
console.log(JSON.stringify(report,null,2))
if(process.argv.includes('--record'))writeFileSync('evidence/public-witness.json',JSON.stringify(report,null,2)+'\n')
if(report.reads.some(r=>!r.ok))process.exitCode=1
