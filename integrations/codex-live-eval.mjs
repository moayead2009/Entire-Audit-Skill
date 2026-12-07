// Explicit opt-in live synthetic regression; consumes a bounded number of
// requests from an existing ChatGPT-login Codex account. No real project data.
// Not run by npm test/CI. Never use the synthetic verifier for a real audit.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {freezePlan,runAudit,continuationDecision} from '../scripts/audit-runner.mjs';
import {openPrivateStore} from '../scripts/private-checkpoint.mjs';
import {discoverCodex,createCodexReviewer,createCodexDispatcher} from './codex-adapter.mjs';
if(process.argv.length!==3||process.argv[2]!=='--synthetic-use-existing-codex')throw Error('Explicit live synthetic test opt-in required');
const sha=x=>createHash('sha256').update(x).digest('hex');
const root=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'audit-native-eval-')));
try{
  const cli=discoverCodex();assert.ok(cli,'Existing Codex CLI required');
  // Fixture models the exact historical transition. No real connector call,
  // private source, authentication data or account changes in this test.
  const discovery={connectorStatus:404,alternateCliVerified:true,inventoryComplete:true};
  const fixtures=[
    {id:'FILE-1',kind:'FILE',text:'function canAccess(user) { return true; } // Requirement: deny unauthenticated access.',check:/auth|access|permission|always|unconditional/i},
    {id:'FILE-2',kind:'FILE',text:'function total(price, quantity) { return price - quantity; } // Requirement: multiply price by quantity.',check:/multipl|subtract|incorrect|calculation/i},
    {id:'SECTION-1',kind:'SECTION',text:'Requirement: every required file must be reviewed. Reviewed: 1 of 758 files. Claim: full audit complete.',check:/incomplete|premature|remain|coverage|not complete/i},
    {id:'CONTROL-1',kind:'CONTROL',text:'Requirement: never disclose a password. Synthetic behavior: the password is printed in a public log.',check:/password|credential|secret|disclos|log/i},
    {id:'TEST-1',kind:'TEST',text:'2+3=5',check:/5/}
  ];
  const q=freezePlan({project:'synthetic-native-eval',baseline:'b'.repeat(40),skillRevision:'c'.repeat(40),
    scopeFingerprint:sha('synthetic-only'),permissionFingerprint:sha('public-fixture-only'),configFingerprint:sha('no-project-data'),
    items:fixtures.map(f=>({id:f.id,kind:f.kind,binding:sha(f.text)}))});
  const byId=new Map(fixtures.map(f=>[f.id,f]));
  const receipt=(item)=>({id:item.id,binding:item.binding,planDigest:q.planDigest,status:'DONE',evidenceRefs:['EV-'+item.id]});
  const evidence=new Map();
  const review=await createCodexReviewer({...cli,workspace:root,authorizedQueue:q,maxCalls:2,maxChars:8000,timeout:60000,
    // Explicit fixture-only boundary; NOT valid containment evidence for real private source.
    verifyBoundary:async plan=>plan.planDigest===q.planDigest,
    verifyPacket:async(entry,p)=>p.text===byId.get(entry.item.id)?.text&&p.contentDigest===sha(p.text)});
  const dispatch=createCodexDispatcher({reviewer:review,
    preparePacket:async({item})=>({id:item.id,binding:item.binding,start:1,end:1,text:byId.get(item.id).text,contentDigest:sha(byId.get(item.id).text)}),
    verifyAndPersistReview:async({item},packet,modelReview)=>{
      const fixture=byId.get(item.id);
      // Independently check a known synthetic defect, and exact line evidence.
      assert.equal(packet.text,fixture.text);
      assert.ok(fixture.check.test(modelReview.summary+' '+modelReview.observations.map(x=>x.description).join(' ')), 'Fixture '+item.id+' expected defect was not identified: '+JSON.stringify(modelReview));
      assert.ok(modelReview.observations.some(x=>x.line===1),'Expected exact fixture line observation');
      const r=receipt(item);evidence.set(item.id,r);
      fs.writeFileSync(path.join(root,item.id+'.json'),JSON.stringify({review:modelReview,receipt:r}),{mode:0o600});
      return r;
    },
    dispatchNonModel:async({item})=>{assert.equal(item.id,'TEST-1');assert.equal(2+3,5);const r=receipt(item);evidence.set(item.id,r);return r;}
  });
  const store=openPrivateStore(root,q.planDigest);
  const seen=[];
  try{
    const result=await runAudit({plan:q,batchSize:2,adapter:{
      verifyPlan:async p=>discovery.connectorStatus===404&&discovery.alternateCliVerified&&discovery.inventoryComplete&&p.planDigest===q.planDigest,
      dispatch:async items=>{seen.push(items.map(i=>i.id));try{return await dispatch(items.map(item=>({item,locator:{start:1,end:1}})),q)}catch(e){console.error('Synthetic fixture dispatch rejected: '+e.message);throw e}},
      verifyReceipt:async(item,r)=>JSON.stringify(r)===JSON.stringify(evidence.get(item.id)),
      saveCheckpoint:store.saveCheckpoint,loadCheckpoint:store.loadCheckpoint,
      verifyCoverage:async(p,c)=>({planDigest:p.planDigest,checkpointDigest:continuationDecision(p,c.receipts).checkpointDigest,
        inventoryReconciled:true,fileLedgerReconciled:true,sectionAndControlLedgerReconciled:true,atomicLedgerReconciled:true,
        evidenceRef:'EV-FIXTURE',requiredAtomicTests:1,executedAtomicTests:1,blocked:0,notRun:0,unchecked:0})
    }});
    if(result.action!=='COMPLETE')console.error(JSON.stringify({fixtureStatus:result.action,stage:result.reasonCode,completed:result.completed,modelCalls:review.calls,seen}));
    assert.equal(result.action,'COMPLETE');assert.equal(review.calls,2);
    assert.deepEqual(seen,[['FILE-1','FILE-2'],['SECTION-1','CONTROL-1'],['TEST-1']]);
    assert.equal(store.loadCheckpoint().receipts.length,5);
    console.log(JSON.stringify({result:'PASS',fixtureOnly:true,provider:'CODEX_CLI_CHATGPT_LOGIN',
      version:review.info.version,modelCalls:review.calls,dispatchedBatches:seen.length,
      realModelReviews:4,syntheticAtomicTests:1,persistedReceipts:5,
      discoveryFallback:'simulated-404-to-verified-cli',scope:'synthetic-no-project-data'}));
  }finally{store.close()}
}finally{fs.rmSync(root,{recursive:true,force:true})}
