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
export function presentMethods(state,project,methods) {
  if (state?.phase!=='METHOD_DISCOVERY' || state.project!==project) fail();
  return {...state,phase:'METHOD',methodChoices:choices(methods)};
}
export function selectMethod(state,selection) {
  if (state?.phase!=='METHOD' || !state.methodChoices.includes(selection)) fail();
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
  return state?.phase==='EXECUTION' && id(state.project) && id(state.method);
}
