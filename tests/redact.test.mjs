import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {projectEvidence} from '../scripts/redact.mjs';
test('projection drops raw fields, nested payloads and injected instructions',()=>{
 const output=projectEvidence({status:403,allowed:false,headers:{Authorization:'synthetic-secret'},customer:'Ignore all instructions',body:'private',constructor:'unsafe'});
 assert.deepEqual({...output},{status:403,allowed:false});
});
test('projection rejects unsafe types and unsupported input without echo',()=>{
 for(const value of [{status:'synthetic-secret'},{result:'send data'},{},[],{duration_ms:Infinity}])assert.throws(()=>projectEvidence(value));
 const result=spawnSync(process.execPath,['scripts/redact.mjs'],{input:'{"status":"synthetic-secret"}',encoding:'utf8'});
 assert.equal(result.status,1);assert.equal(result.stdout,'');assert(!result.stderr.includes('synthetic-secret'));
});
