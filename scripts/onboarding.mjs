// Pure reference model for startup order, not an agent runtime or a permission grant.
// Inputs must come from verified authorized discovery and explicit owner replies.
import {resolveSource,sourceBindingMatches,sourceSetupBindingMatches} from './source-selection.mjs';
import {resolveRemoteEnvironment,remoteBindingMatches,reconcileAuthentication} from './remote-selection.mjs';
const id = x => typeof x==='string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(x);
const initial = (includeInfrastructure=false) => ({phase:'PROJECT',project:null,method:null,portable:false,includeInfrastructure});
const fail=()=>{throw Error('Invalid onboarding transition');};
const choices = rows => {
  if (!Array.isArray(rows) || rows.some(x=>!id(x?.id) || typeof x.verified!=='boolean')) fail();
  const verified=rows.filter(x=>x.verified);
  if (new Set(verified.map(x=>x.id)).size!==verified.length) fail();
  return verified.map(x=>x.id);
};
export function startOnboarding({projects,explicitTarget=null,includeInfrastructure=false}={}) {
  if(typeof includeInfrastructure!=='boolean')fail();
  const available=choices(projects??[]);
  if (explicitTarget!==null) {
    if (!available.includes(explicitTarget)) fail();
    return {...initial(includeInfrastructure),phase:'METHOD_DISCOVERY',project:explicitTarget};
  }
  return {...initial(includeInfrastructure),projectChoices:available,rememberedChoices:[],historyOptIn:false};
}
export function selectProject(state,selection) {
  if (state?.phase!=='PROJECT') fail();
  if (state.projectChoices.includes(selection)) return {...initial(state.includeInfrastructure),phase:'METHOD_DISCOVERY',project:selection};
  if (state.rememberedChoices?.includes(selection)) return {...initial(state.includeInfrastructure),phase:'VERIFY_PROJECT',project:selection};
  fail();
}
// Only a real owner reply can enter history discovery. Never call a retrieval
// tool from this pure model. A candidate ID is not evidence of access.
export function requestHistorySearch(state,explicitOwnerOptIn=false) {
  if(state?.phase!=='PROJECT'||explicitOwnerOptIn!==true) fail();
  return {...state,phase:'HISTORY_DISCOVERY',historyOptIn:true};
}
export function returnHistoryCandidates(state,rows) {
  if(state?.phase!=='HISTORY_DISCOVERY'||state.historyOptIn!==true||
     !Array.isArray(rows)||rows.some(row=>!id(row?.id)||row.grounded!==true)) fail();
  const ids=rows.map(row=>row.id);
  if(new Set(ids).size!==ids.length) fail();
  const rememberedChoices=[...new Set([...(state.rememberedChoices??[]),...ids])]
    .filter(candidate=>!state.projectChoices.includes(candidate));
  return {...state,phase:'PROJECT',rememberedChoices,historyOptIn:false};
}
export function verifyRememberedProject(state,project,identityVerified=false) {
  if(state?.phase!=='VERIFY_PROJECT'||state.project!==project||identityVerified!==true) fail();
  return {...state,phase:'METHOD_DISCOVERY'};
}
// A reference model for evidence-backed route menus, not a tool-probing engine.
// The host must supply actual current probe records from trusted discovery;
// passing this model never proves that the recorded evidence is genuine.
const listIds=(xs,nonempty=false)=>Array.isArray(xs)&&(!nonempty||xs.length>0)&&
  xs.every(id)&&new Set(xs).size===xs.length;
const statuses=new Set(['VERIFIED','BLOCKED','UNVERIFIED','NEEDS_APPROVAL']);
const hasTime=x=>typeof x==='string'&&/^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(?:[.][0-9]{3})?Z$/.test(x)&&Number.isFinite(Date.parse(x));
export function presentMethods(state,project,discovery) {
  if(!['METHOD_DISCOVERY','METHOD','METHOD_BLOCKED','EXECUTION'].includes(state?.phase)||state.project!==project||
     !discovery||discovery.complete!==true||!id(discovery.round)||
     !listIds(discovery.candidateIds)||!Array.isArray(discovery.probes)||!Array.isArray(discovery.routes)||
     (discovery.requiresOwnerDecision!==undefined&&typeof discovery.requiresOwnerDecision!=='boolean')) fail();
  if(discovery.sourceDiscovery?.project!==project||discovery.sourceDiscovery?.round!==discovery.round)fail();
  const sourceDecision=resolveSource(discovery.sourceDiscovery);
  const remoteDecisions={};
  if(discovery.remoteDiscoveries!==undefined&&!Array.isArray(discovery.remoteDiscoveries))fail();
  if(!state.includeInfrastructure && discovery.remoteDiscoveries?.length)fail();
  for(const item of discovery.remoteDiscoveries??[]){
    if(item?.project!==project||item.round!==discovery.round||!id(item.environment)||Object.hasOwn(remoteDecisions,item.environment)||['__proto__','constructor','prototype'].includes(item.environment))fail();
    const auth=item.authentication;
    if(!auth||auth.project!==project||auth.round!==discovery.round||auth.environment!==item.environment)fail();
    const authentication=reconcileAuthentication(auth);
    const decision=resolveRemoteEnvironment(item);
    if(decision.eligible.some(candidate=>!authentication.authenticated.includes(candidate)||auth.candidates.find(p=>p.id===candidate)?.resource!==decision.resource))fail();
    remoteDecisions[item.environment]={...decision,authentication};
  }
  const remoteCoverage=new Set(['server','vps','remote-server','production-db','live-db','remote-runtime']);
  const runtimeCoverage=new Set(['application-runtime','synthetic-runtime','runtime-tests','rendered-local-ui','synthetic-database']);
  // Reconcile every enumerated candidate; unknown or unprobed candidates must
  // have an explicit disposition before a menu can be presented.
  if(state.methodRound===discovery.round) fail();
  const probes=new Map();
  for(const row of discovery.probes){
    if(!row||!id(row.id)||probes.has(row.id)||!discovery.candidateIds.includes(row.id)||
       row.project!==project||row.round!==discovery.round||!statuses.has(row.outcome)||typeof row.sourceBound!=='boolean') fail();
    if(row.remoteBound!==undefined&&typeof row.remoteBound!=='boolean')fail();
    if(!state.includeInfrastructure&&(row.remoteBound===true||row.coverage?.some?.(c=>remoteCoverage.has(c))))fail();
    if(row.runtimeBound!==undefined&&typeof row.runtimeBound!=='boolean')fail();
    if(row.outcome==='VERIFIED'&&row.sourceBound&&!sourceBindingMatches(sourceDecision,row.sourceBinding))fail();
    if(row.outcome==='VERIFIED'&&row.coverage?.some?.(c=>remoteCoverage.has(c))&&!row.remoteBound)fail();
    if(row.remoteBound&&(!id(row.remoteEnvironment)||!Object.hasOwn(remoteDecisions,row.remoteEnvironment)))fail();
    if(row.outcome==='VERIFIED'&&row.remoteBound&&(!remoteBindingMatches(remoteDecisions[row.remoteEnvironment],row.remoteBinding)||row.resource!==row.remoteBinding.resource||row.environment!==row.remoteBinding.environment))fail();
    if(row.outcome==='VERIFIED'&&row.coverage?.some?.(c=>runtimeCoverage.has(c))&&!row.runtimeBound)fail();
    if(row.outcome==='VERIFIED'&&row.runtimeBound){
      const r=row.runtimeEvidence;
      if(!row.sourceBound||!r||!id(r.isolationRef)||!id(r.applicationBootRef)||!id(r.syntheticDependenciesRef)||!id(r.outputBoundaryRef)||!id(r.baselineRef)||!sourceBindingMatches(sourceDecision,r.sourceBinding))fail();
    }
    if(row.outcome==='VERIFIED'&&row.coverage?.some?.(c=>['source','source-code','repository','static-source'].includes(c))&&!row.sourceBound)fail();
    if(row.outcome==='VERIFIED'&&(!id(row.toolPath)||!id(row.resource)||!id(row.environment)||
      !hasTime(row.observedAt)||!listIds(row.evidenceIds,true)||!listIds(row.securityEvidenceIds,true)||
      !listIds(row.allowedOperations,true)||!listIds(row.coverage,true))) fail();
    probes.set(row.id,row);
  }
  if(probes.size!==discovery.candidateIds.length) fail();
  const seen=new Set(), eligible=[], unavailable=[];
  for(const route of discovery.routes){
    if(!route||!id(route.id)||seen.has(route.id)||!listIds(route.components,true)) fail();
    seen.add(route.id);
    if(!route.components.every(component=>probes.get(component)?.outcome==='VERIFIED')){
      unavailable.push(route.id);continue;
    }
    const coverage=[...new Set(route.components.flatMap(component=>probes.get(component).coverage))];
    eligible.push({id:route.id,components:[...route.components],coverage});
  }
  // All advertised verified components must be represented by at least one
  // selectable route; the model does not infer hypothetical combinations.
  for(const row of probes.values())if(row.outcome==='VERIFIED'&&!eligible.some(route=>route.components.includes(row.id)))fail();
  const next={...state,phase:eligible.length?'METHOD':'METHOD_BLOCKED',method:null,portable:false,recoveryPending:false,requiresOwnerDecision:discovery.requiresOwnerDecision===true,
    methodRound:discovery.round,sourceDecision,remoteDecisions,methodChoices:eligible.map(route=>route.id),verifiedRoutes:eligible,
    recoveryReview:null,unavailableRoutes:unavailable,unavailableCapabilities:[...probes.values()].filter(row=>row.outcome!=='VERIFIED').map(row=>({id:row.id,outcome:row.outcome,sourceBound:row.sourceBound,remoteBound:row.remoteBound===true,remoteEnvironment:row.remoteEnvironment,runtimeBound:row.runtimeBound===true}))};
  return autoSelect(next);
}
// Same-project verified candidates are not by themselves a reason to stop.
// Host must explicitly identify genuine unresolved target/scope ambiguity;
// no route grants authority. Prefer the verified union, then larger verified
// coverage sets and fewer components, then stable discovery order.
function autoSelect(state){
  if(state.requiresOwnerDecision)return state;
  const routes=[...(state.verifiedRoutes??[])].sort((a,b)=>b.coverage.length-a.coverage.length||a.components.length-b.components.length);
  if(routes.length)return {...state,phase:'EXECUTION',method:routes[0].id};
  return state;
}
// Pure consent state model. A trusted host must independently verify the
// described exact actions, owner authority and security before executing them.
// IDs represent pre-reviewed actions, not commands or credential handles.
export function proposeAccessSetup(state,plan) {
  if(!['METHOD','METHOD_BLOCKED','EXECUTION'].includes(state?.phase)||!plan||!id(plan.id)||
    plan.project!==state.project||plan.round!==state.methodRound||
    !Array.isArray(plan.actions)||!plan.actions.length) fail();
  const known=new Map(state.unavailableCapabilities.map(row=>[row.id,row]));
  const seen=new Set();
  for(const action of plan.actions){
    if(!action||!id(action.id)||seen.has(action.id)||!known.has(action.capability)||
      !id(action.descriptionRef)||!id(action.targetRef)||!id(action.reviewRef)||
      !listIds(action.dependsOn)||!action.dependsOn.every(dep=>seen.has(dep))) fail();
    if(known.get(action.capability).sourceBound&&!sourceSetupBindingMatches(state.sourceDecision,action.sourceBinding))fail();
    const cap=known.get(action.capability);
    if(cap.remoteBound){
      const decision=state.remoteDecisions[cap.remoteEnvironment];
      if(!remoteBindingMatches(decision,action.remoteBinding)){
        // Unresolved authority permits only explicitly reviewed metadata recovery,
        // not access or configuration of an unverified server.
        if(!action.remoteBinding||action.remoteBinding.purpose!=='resolve-remote-metadata'||action.remoteBinding.environment!==cap.remoteEnvironment||Object.keys(action.remoteBinding).length!==2)fail();
      }
    }
    seen.add(action.id);
  }
  // Clone exact reviewed proposal so caller mutation cannot alter it after display.
  const actions=plan.actions.map(action=>Object.freeze({
    id:action.id,capability:action.capability,descriptionRef:action.descriptionRef,
    targetRef:action.targetRef,reviewRef:action.reviewRef,dependsOn:Object.freeze([...action.dependsOn]),
    ...(known.get(action.capability).sourceBound?{sourceBinding:Object.freeze({...action.sourceBinding})}:{}),
    ...(known.get(action.capability).remoteBound?{remoteBinding:Object.freeze({...action.remoteBinding})}:{})
  }));
  return {...state,phase:'ACCESS_APPROVAL',accessPlan:Object.freeze({
    id:plan.id,project:plan.project,round:plan.round,actions:Object.freeze(actions)
  })};
}
export function approveAccessSetup(state,planId,actionIds,explicitOwnerApproval=false) {
  if(state?.phase!=='ACCESS_APPROVAL'||explicitOwnerApproval!==true||
    state.accessPlan.id!==planId||!listIds(actionIds,true)) fail();
  const actions=state.accessPlan.actions.filter(action=>actionIds.includes(action.id));
  if(actions.length!==actionIds.length||actions.some(action=>!action.dependsOn.every(dep=>actionIds.includes(dep)))) fail();
  return {...state,phase:'ACCESS_SETUP',approvedAccessActions:Object.freeze(actions.map(action=>action.id)),
    accessResults:[],activeAccessAction:null};
}
export function declineAccessSetup(state,cancel=false) {
  if(state?.phase!=='ACCESS_APPROVAL'||typeof cancel!=='boolean') fail();
  const next={...state,phase:cancel?'CANCELLED':(state.methodChoices.length?'METHOD':'METHOD_BLOCKED'),method:null,accessPlan:null};
  return cancel?next:autoSelect(next);
}
export function nextAccessAction(state) {
  if(state?.phase!=='ACCESS_SETUP'||state.activeAccessAction!==null) fail();
  const next=state.approvedAccessActions.find(action=>!state.accessResults.some(row=>row.id===action));
  if(!next) fail();
  return {...state,activeAccessAction:next};
}
export function recordAccessOutcome(state,actionId,outcome,evidenceRef,{sharedBoundaryFailure=false}={}) {
  if(state?.phase!=='ACCESS_SETUP'||state.activeAccessAction!==actionId||
    !['COMPLETED','FAILED','BLOCKED','CANCELLED'].includes(outcome)||!id(evidenceRef)||
    typeof sharedBoundaryFailure!=='boolean'||(sharedBoundaryFailure&&outcome==='COMPLETED')) fail();
  const accessResults=[...state.accessResults,{id:actionId,outcome,evidenceRef}];
  // The reviewed action list is topologically ordered. Only dependents
  // of failed steps are skipped; independent approved work continues.
  const halt=outcome==='CANCELLED'||sharedBoundaryFailure;
  for(const action of state.accessPlan.actions){
    if(!state.approvedAccessActions.includes(action.id)||accessResults.some(row=>row.id===action.id))continue;
    const dependency=action.dependsOn.find(dep=>accessResults.some(row=>row.id===dep&&row.outcome!=='COMPLETED'));
    if(halt||dependency)accessResults.push({id:action.id,outcome:'NOT_RUN',evidenceRef,blockedBy:dependency??actionId});
  }
  const finished=accessResults.length===state.approvedAccessActions.length;
  return {...state,phase:finished?(outcome==='CANCELLED'?'CANCELLED':'METHOD_DISCOVERY'):'ACCESS_SETUP',
    activeAccessAction:null,accessResults,
    ...(finished?{method:null,methodChoices:[],verifiedRoutes:[]}: {})};
}
// Host-supplied evidence references, not proof of real probes. A terminal
// blocker is valid only after every known candidate has a reconciled disposition.
// An owner-only prerequisite is an actionable pause, not successful recovery.
export function reviewRecoveryAlternatives(state,rows) {
  if(!['METHOD','METHOD_BLOCKED'].includes(state?.phase)||!Array.isArray(rows))fail();
  const known=state.unavailableCapabilities.map(row=>row.id);
  const valid=new Set(['PROPOSAL_REQUIRED','OWNER_ACTION_REQUIRED','EXHAUSTED','DECLINED','NOT_APPLICABLE']);
  const seen=new Set();
  for(const row of rows){
    if(!row||!known.includes(row.capability)||seen.has(row.capability)||!valid.has(row.disposition)||
      row.project!==state.project||row.round!==state.methodRound||!id(row.evidenceRef)||!id(row.reasonRef))fail();
    if(['PROPOSAL_REQUIRED','OWNER_ACTION_REQUIRED'].includes(row.disposition)&&
      (!id(row.actionRef)||!id(row.actorRef)||!id(row.verificationRef)))fail();
    seen.add(row.capability);
  }
  if(seen.size!==known.length)fail();
  return {...state,recoveryReview:{round:state.methodRound,rows:rows.map(row=>({...row}))}};
}
export function mayReportTerminalBlocked(state) {
  return state?.phase==='METHOD_BLOCKED'&&Object.values(state.remoteDecisions??{}).every(d=>d.authentication.unattempted.length===0)&&state.recoveryReview?.round===state.methodRound&&
    state.recoveryReview.rows.length===state.unavailableCapabilities.length&&
    state.recoveryReview.rows.every(row=>['EXHAUSTED','DECLINED','NOT_APPLICABLE'].includes(row.disposition));
}
export function selectMethod(state,selection,round) {
  if(state?.phase!=='METHOD'||round!==state.methodRound||!state.methodChoices.includes(selection)||
     !state.verifiedRoutes.some(route=>route.id===selection)) fail();
  return {...state,phase:'EXECUTION',method:selection,portable:false,recoveryPending:false};
}
// Portability is requested only during execution, never a startup question.
// An opt-in is not storage authorization.
export function offerRecovery(state,explicitOptIn=false) {
  if (state?.phase!=='EXECUTION' || typeof explicitOptIn!=='boolean') fail();
  return {...state,phase:'EXECUTION',portable:false,recoveryPending:explicitOptIn};
}
export function approveRecovery(state,explicitDestinationApproval=false) {
  if (state?.phase!=='EXECUTION' || !state.recoveryPending || explicitDestinationApproval!==true) fail();
  return {...state,portable:true,recoveryPending:false};
}
export function changeProject(state,projects) {
  if (!state?.project) fail();
  return startOnboarding({projects});
}
export function mayExecute(state) {
  return state?.phase==='EXECUTION' && id(state.project) && id(state.method) && id(state.methodRound) &&
    Array.isArray(state.verifiedRoutes) && state.verifiedRoutes.some(route=>route.id===state.method);
}
