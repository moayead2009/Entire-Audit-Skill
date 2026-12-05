// Pure reference model for startup order, not an agent runtime or a permission grant.
// Inputs must come from verified authorized discovery and explicit owner replies.
const id = x => typeof x==='string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(x);
const initial = () => ({phase:'PROJECT',project:null,method:null,portable:false});
const fail=()=>{throw Error('Invalid onboarding transition');};
const choices = rows => {
  if (!Array.isArray(rows) || rows.some(x=>!id(x?.id) || typeof x.verified!=='boolean')) fail();
  const verified=rows.filter(x=>x.verified);
  if (new Set(verified.map(x=>x.id)).size!==verified.length) fail();
  return verified.map(x=>x.id);
};
export function startOnboarding({projects,explicitTarget=null}={}) {
  const available=choices(projects??[]);
  if (explicitTarget!==null) {
    if (!available.includes(explicitTarget)) fail();
    return {...initial(),phase:'METHOD_DISCOVERY',project:explicitTarget};
  }
  return {...initial(),projectChoices:available,rememberedChoices:[],historyOptIn:false};
}
export function selectProject(state,selection) {
  if (state?.phase!=='PROJECT') fail();
  if (state.projectChoices.includes(selection)) return {...initial(),phase:'METHOD_DISCOVERY',project:selection};
  if (state.rememberedChoices?.includes(selection)) return {...initial(),phase:'VERIFY_PROJECT',project:selection};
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
export function verifyRememberedProject(state,project,identityAndAccessVerified=false) {
  if(state?.phase!=='VERIFY_PROJECT'||state.project!==project||identityAndAccessVerified!==true) fail();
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
  if(!['METHOD_DISCOVERY','METHOD','METHOD_BLOCKED'].includes(state?.phase)||state.project!==project||
     !discovery||discovery.complete!==true||!id(discovery.round)||
     !listIds(discovery.candidateIds)||!Array.isArray(discovery.probes)||!Array.isArray(discovery.routes)) fail();
  // Reconcile every enumerated candidate; unknown or unprobed candidates must
  // have an explicit disposition before a menu can be presented.
  if(state.methodRound===discovery.round) fail();
  const probes=new Map();
  for(const row of discovery.probes){
    if(!row||!id(row.id)||probes.has(row.id)||!discovery.candidateIds.includes(row.id)||
       row.project!==project||row.round!==discovery.round||!statuses.has(row.outcome)) fail();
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
  return {...state,phase:eligible.length?'METHOD':'METHOD_BLOCKED',method:null,
    methodRound:discovery.round,methodChoices:eligible.map(route=>route.id),verifiedRoutes:eligible,
    unavailableRoutes:unavailable,unavailableCapabilities:[...probes.values()].filter(row=>row.outcome!=='VERIFIED').map(row=>({id:row.id,outcome:row.outcome}))};
}
export function selectMethod(state,selection,round) {
  if(state?.phase!=='METHOD'||round!==state.methodRound||!state.methodChoices.includes(selection)||
     !state.verifiedRoutes.some(route=>route.id===selection)) fail();
  return {...state,phase:'OPTIONAL_RECOVERY',method:selection};
}
// The agent must present Question 3 but need not wait for a reply. An opt-in
// is not storage authorization. While approval is unresolved, local work is safe.
export function offerRecovery(state,explicitOptIn=false) {
  if (state?.phase!=='OPTIONAL_RECOVERY' || typeof explicitOptIn!=='boolean') fail();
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
