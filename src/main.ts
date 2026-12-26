import './common.css'
import './style.css'
import {playback,elem} from './replay/player.ts'
import {demo} from './recipient/local.ts'
import measured from '../evidence/handoff.json'
import catalog from '../evidence/catalog.json'
const put=(s:string,v:string)=>elem('#'+s).textContent=v
const labels=['Ready','Reply lost','Grant replaced','Retry blocked','Verifying','Receipt checked','Settled in test','Settled in test']
const modeNames=['Ledger only','Withhold proof']
let mode=-1,checked=false,mismatch=false
const names=['[data-ledger]','[data-pending]']
let lastIndex=-1,lastFault=false
function render(i:number,fault:boolean){
 lastIndex=i;lastFault=fault
 if(mode>=0||fault)i=6
 const lockOnly=mode===0,pending=mode===1
 const evidence=i>=4&&!lockOnly&&!pending
 const done=evidence&&!fault&&checked&&i>=5
 const closed=i>=5&&done
 put('old',i<0?'Ready to pay':i<1?'Response lost':'Access ended')
 put('replacement',i<1?'On standby':i===1?'Same key, new scope':'Read-only recovery')
 elem('#grant2').classList.toggle('active',i>=1)
 put('calls',i<1?'—':String(measured.newCalls))
 put('lock',i<0?'Invoice reserved':i<1?'Status unknown':'Same invoice · Retry blocked')
 put('amt',evidence?'42 USDC':'—')
 put('ref',!evidence?'—':fault&&mismatch?'Mismatch':checked?'Matches A':'Checking')
 put('ack',done?'Signed locally':'None')
 put('stamp',lockOnly?'No receipt':pending?'Proof pending':fault&&mismatch?'Rejected':done?'Test verified':i<3?'Awaiting proof':'Checking')
 put('result',lockOnly?'A stays open · No proof':pending?'A stays open · Pending':fault?'A stays open · Wrong reference':i>=4&&!checked?'A · Verification pending':'A · '+labels[i+1])
 put('other',i>=6&&measured.other?'C · Same amount accepted for review':i<2?'Same invoice / Different grant':'Ledger alone · Still open')
 elem('article').className=closed?'done':fault?'error':''
 for(const [j,s] of names.entries()){
  const button=elem(s)
  button.textContent=mode===j?'Restore receipt':modeNames[j]
  button.setAttribute('aria-pressed',String(mode===j))
 }
}
playback([0,5,8,18,23,27,34],(index,fault)=>{mode=-1;render(index,fault)},'Replay the handoff')
names.forEach((selector,j)=>elem(selector).onclick=()=>{
 if(lastFault)elem('[data-fault]').click()
 if(elem('[data-run]').textContent==='Pause')elem('[data-run]').click()
 mode=mode===j?-1:j
 render(lastIndex,lastFault)
})
elem('[data-evidence]').addEventListener('click',()=>elem('#proof').innerHTML=`<h2>One payment, two checks</h2>
<p>Twenty workers tried to reserve one invoice across two grants. SQLite admitted one. After a simulated lost reply and restart the original payment stayed open.</p>
<table><tr><th>Local check</th><th>Result</th></tr>
<tr><td>New mock calls after rotation</td><td>${measured.newCalls}</td></tr>
<tr><td>SDK receipt with test checkpoint</td><td>${checked?'Verified':'Pending'}</td></tr>
<tr><td>Changed invoice reference</td><td>${mismatch?'Rejected':'Pending'}</td></tr>
<tr><td>Hosted withdrawal</td><td>Untested</td></tr></table>
<p>Only the recipient’s own terms are needed. A local two-entry test log and an ephemeral signing key stand in for hosted evidence and a real payee.</p>
<small>Agent SDK 0.9.8 · Local run ${measured.observed}<br>Catalog only · ${catalog.successes}/5 reads · p95 ${catalog.p95} ms · ${catalog.attempts[0].bscCount} BSC assets. Withdrawal support remains unverified.</small>`)
Promise.all([demo(),demo(true)]).then(([a,b])=>{
 checked=a.status==='verified'&&a.signed
 mismatch=b.status==='rejected'
 render(lastIndex,lastFault)
}).catch(()=>{checked=false;render(lastIndex,lastFault)})

import {auditExtension} from './recipient/witness.ts'
import extension from '../evidence/extension.json'
import sample from '../evidence/signed-head.json'
const verify=document.querySelector<HTMLButtonElement>('[data-verify-now]')!
const decision=elem('[data-verify-result]')
verify.onclick=async()=>{
 verify.disabled=true
 decision.textContent=''
 decision.removeAttribute('data-error')
 decision.dataset.state='checking'
 try {
  const report=await auditExtension(sample,extension.sample,extension.bridge)
  const format=(n:number)=>n.toLocaleString('en-US')
  decision.textContent=format(report.from)+' → '+format(report.to)+' · Prefix intact · Edited tile rejected · Test receipt rejected by public log rules.'
  decision.dataset.state='measured'
 } catch {
  decision.setAttribute('data-error','')
  decision.dataset.state='inconclusive'
  decision.textContent='Check incomplete. No withdrawal was verified.'
 } finally {verify.disabled=false}
}
