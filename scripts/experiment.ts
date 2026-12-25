import {randomBytes} from 'node:crypto'
import {Worker} from 'node:worker_threads'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {check,challenge,acknowledge} from '../src/recipient/check.ts'
import {trust,receipt} from '../src/recipient/local.ts'
import invoice from '../fixtures/invoice.json' with {type:'json'}
import {Ledger,seal,open} from '../src/server/ledger.ts'
export async function run(){
 const secret=randomBytes(32),dir=mkdtempSync(tmpdir()+'/handoff-'),path=dir+'/ledger.sqlite'
 const pair=await crypto.subtle.generateKey({name:'Ed25519'},false,['sign','verify'])
 const payee=Buffer.from(await crypto.subtle.exportKey('raw',pair.publicKey)).toString('base64')
 const terms=seal(invoice,payee,secret)
 let ledger=new Ledger(path)
 try{
  const results=await Promise.all(Array.from({length:20},(_,i)=>new Promise<boolean>((resolve,reject)=>{
   const w=new Worker(new URL('reserve-worker.ts',import.meta.url),{workerData:{path,authority:i%2?'G2':'G1',terms}})
   w.once('message',resolve);w.once('error',reject)
  })))
  const first=String(ledger.read('studio','A')?.authority),replacement=first==='G1'?'G2':'G1'
  if(!ledger.claim('studio','A',first))throw Error('Claim failed')
  ledger.record('studio','A','mock dispatch')
  ledger.close()
  ledger=new Ledger(path)
  const before=ledger.read('studio','A')
  if(!(before?.terms instanceof Uint8Array)||!open(before.terms,secret).key)throw Error('Lost request')
  const count=()=>Number(ledger.db.prepare("SELECT count(*) AS n FROM actions WHERE kind='mock dispatch'").get()?.n)
  const original=count()
  const extra=ledger.reserve('studio','A',replacement,terms)
  if(ledger.claim('studio','A',replacement))ledger.record('studio','A','mock dispatch')
  ledger.record('studio','A','lookup')
  const observation=[{id:invoice.operation,status:'PROVEN' as const}]
  const c=challenge(invoice)
  ledger.challenge('studio','A',c)
  const start=performance.now()
  const verified=await check(invoice,receipt,trust())
  if(verified.status!=='verified')throw Error('Receipt check failed')
  const sig=await acknowledge(pair.privateKey,c)
  const settle=()=>ledger.settle('studio','A',secret,observation,receipt,c,sig,trust())
  const altered=await ledger.settle('studio','A',secret,observation,receipt,c,new ArrayBuffer(64),trust())
  const closed=await settle(),elapsed=+(performance.now()-start).toFixed(3)
  const duplicate=await settle()
  const other=ledger.reserve('studio','C',replacement,seal({...invoice,id:'C',operation:'op_local_C',reference:'training-c-374'},payee,secret))
  const rejected=await check({...invoice,reference:'wrong'},receipt,trust())
  return {observed:new Date().toISOString(),scope:'Synthetic server and two-leaf log. No mainnet execution.',attempts:results.length,accepted:results.filter(Boolean).length,grants:2,originalMockCalls:original,afterRestart:before.state,newCalls:count()-original,other,extra,altered,closed,duplicate,wrongReference:rejected.status,verificationMs:elapsed,realCalls:0}
 }finally{ledger.close();rmSync(dir,{recursive:true,force:true})}
}
