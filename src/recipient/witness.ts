import invoice from '../../fixtures/invoice.json' with {type:'json'}
import {check, type Trust} from './check.ts'
import {receipt, demo} from './local.ts'

export const origin = 'api.agentsonintents.com/log'
export const key = '598165a18b588f504e159c0e2573d73983ae22bf15cf80d36902276d63a11101'
export const base = 'https://log.agentsonintents.com/'
export interface Sample {
  observedUTC:string; nonce:string; payload:string; signature:string
  upper:string; tail:string
}
const decode = (s:string) => Uint8Array.from(atob(s), x=>x.charCodeAt(0))
const bytes = (s:string) => new TextEncoder().encode(s)
export async function signedHead({payload,signature,nonce}: Pick<Sample,'payload'|'signature'|'nonce'>){
  const pub = await crypto.subtle.importKey('raw',Uint8Array.from(key.match(/../g)!,x=>parseInt(x,16)),'Ed25519',false,['verify'])
  const message = bytes('naa-checkpoint-witness/v1/response\n'+payload)
  if(!await crypto.subtle.verify('Ed25519',pub,decode(signature),message))throw Error('Invalid witness signature')
  const body=JSON.parse(payload)
  if(!/^[a-f0-9]{64}$/.test(nonce)||body.nonce!==nonce)throw Error('Invalid nonce')
  const [who,n,b64,...extra]=body.checkpoint.split('\n')
  if(who!==origin||extra.length!==1||extra[0]!==''||!/^[1-9]\d*$/.test(n))throw Error('Unexpected log')
  const size=Number(n), root=decode(b64)
  if(size<256||size>65536||root.length!==32)throw Error('Unsupported checkpoint')
  return {size,root}
}

async function combine(nodes:Uint8Array[]):Promise<Uint8Array>{
  if(nodes.length===1)return nodes[0]
  const split=2**Math.floor(Math.log2(nodes.length-1))
  const [a,b]=await Promise.all([combine(nodes.slice(0,split)),combine(nodes.slice(split))])
  const input=new Uint8Array(65)
  input[0]=1
  input.set(a,1)
  input.set(b,33)
  return new Uint8Array(await crypto.subtle.digest('SHA-256',input))
}
function hashes(data:string,count:number){
  const row=decode(data)
  if(row.length!==32*count)throw Error('Incomplete public hashes')
  return Array.from({length:count},(_,i)=>row.slice(i*32,i*32+32))
}

export async function inspect(sample:Sample){
  const {size,root}=await signedHead(sample)
  const top:Uint8Array[]=hashes(sample.upper,Math.floor(size/256))
  const rest=hashes(sample.tail,size%256)
  if(rest.length)top.push(await combine(rest))
  const rebuilt=await combine(top)
  if(!root.every((b,i)=>b===rebuilt[i]))throw Error('Witness and public tiles disagree')
  return {origin,size:BigInt(size),root,extensions:[]}
}

export async function compare(sample:Sample){
  const trusted=await inspect(sample)
  let tileCalls=0
  const trust:Trust={origin,trusted,readTile:async()=>{tileCalls++;return null}}
  const [local,wrong,external]=await Promise.all([demo(),demo(true),check(invoice,receipt,trust)])
  if(!local.signed||local.status!=='verified'||wrong.status!=='rejected'||external.status!=='rejected'||tileCalls)
    throw Error('Receipt controls did not match')
  return {size:Number(trusted.size),signedTest:local.signed,wrongReference:wrong.status,
    publicOrigin:external.status, tileCalls}
}
