import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveSource,sourceBindingMatches,sourceSetupBindingMatches} from '../scripts/source-selection.mjs';
const rev='a'.repeat(40),tree='b'.repeat(40);
const probe=(id,kind,fields={})=>({id,project:'project',round:'round-1',kind,outcome:'VERIFIED',evidenceRef:'EV-'+id,identity:'repo',ref:'main',revision:rev,tree,dirty:false,...fields});
const input=(probes,extra={})=>({project:'project',round:'round-1',intent:'current',identity:'repo',ref:'main',candidateIds:probes.map(r=>r.id),probes,...extra});
test('failed connector, successful alternate authenticated route, two dirty historical checkouts: select authority not old directory',()=>{
 const d=resolveSource(input([
  probe('connector','authority',{outcome:'BLOCKED'}),
  probe('native-cli','authority'),
  probe('migration','checkout',{revision:'c'.repeat(40),tree:'d'.repeat(40),ref:'migration',dirty:true}),
  probe('original','checkout',{revision:'e'.repeat(40),tree:'f'.repeat(40),ref:'feature',dirty:true})
 ]));
 assert.equal(d.status,'FETCH_PINNED_AUTHORITY');assert.equal(d.selected,'native-cli');
 assert.deepEqual(d.baseline,{identity:'repo',ref:'main',revision:rev,tree});
 assert.equal(d.dispositions.find(r=>r.id==='migration').status,'DIRTY_CHECKOUT');
 assert.equal(sourceBindingMatches(d,{candidate:'migration',revision:rev,tree}),false);
 assert.equal(sourceBindingMatches(d,{candidate:'native-cli',revision:rev,tree}),true);
});
test('prefer exact clean current checkout; same tree different revision is not the current revision',()=>{
 const a=probe('authority','authority'),b=probe('local','checkout');
 assert.equal(resolveSource(input([a,b])).selected,'local');
 const d=resolveSource(input([a,{...b,revision:'c'.repeat(40)}]));
 assert.equal(d.selected,'authority');assert.equal(d.dispositions[1].status,'SAME_TREE_DIFFERENT_REVISION');
 assert.equal(resolveSource(input([a,{...b,dirty:true}])).selected,'authority');
});
test('missing or conflicting authority never silently chooses a checkout',()=>{
 const local=probe('local','checkout');
 assert.equal(resolveSource(input([local])).status,'AUTHORITY_UNVERIFIED');
 assert.equal(resolveSource(input([probe('a','authority'),probe('b','authority',{revision:'c'.repeat(40)}),local])).status,'AUTHORITY_CONFLICT');
 assert.equal(resolveSource(input([probe('wrong','authority',{identity:'other'}),local])).status,'AUTHORITY_UNVERIFIED');
});
test('historical or local-only target needs explicit owner selection and frozen baseline',()=>{
 const local=probe('local','local-source');
 assert.throws(()=>resolveSource(input([local],{intent:'explicit-local',explicitCandidate:'local'})));
 const opts={intent:'explicit-local',explicitCandidate:'local',ownerSelectionRef:'owner-choice'};
 assert.equal(resolveSource(input([local],opts)).status,'EXPLICIT_LOCAL');
 assert.equal(resolveSource(input([{...local,dirty:true}],opts)).status,'LOCAL_FREEZE_REQUIRED');
 const pending=resolveSource(input([{...local,revision:null,tree:null}],opts));
 assert.equal(pending.status,'LOCAL_FREEZE_REQUIRED');
 assert.equal(sourceBindingMatches(pending,{candidate:'local',revision:rev,tree}),false);
 assert.equal(sourceSetupBindingMatches(pending,{purpose:'freeze-local',candidate:'local',identity:'repo',ref:'main'}),true);
 assert.equal(sourceSetupBindingMatches(pending,{purpose:'freeze-local',candidate:'different',identity:'repo',ref:'main'}),false);
});
test('unreconciled probes, wrong round, wrong identity and malformed metadata cannot establish freshness',()=>{
 const a=probe('authority','authority');
 assert.throws(()=>resolveSource(input([a],{candidateIds:['authority','alternative']})));
 assert.throws(()=>resolveSource(input([{...a,round:'old-round'}])));
 assert.throws(()=>resolveSource(input([{...a,revision:'main'}])));
 assert.throws(()=>resolveSource(input([a,a])));
 const d=resolveSource(input([a]));
 assert.equal(sourceBindingMatches(d,{candidate:'authority',revision:'c'.repeat(40),tree}),false);
});
test('non-source target needs evidence; source decisions do not prove route enforcement',()=>{
 assert.throws(()=>resolveSource(input([],{intent:'non-source'})));
 assert.equal(resolveSource(input([],{intent:'non-source',nonSourceEvidenceRef:'EV-public'})).status,'NOT_APPLICABLE');
 assert.equal(resolveSource(input([probe('authority','authority')])).status,'FETCH_PINNED_AUTHORITY');
});
