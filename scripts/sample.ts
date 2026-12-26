// Public infrastructure only. The receipt test runs locally after collection.
import {DEFAULT_BASE_URL,fetchWitnessCheckpoint,logTileReader} from '@near-intents-agent-api/sdk'
import {strict as assert} from 'node:assert'
import {randomBytes} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {key,base,origin,signedHead,compare} from '../src/recipient/witness.ts'

assert.equal(DEFAULT_BASE_URL,'https://api.agentsonintents.com')
const nonce=randomBytes(32).toString('hex')
const [response,head]=await Promise.all([
  fetch(DEFAULT_BASE_URL+'/tee/witness?nonce='+nonce,{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(10000)}),
  fetchWitnessCheckpoint(DEFAULT_BASE_URL,origin,key)
])
assert(response.ok)
const {payload,signature}=await response.json()
const sample={observedUTC:new Date().toISOString(),nonce,payload,signature,upper:'',tail:''}
const {root,size}=await signedHead(sample)
assert.equal(BigInt(size),head.size,'Heads advanced during collection. Retry.')
assert.deepEqual(Buffer.from(root),Buffer.from(head.root))
const whole=Math.floor(size/256),rest=size%256
const get=logTileReader(base)
async function tile(level:number,offset:number,length:number){
 if(length===0)return ''
 const path='tile/'+level+'/'+String(offset).padStart(3,'0')+(length<256?'.p/'+length:'')
 const data=await get(path)
 assert(data&&data.length===length*32)
 return Buffer.from(data).toString('base64')
}
;[sample.upper,sample.tail]=await Promise.all([tile(1,0,whole),tile(0,whole,rest)])
console.log(sample.observedUTC,await compare(sample))
if(process.argv.includes('--record'))writeFileSync('evidence/signed-head.json',JSON.stringify(sample,null,2)+'\n')

if(process.argv.includes('--extension')){
 const previous=JSON.parse(readFileSync('evidence/signed-head.json','utf8'))
 const before=await signedHead(previous)
 const edge=Math.floor(before.size/256)
 assert(whole>edge&&before.size%256!==0)
 const bridge=await tile(0,edge,256)
 const {extend}=await import('../src/recipient/witness.ts')
 console.log(await extend(previous,sample,bridge))
 if(process.argv.includes('--save-extension'))writeFileSync('evidence/extension.json',JSON.stringify({sample,bridge},null,2)+'\n')
}
