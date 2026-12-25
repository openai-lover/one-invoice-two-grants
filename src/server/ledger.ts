import {DatabaseSync} from 'node:sqlite'
import {randomUUID,createCipheriv,createDecipheriv,randomBytes} from 'node:crypto'
import {check,matches,type Invoice,type Trust,type challenge} from '../recipient/check.ts'
import type {Receipt} from '@near-intents-agent-api/sdk'
interface Locked {invoice:Invoice;payee:string;request:string;key:string}
export function seal(invoice:Invoice,payee:string,key:Buffer){
 const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv)
 const {asset,recipient,reference,chain,confidential,amount_out,max_amount_in}=invoice
 const data:Locked={invoice,payee,key:randomUUID(),request:JSON.stringify({asset,recipient,reference,chain,confidential,amount_out,max_amount_in})}
 const ciphertext=Buffer.concat([cipher.update(JSON.stringify(data)),cipher.final()])
 return Buffer.concat([iv,cipher.getAuthTag(),ciphertext])
}
export function open(row:Uint8Array,key:Buffer):Locked{
 const cipher=createDecipheriv('aes-256-gcm',key,row.slice(0,12))
 cipher.setAuthTag(row.slice(12,28))
 return JSON.parse(Buffer.concat([cipher.update(row.slice(28)),cipher.final()]).toString())
}
export type Observed={id:string;status:'PROVEN'|'PENDING'|'UNLOGGED'|'UNCERTAIN'|'UNKNOWN'|'RETIRED'|'INVALID'}
export function classify(rows:Observed[]){
 const proven=new Set(rows.filter(r=>r.status==='PROVEN').map(r=>r.id))
 if(proven.size>1)return 'Overpayment'
 if(rows.some(r=>['INVALID','RETIRED','UNLOGGED'].includes(r.status)))return 'Review'
 if(!rows.length||rows.some(r=>r.status!=='PROVEN'))return 'Unknown'
 return 'Verifying'
}
export class Ledger{
 db:DatabaseSync
 constructor(file:string){
 this.db=new DatabaseSync(file)
 this.db.exec(`PRAGMA busy_timeout=15000;
 CREATE TABLE IF NOT EXISTS invoice(org TEXT,id TEXT,terms BLOB NOT NULL,PRIMARY KEY(org,id));
 CREATE TABLE IF NOT EXISTS attempt(org TEXT,id TEXT,authority TEXT,state TEXT,nonce TEXT,until INTEGER,PRIMARY KEY(org,id),FOREIGN KEY(org,id) REFERENCES invoice(org,id));
 CREATE TABLE IF NOT EXISTS receipt_match(operation TEXT PRIMARY KEY,org TEXT,id TEXT,processed INTEGER,UNIQUE(org,id));
 CREATE TABLE IF NOT EXISTS actions(org TEXT,id TEXT,kind TEXT,at INTEGER);
 `)
 }
 reserve(org:string,id:string,authority:string,terms:Uint8Array){
  this.db.exec('BEGIN IMMEDIATE')
  try{
   const r=this.db.prepare('INSERT OR IGNORE INTO invoice VALUES(?,?,?)').run(org,id,terms)
   if(r.changes===1)this.db.prepare("INSERT INTO attempt VALUES(?,?,?,'Reserved',NULL,NULL)").run(org,id,authority)
   this.db.exec('COMMIT')
   return r.changes===1
  }catch(e){this.db.exec('ROLLBACK');throw e}
 }
 claim(org:string,id:string,authority:string){
  return this.db.prepare("UPDATE attempt SET state='Unknown' WHERE org=? AND id=? AND authority=? AND state='Reserved'").run(org,id,authority).changes===1
 }
 record(org:string,id:string,kind:'mock dispatch'|'lookup'){
  this.db.prepare('INSERT INTO actions VALUES(?,?,?,?)').run(org,id,kind,Date.now())
 }
 read(org:string,id:string){
  return this.db.prepare('SELECT * FROM attempt JOIN invoice USING(org,id) WHERE org=? AND id=?').get(org,id)
 }
 challenge(org:string,id:string,c:ReturnType<typeof challenge>){
  return this.db.prepare("UPDATE attempt SET nonce=?,until=?,state='Verifying' WHERE org=? AND id=? AND state='Unknown'").run(c.nonce,c.until,org,id).changes===1
 }
 async settle(org:string,id:string,secret:Buffer,observed:Observed[],receipt:Receipt,c:ReturnType<typeof challenge>,signature:ArrayBuffer,trust:Trust){
  const row=this.read(org,id)
  if(!(row?.terms instanceof Uint8Array)||row.state!=='Verifying'||c.nonce!==row.nonce||c.until!==row.until||classify(observed)!=='Verifying')return false
  const {invoice,payee}=open(row.terms,secret)
  if(invoice.org!==org||invoice.id!==id||invoice.operation!==observed[0].id)return false
  const pub=await crypto.subtle.importKey('raw',Uint8Array.from(Buffer.from(payee,'base64')),'Ed25519',false,['verify'])
  if((await check(invoice,receipt,trust)).status!=='verified'||!await matches(pub,c,signature,invoice))return false
  this.db.exec('BEGIN IMMEDIATE')
  try{
   const inserted=this.db.prepare('INSERT OR IGNORE INTO receipt_match VALUES(?,?,?,?)').run(invoice.operation,org,id,Date.now())
   const changed=this.db.prepare("UPDATE attempt SET state='Settled',nonce=NULL WHERE org=? AND id=? AND state='Verifying' AND nonce=? AND until>?").run(org,id,c.nonce,Date.now())
   const ok=inserted.changes===1&&changed.changes===1
   this.db.exec(ok?'COMMIT':'ROLLBACK')
   return ok
  }catch(e){this.db.exec('ROLLBACK');throw e}
 }
 close(){this.db.close()}
}
