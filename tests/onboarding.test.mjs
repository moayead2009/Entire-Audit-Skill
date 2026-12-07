import test from 'node:test';
import assert from 'node:assert/strict';
import {startOnboarding,selectProject,presentMethods,selectMethod,offerRecovery,approveRecovery,changeProject,mayExecute,requestHistorySearch,returnHistoryCandidates,verifyRememberedProject,proposeAccessSetup,approveAccessSetup,declineAccessSetup,nextAccessAction,recordAccessOutcome,reviewRecoveryAlternatives,mayReportTerminalBlocked} from '../scripts/onboarding.mjs';
const verified=id=>({id,verified:true});
const projects=[verified('store'),verified('portal'),{id:'unverified',verified:false}];
// Synthetic evidence records exercise the reference model only.
const probe=(id,project='store',round='round-1',outcome='VERIFIED',coverage=[id])=>({
  id,project,round,outcome,toolPath:id,resource:'selected-resource',environment:'fixture',
  observedAt:'2026-12-05T00:00:00Z',evidenceIds:['EV-ACCESS'],securityEvidenceIds:['EV-BOUNDARY'],
  allowedOperations:['read'],coverage,sourceBound:coverage.includes('source'),
  ...(coverage.includes('source')?{sourceBinding:{candidate:'authority',revision:'a'.repeat(40),tree:'b'.repeat(40)}}:{})
});
const discovery=(probes,routes=probes.map(row=>({id:row.id,components:[row.id]})),round='round-1')=>({
  round,complete:true,candidateIds:probes.map(row=>row.id),probes,routes,
  sourceDiscovery:probes.some(row=>row.sourceBound)?{project:probes[0]?.project??'store',round,intent:'current',identity:'repo',ref:'main',candidateIds:['authority'],probes:[{id:'authority',kind:'authority',outcome:'VERIFIED',project:probes[0]?.project??'store',round,evidenceRef:'EV-SOURCE',identity:'repo',ref:'main',revision:'a'.repeat(40),tree:'b'.repeat(40)}]}:{project:probes[0]?.project??'store',round,intent:'non-source',candidateIds:[],probes:[],nonSourceEvidenceRef:'EV-NON-SOURCE'}
});
const methods={...discovery([probe('native'),probe('connector')]),requiresOwnerDecision:true};
const selected=(includeInfrastructure=false)=>selectProject(startOnboarding({projects,includeInfrastructure}),'store');
const choose=()=>selectMethod(presentMethods(selected(),'store',methods),'native','round-1');
test('bare link presents only verified projects, never auto-selects a project or method',()=>{
  const s=startOnboarding({projects});
  assert.equal(s.phase,'PROJECT');assert.deepEqual(s.projectChoices,['store','portal']);
  assert.equal(s.project,null);assert.equal(mayExecute(s),false);
  assert.throws(()=>presentMethods(s,'store',methods));assert.throws(()=>selectProject(s,'unverified'));
});
test('single visible project still requires selection; zero results do not invent projects',()=>{
  const single=startOnboarding({projects:[verified('store')]});
  assert.equal(single.phase,'PROJECT');assert.equal(single.project,null);
  const empty=startOnboarding({projects:[]});
  assert.deepEqual(empty.projectChoices,[]);assert.throws(()=>selectProject(empty,'store'));
});
test('duplicate verified identities are rejected until discovery is reconciled',()=>{
  assert.throws(()=>startOnboarding({projects:[verified('store'),verified('store')]}));
});
test('explicit verified target avoids redundant project question, not method question',()=>{
  const s=startOnboarding({projects,explicitTarget:'portal'});
  assert.equal(s.phase,'METHOD_DISCOVERY');assert.equal(s.project,'portal');assert.equal(mayExecute(s),false);
  assert.throws(()=>startOnboarding({projects,explicitTarget:'unverified'}));
});
test('method list is scoped to chosen project; one verified method starts automatically',()=>{
  const s=selected();assert.throws(()=>presentMethods(s,'portal',methods));
  const m=presentMethods(s,'store',discovery([probe('native')]));
  assert.equal(m.phase,'EXECUTION');assert.equal(m.method,'native');assert.equal(mayExecute(m),true);
  assert.throws(()=>selectMethod(m,'connector','round-1'));
  assert.equal(offerRecovery(m).portable,false);
});
test('no viable method leaves audit blocked at mandatory method selection',()=>{
  const m=presentMethods(selected(),'store',discovery([]));
  assert.equal(m.phase,'METHOD_BLOCKED');assert.deepEqual(m.methodChoices,[]);assert.equal(mayExecute(m),false);
  assert.throws(()=>selectMethod(m,'native','round-1'));
});
test('no portability question is required before execution',()=>{
  const s=choose();assert.equal(s.phase,'EXECUTION');assert.equal(mayExecute(s),true);
  const running=offerRecovery(s);assert.equal(mayExecute(running),true);assert.equal(running.portable,false);
  assert.equal(running.recoveryPending,false);
});
test('portable opt-in does not authorize transfer; exact separate approval required',()=>{
  const s=offerRecovery(choose(),true);assert.equal(mayExecute(s),true);assert.equal(s.portable,false);
  assert.equal(s.recoveryPending,true);assert.throws(()=>approveRecovery(s,false));
  assert.equal(approveRecovery(s,true).portable,true);
  assert.throws(()=>approveRecovery(offerRecovery(choose()),true));
});
test('changing project resets method and portability instead of reusing another project session',()=>{
  const s=approveRecovery(offerRecovery(choose(),true),true);
  const next=changeProject(s,projects);
  assert.equal(next.phase,'PROJECT');assert.equal(next.project,null);assert.equal(next.method,null);
  assert.equal(next.portable,false);assert.equal(mayExecute(next),false);
});

test('history search is not automatic and requires an explicit session opt-in',()=>{
  const state=startOnboarding({projects});
  assert.equal(state.historyOptIn,false);
  assert.throws(()=>requestHistorySearch(state));
  assert.throws(()=>returnHistoryCandidates(state,[{id:'prior',grounded:true}]));
  assert.throws(()=>requestHistorySearch(selected(),true));
});
test('history results append grounded candidates and never auto-select or authorize methods',()=>{
  const state=startOnboarding({projects});
  const search=requestHistorySearch(state,true);
  assert.equal(search.phase,'HISTORY_DISCOVERY');
  assert.equal(mayExecute(search),false);
  assert.throws(()=>selectProject(search,'store'));
  const listed=returnHistoryCandidates(search,[{id:'store',grounded:true},{id:'prior',grounded:true}]);
  assert.equal(listed.phase,'PROJECT');assert.equal(listed.project,null);
  assert.deepEqual(listed.projectChoices,['store','portal']);assert.deepEqual(listed.rememberedChoices,['prior']);
  assert.equal(listed.historyOptIn,false);
  assert.throws(()=>presentMethods(listed,'prior',methods));
});
test('remembered project requires separately verified identity before capability discovery',()=>{
  const state=returnHistoryCandidates(requestHistorySearch(startOnboarding({projects}),true),[{id:'prior',grounded:true}]);
  const candidate=selectProject(state,'prior');
  assert.equal(candidate.phase,'VERIFY_PROJECT');assert.equal(mayExecute(candidate),false);
  assert.throws(()=>presentMethods(candidate,'prior',methods));
  assert.throws(()=>verifyRememberedProject(candidate,'store',true));
  assert.throws(()=>verifyRememberedProject(candidate,'prior'));
  const verified=verifyRememberedProject(candidate,'prior',true);
  const method=presentMethods(verified,'prior',discovery([probe('native','prior')]));
  assert.equal(mayExecute(method),true);
  assert.equal(method.method,'native');
});
test('empty or invalid history results fail safely without changing registry choices',()=>{
  const search=requestHistorySearch(startOnboarding({projects}),true);
  assert.throws(()=>returnHistoryCandidates(search,[{id:'invented',grounded:false}]));
  assert.throws(()=>returnHistoryCandidates(search,[{id:'prior',grounded:true},{id:'prior',grounded:true}]));
  const empty=returnHistoryCandidates(search,[]);
  assert.deepEqual(empty.projectChoices,['store','portal']);assert.deepEqual(empty.rememberedChoices,[]);
  assert.equal(empty.phase,'PROJECT');assert.equal(empty.historyOptIn,false);
});

test('generic connected or online status cannot establish a verified route',()=>{
  assert.throws(()=>presentMethods(selected(),'store',[{id:'online',verified:true}]));
  const row=probe('device');delete row.securityEvidenceIds;
  assert.throws(()=>presentMethods(selected(),'store',discovery([row])));
  const m=presentMethods(selected(),'store',discovery([probe('device','store','round-1','UNVERIFIED')]));
  assert.deepEqual(m.methodChoices,[]);assert.equal(m.phase,'METHOD_BLOCKED');
  assert.throws(()=>selectMethod(m,'device','round-1'));assert.throws(()=>offerRecovery(m));
});
test('incomplete, wrong-project, wrong-round and missing candidate probes cannot produce a menu',()=>{
  for(const d of [
    {...methods,complete:false},
    {...methods,candidateIds:[...methods.candidateIds,'missing']},
    discovery([probe('native','other')]),
    discovery([probe('native','store','old-round')]),
    discovery([{...probe('native'),evidenceIds:[]}])
  ]) assert.throws(()=>presentMethods(selected(),'store',d));
});
test('combined routes require every component verified; coverage is only the verified union',()=>{
  const d=discovery([
    probe('route-a','store','round-1','VERIFIED',['source','ci']),
    probe('route-b','store','round-1','VERIFIED',['ci','public-ui']),
    probe('route-c','store','round-1','BLOCKED',['local-test']),
    probe('route-d','store','round-1','NEEDS_APPROVAL',['database'])
  ],[
    {id:'a',components:['route-a']},{id:'b',components:['route-b']},
    {id:'combined-safe',components:['route-a','route-b'],coverage:['invented']},
    {id:'combined-unsafe',components:['route-a','route-c','route-d']},
    {id:'unknown',components:['route-a','not-discovered']}
  ]);
  const menu=presentMethods(selected(),'store',d);
  assert.deepEqual(menu.methodChoices,['a','b','combined-safe']);
  assert.deepEqual(menu.unavailableRoutes,['combined-unsafe','unknown']);
  assert.deepEqual(menu.verifiedRoutes[2].coverage,['source','ci','public-ui']);
  assert.throws(()=>selectMethod(menu,'combined-unsafe','round-1'));
  assert.equal(mayExecute(menu),true);assert.equal(menu.method,'combined-safe');
});
test('new discovery round invalidates unavailable routes and stale selection replies',()=>{
  const first=presentMethods(selected(),'store',methods);
  assert.throws(()=>presentMethods(first,'store',methods));
  const second=presentMethods(first,'store',discovery([
    probe('native','store','round-2','BLOCKED'),
    probe('alternative','store','round-2','VERIFIED')
  ],undefined,'round-2'));
  assert.deepEqual(second.methodChoices,['alternative']);
  assert.throws(()=>selectMethod(second,'native','round-2'));
  assert.throws(()=>selectMethod(second,'alternative','round-1'));
  assert.equal(mayExecute(second),true);assert.equal(second.method,'alternative');
});
test('a new verified alternative can recover a blocked discovery without a generic tool choice',()=>{
  const blocked=presentMethods(selected(),'store',discovery([probe('direct','store','round-1','BLOCKED')]));
  const next=presentMethods(blocked,'store',discovery([probe('different-native-tool','store','round-2')],undefined,'round-2'));
  assert.deepEqual(next.methodChoices,['different-native-tool']);
  assert.equal(mayExecute(next),true);
});

const recoveryMenu=()=>presentMethods(selected(),'store',discovery([
  probe('public','store','round-1','VERIFIED'),
  probe('private','store','round-1','BLOCKED')
]));
const setupPlan=()=>({id:'plan-1',project:'store',round:'round-1',actions:[
  {id:'setup-a',capability:'private',descriptionRef:'desc-a',targetRef:'target-a',reviewRef:'review-a',dependsOn:[]},
  {id:'setup-b',capability:'private',descriptionRef:'desc-b',targetRef:'target-a',reviewRef:'review-b',dependsOn:['setup-a']}
]});
test('access proposal is bound to current project and discovery round; no implicit approval',()=>{
  const menu=recoveryMenu();
  assert.throws(()=>proposeAccessSetup(menu,{...setupPlan(),project:'other'}));
  assert.throws(()=>proposeAccessSetup(menu,{...setupPlan(),round:'old'}));
  const plan=setupPlan();const pending=proposeAccessSetup(menu,plan);
  plan.actions[0].targetRef='changed';
  assert.equal(pending.accessPlan.actions[0].targetRef,'target-a');
  assert.throws(()=>approveAccessSetup(pending,'plan-1',['setup-a']));
  assert.throws(()=>approveAccessSetup(pending,'other-plan',['setup-a'],true));
  assert.throws(()=>selectMethod(pending,'public','round-1'));
  assert.throws(()=>nextAccessAction(pending));
  assert.equal(mayExecute(pending),false);
});
test('declining preserves verified choices and cancelling stops onboarding',()=>{
  const pending=proposeAccessSetup(recoveryMenu(),setupPlan());
  const declined=declineAccessSetup(pending);
  assert.equal(declined.phase,'EXECUTION');
  assert.equal(declined.method,'public');
  assert.equal(declineAccessSetup(pending,true).phase,'CANCELLED');
});
test('only explicitly approved actions execute in dependency order',()=>{
  const pending=proposeAccessSetup(recoveryMenu(),setupPlan());
  assert.throws(()=>approveAccessSetup(pending,'plan-1',['setup-b'],true));
  assert.throws(()=>approveAccessSetup(pending,'plan-1',['setup-a','unknown'],true));
  const first=nextAccessAction(approveAccessSetup(pending,'plan-1',['setup-b','setup-a'],true));
  assert.equal(first.activeAccessAction,'setup-a');
  assert.throws(()=>recordAccessOutcome(first,'setup-b','COMPLETED','evidence'));
  const second=nextAccessAction(recordAccessOutcome(first,'setup-a','COMPLETED','evidence'));
  assert.equal(second.activeAccessAction,'setup-b');
  assert.equal(mayExecute(second),false);
});
test('setup success forces fresh verified discovery before automatic execution',()=>{
  const pending=proposeAccessSetup(recoveryMenu(),setupPlan());
  const first=nextAccessAction(approveAccessSetup(pending,'plan-1',['setup-a'],true));
  const result=recordAccessOutcome(first,'setup-a','COMPLETED','evidence');
  assert.equal(result.phase,'METHOD_DISCOVERY');
  assert.deepEqual(result.methodChoices,[]);
  assert.throws(()=>selectMethod(result,'public','round-1'));
  assert.throws(()=>presentMethods(result,'store',methods));
  const menu=presentMethods(result,'store',discovery([probe('private','store','round-2')],undefined,'round-2'));
  assert.equal(menu.phase,'EXECUTION');
  assert.equal(mayExecute(menu),true);
});
test('setup failure skips dependent actions and requires a fresh discovery round',()=>{
  const pending=proposeAccessSetup(recoveryMenu(),setupPlan());
  const first=nextAccessAction(approveAccessSetup(pending,'plan-1',['setup-a','setup-b'],true));
  const result=recordAccessOutcome(first,'setup-a','FAILED','evidence');
  assert.equal(result.phase,'METHOD_DISCOVERY');
  assert.equal(result.accessResults.length,2);
  assert.deepEqual(result.accessResults[1],{id:"setup-b",outcome:"NOT_RUN",evidenceRef:"evidence",blockedBy:"setup-a"});
  assert.throws(()=>nextAccessAction(result));
  assert.throws(()=>offerRecovery(result));
});

test('failed setup branch does not stop an independent approved branch',()=>{
  const plan=setupPlan();
  plan.actions.push({id:'setup-c',capability:'private',descriptionRef:'desc-c',targetRef:'target-c',reviewRef:'review-c',dependsOn:[]});
  const first=nextAccessAction(approveAccessSetup(proposeAccessSetup(recoveryMenu(),plan),'plan-1',['setup-a','setup-b','setup-c'],true));
  const result=recordAccessOutcome(first,'setup-a','FAILED','evidence');
  assert.equal(result.phase,'ACCESS_SETUP');
  assert.equal(result.accessResults[1].outcome,'NOT_RUN');
  const independent=nextAccessAction(result);
  assert.equal(independent.activeAccessAction,'setup-c');
  assert.equal(recordAccessOutcome(independent,'setup-c','COMPLETED','evidence2').phase,'METHOD_DISCOVERY');
});
test('shared safety failure and cancellation stop independent setup work',()=>{
  const plan=setupPlan();plan.actions[1].dependsOn=[];
  const first=nextAccessAction(approveAccessSetup(proposeAccessSetup(recoveryMenu(),plan),'plan-1',['setup-a','setup-b'],true));
  const unsafe=recordAccessOutcome(first,'setup-a','FAILED','evidence',{sharedBoundaryFailure:true});
  assert.equal(unsafe.phase,'METHOD_DISCOVERY');assert.equal(unsafe.accessResults[1].outcome,'NOT_RUN');
  const cancelled=recordAccessOutcome(first,'setup-a','CANCELLED','evidence');
  assert.equal(cancelled.phase,'CANCELLED');assert.equal(mayExecute(cancelled),false);
});
test('terminal blocker requires every unavailable capability to be reconciled in the current round',()=>{
  const blocked=presentMethods(selected(),'store',discovery([probe('direct','store','round-1','BLOCKED'),probe('alternate','store','round-1','UNVERIFIED')]));
  const row=(capability,disposition)=>({capability,disposition,project:'store',round:'round-1',evidenceRef:'probe-evidence',reasonRef:'reason'});
  assert.equal(mayReportTerminalBlocked(blocked),false);
  assert.throws(()=>reviewRecoveryAlternatives(blocked,[row('direct','EXHAUSTED')]));
  assert.throws(()=>reviewRecoveryAlternatives(blocked,[row('direct','EXHAUSTED'),row('alternate','OWNER_ACTION_REQUIRED')]));
  const actionable=reviewRecoveryAlternatives(blocked,[row('direct','EXHAUSTED'),{...row('alternate','PROPOSAL_REQUIRED'),actionRef:'plan',actorRef:'agent',verificationRef:'verify'}]);
  assert.equal(mayReportTerminalBlocked(actionable),false);
  const owner=reviewRecoveryAlternatives(blocked,[row('direct','EXHAUSTED'),{...row('alternate','OWNER_ACTION_REQUIRED'),actionRef:'grant',actorRef:'admin',verificationRef:'verify'}]);
  assert.equal(mayReportTerminalBlocked(owner),false);
  const exhausted=reviewRecoveryAlternatives(blocked,[row('direct','EXHAUSTED'),row('alternate','DECLINED')]);
  assert.equal(mayReportTerminalBlocked(exhausted),true);
  assert.equal(mayExecute(exhausted),false);
  const fresh=presentMethods(exhausted,'store',discovery([probe('direct','store','round-2','BLOCKED')],undefined,'round-2'));
  assert.equal(mayReportTerminalBlocked(fresh),false);
});
test('current source gate rejects a stale or unbound source route and prevents stale setup approval',()=>{
 const current=probe('source-route','store','round-1','VERIFIED',['source']);
 const good=discovery([current]);
 assert.equal(presentMethods(selected(),'store',good).sourceDecision.status,'FETCH_PINNED_AUTHORITY');
 assert.throws(()=>presentMethods(selected(),'store',{...good,sourceDiscovery:undefined}));
 assert.throws(()=>presentMethods(selected(),'store',discovery([{...current,sourceBinding:{...current.sourceBinding,revision:'c'.repeat(40)}}])));
 assert.throws(()=>presentMethods(selected(),'store',discovery([{...current,sourceBound:false}])));
 const blocked=presentMethods(selected(),'store',discovery([{...current,outcome:'NEEDS_APPROVAL'}]));
 const plan={id:'plan',project:'store',round:'round-1',actions:[{id:'setup',capability:'source-route',descriptionRef:'desc',targetRef:'workspace',reviewRef:'review',dependsOn:[]}]};
 assert.throws(()=>proposeAccessSetup(blocked,plan));
 plan.actions[0].sourceBinding={...current.sourceBinding,candidate:'old-checkout'};
 assert.throws(()=>proposeAccessSetup(blocked,plan));
 plan.actions[0].sourceBinding={...current.sourceBinding};
 const proposed=proposeAccessSetup(blocked,plan);
 plan.actions[0].sourceBinding.revision='c'.repeat(40);
 assert.equal(proposed.accessPlan.actions[0].sourceBinding.revision,'a'.repeat(40));
});

test('remote execution requires independently verified current environment, not historical authentication',()=>{
 const r=probe('ssh','store','round-1','VERIFIED',['server']);
 const remote=(overrides={})=>({id:'normal',project:'store',round:'round-1',environment:'staging',resource:'current-server',outcome:'VERIFIED',evidenceRef:'EV-SSH',role:'CURRENT',strictTrust:true,authenticated:true,projectMatch:true,authorityMatch:true,authorityEvidenceRef:'EV-deploy',...overrides});
 const row={...r,remoteBound:true,remoteEnvironment:'staging',environment:'staging',resource:'current-server',remoteBinding:{candidate:'normal',environment:'staging',resource:'current-server'}};
 const d=(probes,extra={})=>{const p={id:'normal',project:'store',round:'round-1',environment:'staging',resource:'current-server',principalRef:'principal',identityRef:'identity',trustRef:'trust',clientRef:'client',authorizationRef:'EV-auth',associationRef:'EV-assoc'};return {...discovery(probes),remoteDiscoveries:[{project:'store',round:'round-1',environment:'staging',candidateIds:['normal'],probes:[remote(extra)],authentication:{project:'store',round:'round-1',environment:'staging',candidates:[p],attempts:[{...p,candidate:'normal',outcome:'AUTHENTICATED',strictTrust:true,evidenceRef:'EV-login'}]}}]};};
 assert.throws(()=>presentMethods(selected(),'store',d([row])));
 assert.throws(()=>presentMethods(selected(),'store',discovery([r])));
 assert.throws(()=>presentMethods(selected(true),'store',discovery([r])));
 assert.throws(()=>presentMethods(selected(true),'store',d([row],{role:'HISTORICAL'})));
 assert.throws(()=>presentMethods(selected(true),'store',d([row],{authorityMatch:false})));
 assert.throws(()=>presentMethods(selected(true),'store',d([{...row,remoteBinding:{...row.remoteBinding,resource:'old-server'}}])));
 assert.equal(presentMethods(selected(true),'store',d([row])).phase,'EXECUTION');
 const pending=presentMethods(selected(true),'store',d([{...row,outcome:'NEEDS_APPROVAL'}],{role:'UNKNOWN'}));
 const plan={id:'plan',project:'store',round:'round-1',actions:[{id:'recover',capability:'ssh',descriptionRef:'desc',targetRef:'target',reviewRef:'review',dependsOn:[],remoteBinding:{candidate:'normal',environment:'staging',resource:'current-server'}}]};
 assert.throws(()=>proposeAccessSetup(pending,plan));
 plan.actions[0].remoteBinding={purpose:'resolve-remote-metadata',environment:'staging'};
 assert.equal(proposeAccessSetup(pending,plan).phase,'ACCESS_APPROVAL');
});
test('a Docker isolation probe alone cannot advertise application runtime, database or rendered local UI',()=>{
 const row=probe('runtime','store','round-1','VERIFIED',['source','application-runtime']);
 assert.throws(()=>presentMethods(selected(),'store',discovery([row])));
 const pending={...row,runtimeBound:true,runtimeEvidence:{isolationRef:'EV-container'}};
 assert.throws(()=>presentMethods(selected(),'store',discovery([pending])));
 pending.runtimeEvidence={isolationRef:'EV-container',applicationBootRef:'EV-boot',syntheticDependenciesRef:'EV-fixtures',outputBoundaryRef:'EV-safe-output',baselineRef:'EV-baseline',sourceBinding:row.sourceBinding};
 assert.equal(presentMethods(selected(),'store',discovery([pending])).phase,'EXECUTION');
 pending.runtimeEvidence.sourceBinding={...row.sourceBinding,revision:'c'.repeat(40)};
 assert.throws(()=>presentMethods(selected(),'store',discovery([pending])));
});

test('equivalent verified routes do not require another reply',()=>{const s=presentMethods(selected(),'store',discovery([probe('native','store','round-1','VERIFIED',['files']),probe('connector','store','round-1','VERIFIED',['files'])]));assert.equal(mayExecute(s),true);assert.equal(s.method,'native');});
test('genuine scope ambiguity remains a decision, not automatic authority',()=>{const s=presentMethods(selected(),'store',methods);assert.equal(mayExecute(s),false);assert.equal(s.phase,'METHOD');});
