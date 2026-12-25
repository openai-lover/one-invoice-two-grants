import {AgentApi,DEFAULT_BASE_URL,fetchWitnessCheckpoint,logTileReader,type Receipt} from '@near-intents-agent-api/sdk'
import {check,type Invoice} from '../recipient/check.ts'
// Only private, approved server-side lookups. No grant token or payment methods.
export async function lookup(apiKey:string,agentId:string,persistedKey:string){
 if(!apiKey||!agentId||!/^[a-zA-Z0-9._:-]{8,128}$/.test(persistedKey))throw Error('Stored lookup unavailable')
 const client=new AgentApi({apiKey,timeoutMs:10000})
 const {data,retired}=await client.lookupOperations(agentId,persistedKey)
 const results=[]
 for(const id of new Set(data.map(d=>d.correlation_id))){
  const current=await client.getStatus(id)
  const item=current.status==='SUCCESS'?await client.getReceipt(agentId,id):null
  if(item&&item.correlation_id!==id)throw Error('Attribution mismatch')
  results.push({id,status:current.status,item})
 }
 return {results,retired}
}
export async function liveCheck(invoice:Invoice,receipt:Receipt,config:{origin:string;witnessKey:string;log:string}){
 if(!config.origin||config.origin.endsWith('.invalid')||!config.witnessKey||new URL(config.log).protocol!=='https:')throw Error('Independent trust settings required')
 const trusted=await fetchWitnessCheckpoint(DEFAULT_BASE_URL,config.origin,config.witnessKey)
 return check(invoice,receipt,{origin:config.origin,trusted,readTile:logTileReader(config.log)})
}
