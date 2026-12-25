import {DEFAULT_BASE_URL} from '@near-intents-agent-api/sdk'
import {writeFileSync} from 'node:fs'
const attempts=[]
for(let i=0;i<5;i++){
 const observed=new Date().toISOString(),t=performance.now()
 try{
  const r=await fetch(DEFAULT_BASE_URL+'/v1/tokens',{redirect:'error',credentials:'omit',signal:AbortSignal.timeout(8000)})
  const body=await r.json()
  if(!r.ok||!Array.isArray(body.data))throw Error()
  const bsc=body.data.filter(x=>x.blockchain==='bsc')
  const tokens=bsc.filter(x=>x.symbol==='USDC'||x.symbol==='USDT').map(({asset_id,symbol,decimals,blockchain})=>({asset_id,symbol,decimals,blockchain}))
  attempts.push({observed,ms:Math.round(performance.now()-t),status:r.status,bscCount:bsc.length,tokens})
 }catch{attempts.push({observed,ms:Math.round(performance.now()-t),status:'unavailable'})}
 await new Promise(r=>setTimeout(r,600))
}
const ok=attempts.filter(x=>x.status===200).map(x=>x.ms).sort((a,b)=>a-b)
const out={scope:'Public metadata only. Withdrawal eligibility not established.',endpoint:DEFAULT_BASE_URL+'/v1/tokens',attempts,successes:ok.length,failures:attempts.length-ok.length,median:ok[Math.ceil(ok.length*.5)-1],p95:ok[Math.ceil(ok.length*.95)-1]}
console.log(out)
if(process.argv.includes('--record'))writeFileSync('evidence/catalog.json',JSON.stringify(out,null,2)+'\n')
