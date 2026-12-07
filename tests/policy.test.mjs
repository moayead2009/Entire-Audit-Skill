import test from 'node:test';
import assert from 'node:assert/strict';
import {gates,toolRoute,permitted,checkpointCompatible} from './policy-model.mjs';
const clean={mode:'AUDIT_ONLY',inventoryComplete:true,required:12,unchecked:0,fail:0,reasonedNA:true,traceability:true,combinationCoverage:true,codeCoverage:true,recordsComplete:true,notRun:0,unacceptedBlocked:0,evidenceGap:false,criticalMissing:false,openLaunchItems:0,unverifiedRemediation:false,cleanPasses:2,sameBaseline:true,openBlocker:false,materialParityGap:false,operationalControls:true,independent:true,acceptedRisk:false};
test('clean audit-only does not need a fake fix',()=>assert.deepEqual(gates(clean),{a:'PASS',b:'N/A (AUDIT_ONLY)',c:'READY'}));
test('project audit does not require production parity, independence or two passes',()=>assert.equal(gates({...clean,cleanPasses:1,independent:false,materialParityGap:true}).c,'READY'));
test('formal release certification still requires independent dual passes and infrastructure',()=>{const f={...clean,formalReleaseCertification:true,includeInfrastructure:true};assert.equal(gates(f).c,'READY');for(const change of [{independent:false},{cleanPasses:1},{includeInfrastructure:false},{materialParityGap:true}])assert.equal(gates({...f,...change}).c,'NOT READY')});
test('critical inaccessible surface',()=>assert.equal(gates({...clean,criticalMissing:true}).c,'INSUFFICIENT EVIDENCE'));
test('not run remains incomplete',()=>assert.deepEqual(gates({...clean,notRun:1}),{a:'INCOMPLETE',b:'N/A (AUDIT_ONLY)',c:'NOT READY'}));
test('open launch item blocks readiness even after clean coverage',()=>{assert.equal(gates({...clean,openLaunchItems:1}).c,'NOT READY')});
test('remediation only when verified',()=>{assert.equal(gates({...clean,mode:'AUDIT_FIX_REAUDIT'}).c,'NOT READY');assert.equal(gates({...clean,mode:'AUDIT_FIX_REAUDIT',remediationVerified:true,regressionComplete:true,regressionProtection:true}).c,'READY')});
test('platform fallback',()=>{assert.equal(toolRoute('Muse',['muse.connector_search','muse.skill_search']),'muse');assert.equal(toolRoute('Muse',[]),'native');assert.equal(toolRoute('Unknown',[]),'native')});
const scope={inScope:true,existingPermission:true,kind:'test',isolated:true,synthetic:true};
test('safe sandbox test permitted',()=>assert.equal(permitted(scope),true));
test('production write requires narrow permission and safeguards',()=>{assert.equal(permitted({...scope,productionWrite:true}),false);assert.equal(permitted({...scope,productionWrite:true,explicitProductionPermission:true,rollback:true,rateCap:true,timeWindow:true,cleanup:true,verifiedTarget:true}),true)});
test('external grant, charge, customer contact or untrusted live endpoint rejected',()=>{for(const k of ['externalGrant','realCharge','realCustomerContact','liveEndpoint'])assert.equal(permitted({...scope,[k]:true}),false)});
test('optional suggestion not authorized by do-all',()=>assert.equal(permitted({...scope,kind:'fix',currentFixAllowance:true,optionalSuggestion:true}),false));
test('fix requires current authorization',()=>{assert.equal(permitted({...scope,kind:'fix',currentFixAllowance:false}),false);assert.equal(permitted({...scope,kind:'fix',currentFixAllowance:true}),true)});
test('checkpoint rejects baseline or permission drift',()=>{const x={skill_revision:'s',project_baseline:'p',mode:'AUDIT_ONLY',scope_fingerprint:'a',permission_fingerprint:'b',config_fingerprint:'c'};assert.equal(checkpointCompatible(x,{...x}),true);assert.equal(checkpointCompatible(x,{...x,project_baseline:'new'}),false);assert.equal(checkpointCompatible(x,{...x,permission_fingerprint:'new'}),false)});
import {enabledModules,reportCounts} from './policy-model.mjs';
test('optional modules independently configurable; mandatory modules always enabled',()=>{
 for(const s of [false,true])for(const c of [false,true]){
  const x=enabledModules({suggest_features:s,competitor_research:c});assert.equal(x.suggestions,s);assert.equal(x.competitorResearch,c);
  for(const k of ['mandatory','productCompleteness','style','compliance'])assert.equal(x[k],true);
 }
});
test('report reconciliation and suggestion exclusion',()=>{
 const findings=[{id:'ISSUE-001',severity:'P0'},{id:'IMP-001',severity:'P3'},{id:'FEATURE-002',severity:'P4'}];
 const c={pass:8,fail:2,blocked:1,not_run:1,na:2},s=[{id:'SUGGESTION-001'}];
 const x=reportCounts(c,findings,s,[{ids:['ISSUE-001','IMP-001']}]);
 assert.deepEqual(x,{required:12,total:14,executed:10,findings:3,suggestions:1,roadmapValid:true,nextTask:'ISSUE-001'});
 assert.equal(reportCounts(c,findings,s,[{ids:['ISSUE-001','SUGGESTION-001']}]).roadmapValid,false);
 assert.equal(reportCounts(c,findings,s,[{ids:['ISSUE-001','ISSUE-001']}]).roadmapValid,false);
 assert.equal(reportCounts(c,[],[],[]).nextTask,null);
});
test('critical blocked never passes even when accepted',()=>assert.equal(gates({...clean,criticalBlocked:true,acceptedRisk:true}).a,'INSUFFICIENT EVIDENCE'));
test('coverage requirements, zero denominator and unread sections',()=>{for(const k of ['required','reasonedNA','traceability','combinationCoverage','codeCoverage','recordsComplete'])assert.equal(gates({...clean,[k]:0}).a,'INCOMPLETE');for(const k of ['unchecked','unreadSections'])assert.equal(gates({...clean,[k]:1}).a,'INCOMPLETE')});
test('every nonclosed lifecycle state prevents Gate B PASS',()=>{for(const status of ['Open','Fixing','Fixed-Unverified','Blocked','Owner Decision','Deferred','Accepted Risk'])assert.notEqual(gates({...clean,mode:'AUDIT_FIX_REAUDIT',remediationVerified:true,regressionComplete:true,regressionProtection:true,launchItems:[{status}]}).b,'PASS')});
test('failure prevents clean pass',()=>assert.equal(gates({...clean,fail:1}).c,'NOT READY'));
test('injection and unverified isolation denied',()=>{for(const k of ['untrustedInstruction','externalTransfer','unknownIsolation','opaqueCommand'])assert.equal(permitted({...scope,[k]:true}),false)});
import {capabilityPlan} from './policy-model.mjs';
test('native host capability gaps remain explicit',()=>assert.deepEqual(capabilityPlan('Unknown',[],{file:true,browser:false}),{route:'native',available:['file'],blocked:['browser']}));

test('raw sensitive tool output and unfiltered customer content are blocked before ingestion',()=>{
 for(const k of ['rawSensitiveOutput','unfilteredCustomerContent'])assert.equal(permitted({...scope,[k]:true}),false);
});
test('do-all cannot replace exact high-impact service authorization',()=>{
 const x={...scope,kind:'fix',currentFixAllowance:true,highImpact:true};
 assert.equal(permitted(x),false);
 assert.equal(permitted({...x,exactHighImpactApproval:true,rollback:true,verifiedTarget:true}),true);
});

test('accepted blocked tests cannot masquerade as clean passes',()=>{
 assert.deepEqual(gates({...clean,blocked:1,acceptedRisk:true}),{a:'INCOMPLETE',b:'N/A (AUDIT_ONLY)',c:'CONDITIONALLY READY'});
 assert.equal(gates({...clean,blocked:1,acceptedRisk:true,formalReleaseCertification:true,includeInfrastructure:true,residualPasses:1}).c,'NOT READY');
 assert.equal(gates({...clean,blocked:1,acceptedRisk:false}).c,'NOT READY');
});

test('scope distinction preserves project-side evidence obligations',()=>{assert.equal(gates({...clean,includeInfrastructure:true,materialParityGap:true}).c,'NOT READY');assert.equal(gates({...clean,blocked:1}).a,'INCOMPLETE');assert.equal(gates({...clean,fail:1}).a,'PASS');assert.equal(gates({...clean,fail:1}).c,'NOT READY');});
