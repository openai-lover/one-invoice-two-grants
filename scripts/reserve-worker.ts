import {workerData,parentPort} from 'node:worker_threads'
import {Ledger} from '../src/server/ledger.ts'
const {path,authority,terms}=workerData
const ledger=new Ledger(path)
const accepted=ledger.reserve('studio','A',authority,terms)
ledger.close()
parentPort?.postMessage(accepted)
