import {verifyPaymentReceipt,ReceiptNotCoveredError,LogUnavailableError,ProofError,NoteError,type Receipt,type ExpectedPayment,type Checkpoint,type TileReader} from '@near-intents-agent-api/sdk'
export type Invoice={org:string;id:string;operation:string;recipient:string;asset:string;reference:string;chain:string;confidential:boolean;amount_out:string;max_amount_in:string}
export interface Trust {origin:string;trusted:Checkpoint;readTile:TileReader}
const result=(status:'verified'|'rejected'|'inconclusive',reason:string)=>({status,reason})
export async function check(invoice:Invoice,receipt:Receipt|null,trust:Trust){
 if(!receipt)return result('inconclusive','No receipt')
 if(!invoice.confidential||invoice.chain!=='bsc'||![invoice.amount_out,invoice.max_amount_in].every(x=>/^[1-9][0-9]*$/.test(x))||!invoice.reference||!invoice.operation)return result('rejected','Unsupported terms')
 const {recipient,asset,reference,amount_out,chain,confidential}=invoice
 const expect:ExpectedPayment={recipient,asset,reference,amount_out,chain,confidential}
 try {
  const payment=await verifyPaymentReceipt(receipt,{...trust,expect})
  if(payment.type!=='withdraw'||payment.correlationId!==invoice.operation||payment.amountOut!==amount_out||payment.maxAmountIn!==invoice.max_amount_in)return result('rejected','Wrong operation or amount')
  return result('verified','Inclusion and terms match')
 }catch(e){
  if(e instanceof ReceiptNotCoveredError||e instanceof LogUnavailableError)return result('inconclusive','Wait for log coverage')
  if(e instanceof ProofError||e instanceof NoteError)return result('rejected','Invalid proof or terms')
  return result('inconclusive','Check verifier settings')
 }
}
export const challenge=(invoice:Invoice)=>({domain:'invoice-handoff.local/v1',org:invoice.org,id:invoice.id,reference:invoice.reference,operation:invoice.operation,result:'verified',nonce:crypto.randomUUID(),until:Date.now()+60000})
type Challenge=ReturnType<typeof challenge>
const bytes=(v:Challenge)=>new TextEncoder().encode(JSON.stringify(v))
export async function acknowledge(key:CryptoKey,c:Challenge){return crypto.subtle.sign('Ed25519',key,bytes(c))}
export async function matches(key:CryptoKey,c:Challenge,sig:ArrayBuffer,invoice:Invoice){
 return c.domain==='invoice-handoff.local/v1'&&c.org===invoice.org&&c.id===invoice.id&&c.result==='verified'&&c.until>Date.now()&&c.operation===invoice.operation&&c.reference===invoice.reference&&await crypto.subtle.verify('Ed25519',key,sig,bytes(c))
}
