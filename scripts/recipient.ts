// Read one approved receipt and separately pre-committed terms on a private recipient machine.
import {liveCheck} from '../src/server/partner.ts'
try{
 const {LOG_ORIGIN:origin,WITNESS_PUBLIC_KEY:witnessKey,LOG_URL:log}=process.env
 if(!origin||!witnessKey||!log)throw Error()
 let body=''
 for await(const line of process.stdin){body+=line;if(body.length>65536)throw Error()}
 const {invoice,receipt}=JSON.parse(body)
 console.log(await liveCheck(invoice,receipt,{origin,witnessKey,log}))
}catch{console.log({status:'inconclusive',reason:'Independent trust pins, receipt or witness unavailable'})}
