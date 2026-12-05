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
  return {...initial(),projectChoices:available};
}
export function selectProject(state,selection) {
  if (state?.phase!=='PROJECT' || !state.projectChoices.includes(selection)) fail();
  return {...initial(),phase:'METHOD_DISCOVERY',project:selection};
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
