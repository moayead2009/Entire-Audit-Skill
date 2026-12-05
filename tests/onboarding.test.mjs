import test from 'node:test';
import assert from 'node:assert/strict';
import {startOnboarding,selectProject,presentMethods,selectMethod,offerRecovery,approveRecovery,changeProject,mayExecute,requestHistorySearch,returnHistoryCandidates,verifyRememberedProject} from '../scripts/onboarding.mjs';
const verified=id=>({id,verified:true});
const projects=[verified('store'),verified('portal'),{id:'unverified',verified:false}];
const methods=[verified('native'),verified('connector')];
const selected=()=>selectProject(startOnboarding({projects}),'store');
const choose=()=>selectMethod(presentMethods(selected(),'store',methods),'native');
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
test('method list is scoped to chosen project; one method still waits for selection',()=>{
  const s=selected();assert.throws(()=>presentMethods(s,'portal',methods));
  const m=presentMethods(s,'store',[verified('native')]);
  assert.equal(m.phase,'METHOD');assert.equal(m.method,null);assert.equal(mayExecute(m),false);
  assert.throws(()=>selectMethod(m,'connector'));
  assert.throws(()=>offerRecovery(m));
});
test('no viable method leaves audit blocked at mandatory method selection',()=>{
  const m=presentMethods(selected(),'store',[]);
  assert.deepEqual(m.methodChoices,[]);assert.equal(mayExecute(m),false);
  assert.throws(()=>selectMethod(m,'native'));
});
test('optional third question defaults to skip and permits execution without further owner reply',()=>{
  const s=choose();assert.equal(s.phase,'OPTIONAL_RECOVERY');assert.equal(mayExecute(s),false);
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
test('remembered project requires separately verified identity and access before method selection',()=>{
  const state=returnHistoryCandidates(requestHistorySearch(startOnboarding({projects}),true),[{id:'prior',grounded:true}]);
  const candidate=selectProject(state,'prior');
  assert.equal(candidate.phase,'VERIFY_PROJECT');assert.equal(mayExecute(candidate),false);
  assert.throws(()=>presentMethods(candidate,'prior',methods));
  assert.throws(()=>verifyRememberedProject(candidate,'store',true));
  assert.throws(()=>verifyRememberedProject(candidate,'prior'));
  const verified=verifyRememberedProject(candidate,'prior',true);
  const method=presentMethods(verified,'prior',methods);
  assert.equal(mayExecute(method),false);
  assert.equal(mayExecute(offerRecovery(selectMethod(method,'native'))),true);
});
test('empty or invalid history results fail safely without changing registry choices',()=>{
  const search=requestHistorySearch(startOnboarding({projects}),true);
  assert.throws(()=>returnHistoryCandidates(search,[{id:'invented',grounded:false}]));
  assert.throws(()=>returnHistoryCandidates(search,[{id:'prior',grounded:true},{id:'prior',grounded:true}]));
  const empty=returnHistoryCandidates(search,[]);
  assert.deepEqual(empty.projectChoices,['store','portal']);assert.deepEqual(empty.rememberedChoices,[]);
  assert.equal(empty.phase,'PROJECT');assert.equal(empty.historyOptIn,false);
});
