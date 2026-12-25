import {check,challenge,acknowledge,matches,type Trust} from './check.ts'
import invoice from '../../fixtures/invoice.json' with {type:'json'}
import log from '../../fixtures/isolated-log.json' with {type:'json'}
import raw from '../../fixtures/receipt.json' with {type:'json'}
import type {Receipt} from '@near-intents-agent-api/sdk'
if(raw.version!==1)throw Error('Unknown exercise')
export const receipt:Receipt={...raw,version:raw.version}
const decode=(s:string)=>Uint8Array.from(s.match(/../g)??[],x=>parseInt(x,16))
export const trust=():Trust=>({origin:log.origin,trusted:{origin:log.origin,root:decode(log.root),size:2n,extensions:[]},readTile:async path=>path==='tile/0/000.p/2'?decode(log.tile):null})
export async function demo(change=false){
 const v=change?{...invoice,reference:'training-invoice-c-92'}:invoice
 const pair=await crypto.subtle.generateKey({name:'Ed25519'},false,['sign','verify'])
 const c=challenge(v)
 const verdict=await check(v,receipt,trust())
 if(verdict.status!=='verified')return {...verdict,signed:false}
 const signature=await acknowledge(pair.privateKey,c)
 return {...verdict,signed:await matches(pair.publicKey,c,signature,v)}
}
