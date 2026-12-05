import test from 'node:test';
import assert from 'node:assert/strict';
import {projectTrustProfiles,knownHostCandidates,resolveRemoteEnvironment,remoteBindingMatches} from '../scripts/remote-selection.mjs';
test('project-associated trust discovery includes normal and rescue profiles, never unrelated or private-key files',()=>{
 assert.deepEqual(projectTrustProfiles(['known_hosts','app_normal_known_hosts','app_rescue_known_hosts','app_private_key','apple_normal_known_hosts','other_known_hosts','../app_known_hosts'],['app']),['app_normal_known_hosts','app_rescue_known_hosts']);
});
test('trust parser emits endpoints only, never key material or comments; unknown entries stay unresolved',()=>{
 const data=['192.0.2.4 ssh-ed25519 SYNTHETIC-KEY private-comment','[2001:db8::1]:2222 ssh-ed25519 SECRETLIKE','|1|hash|hash ssh-ed25519 SYNTHETIC','@revoked 192.0.2.9 ssh-rsa SYNTHETIC','*.example.invalid ssh-rsa SYNTHETIC','192.0.2.4 ssh-rsa DUP','-option ssh-rsa NO'].join('\n');
 const r=knownHostCandidates(data);
 assert.deepEqual(r.candidates,[{host:'192.0.2.4',port:22},{host:'2001:db8::1',port:2222}]);
 assert.equal(r.unresolved,4);assert(!JSON.stringify(r).includes('SYNTHETIC'));
});
const probe=(id,extra={})=>({id,project:'project',round:'round-1',environment:'staging',resource:'current-server',outcome:'VERIFIED',evidenceRef:'EV-'+id,role:'CURRENT',strictTrust:true,authenticated:true,projectMatch:true,authorityMatch:true,authorityEvidenceRef:'EV-deployment',...extra});
const input=rows=>({project:'project',round:'round-1',environment:'staging',candidateIds:rows.map(r=>r.id),probes:rows});
test('historical SSH authentication and rescue trust are not current environment access',()=>{
 const d=resolveRemoteEnvironment(input([probe('old',{resource:'old-server',role:'HISTORICAL',authorityMatch:false}),probe('rescue',{role:'RESCUE'}),probe('normal')]));
 assert.equal(d.status,'CURRENT_IDENTITY_VERIFIED');assert.deepEqual(d.eligible,['normal']);
 assert.equal(remoteBindingMatches(d,{candidate:'old',resource:'old-server',environment:'staging'}),false);
 assert.equal(remoteBindingMatches(d,{candidate:'normal',resource:'current-server',environment:'staging'}),true);
});
test('mere folder presence and successful authentication do not establish current authority',()=>{
 for(const extra of [{authorityMatch:false},{strictTrust:false},{projectMatch:false},{authenticated:false},{role:'UNKNOWN'},{environment:'production'}]){
   assert.equal(resolveRemoteEnvironment(input([probe('candidate',extra)])).status,'UNRESOLVED');
 }
});
test('conflicting current resource identities, incomplete probes and wrong rounds fail closed',()=>{
 assert.equal(resolveRemoteEnvironment(input([probe('a'),probe('b',{resource:'another-server'})])).status,'CONFLICT');
 assert.throws(()=>resolveRemoteEnvironment({...input([probe('a')]),candidateIds:['a','missing']}));
 assert.throws(()=>resolveRemoteEnvironment(input([probe('a',{round:'old'})])));
 assert.throws(()=>resolveRemoteEnvironment(input([probe('a',{authorityEvidenceRef:undefined})])));
});

import {reconcileAuthentication} from '../scripts/remote-selection.mjs';
test('failed privileged login does not exhaust distinct previously authorized service identity',()=>{
 const p={id:'login-a',project:'project',round:'round-1',environment:'staging',resource:'server',principalRef:'principal-a',identityRef:'identity-a',trustRef:'trust-a',clientRef:'client-a',authorizationRef:'EV-auth',associationRef:'EV-association'};
 const q={...p,id:'login-b',principalRef:'principal-b'};
 const attempt=(x,outcome)=>({...x,candidate:x.id,outcome,evidenceRef:'EV-result',strictTrust:true});
 const i={project:p.project,round:p.round,environment:p.environment,candidates:[p,q],attempts:[attempt(p,'REJECTED')]};
 assert.equal(reconcileAuthentication(i).status,'ALTERNATIVES_PENDING');
 assert.deepEqual(reconcileAuthentication(i).unattempted,['login-b']);
 assert.equal(reconcileAuthentication({...i,attempts:[...i.attempts,attempt(q,'AUTHENTICATED')]}).status,'AUTHENTICATION_AVAILABLE');
 assert.throws(()=>reconcileAuthentication({...i,attempts:[{...attempt(p,'REJECTED'),principalRef:'principal-b'}]}));
 assert.throws(()=>reconcileAuthentication({...i,candidates:[p,{...p,id:'duplicate'}]}));
 assert.throws(()=>reconcileAuthentication({...i,attempts:[{...attempt(p,'AUTHENTICATED'),strictTrust:false}]}));
});
