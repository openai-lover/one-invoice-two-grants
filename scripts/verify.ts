import {run} from './experiment.ts'
import {writeFileSync} from 'node:fs'
const event=await run()
const ok=event.accepted===1&&event.originalMockCalls===1&&event.newCalls===0&&event.afterRestart==='Unknown'&&event.closed&&event.other&&!event.extra&&!event.duplicate&&!event.altered&&event.wrongReference==='rejected'
console.log({status:ok?'verified':'rejected',event,hosted:{status:'inconclusive',reason:'No hosted payment receipt. The separate public witness check does not establish settlement.'}})
if(!ok)process.exitCode=1
else if(process.argv.includes('--record'))writeFileSync('evidence/handoff.json',JSON.stringify(event,null,2)+'\n')
