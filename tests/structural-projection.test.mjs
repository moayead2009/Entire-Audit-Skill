import test from 'node:test';
import assert from 'node:assert/strict';
import {structuralPage} from '../scripts/structural-projection.mjs';
test('structural evidence returns fixed vocabulary and line locations, not identifiers or literal data',()=>{
 const text='const password = "SyntheticFixtureSecret123";\nconst email = "customer@example.invalid";\nif (account.allowed) return token;\n// synthetic private name\n';
 const p=structuralPage(text,1,2),q=structuralPage(text,3,2),out=JSON.stringify([p,q]);
 assert.equal(p.next_start_line,3);assert.equal(q.next_start_line,5);
 assert(!/SyntheticFixtureSecret|customer@example|account|password|token|private name/.test(out));
 assert.equal(p.semantic_review_complete,false);assert.equal(p.raw_content_emitted,false);
 assert.throws(()=>structuralPage(text,0,1));assert.throws(()=>structuralPage(text,99,1));assert.throws(()=>structuralPage(text,1,101));
});
