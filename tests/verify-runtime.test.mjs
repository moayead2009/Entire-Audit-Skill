import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {buildRuntime} from '../scripts/runtime-package.mjs';
import {verifyRuntime} from '../scripts/verify-runtime.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
const fixture=fn=>{
 const dir=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'verify-runtime-')));
 try{const p=path.join(dir,'runtime');buildRuntime(p);const m=path.join(p,'RUNTIME-MANIFEST.json');fn(p,m,hash(fs.readFileSync(m)));}finally{fs.rmSync(dir,{recursive:true,force:true});}
};
test('trusted manifest digest and exact package bytes are required',()=>fixture((p,m,h)=>{
 const result=verifyRuntime(p,h);assert.equal(result.original_sections,164);assert(result.verified_files>120);
 assert.equal(result.native_execution_verified,false);
 assert.throws(()=>verifyRuntime(p,''));
 fs.appendFileSync(path.join(p,'SKILL.md'),'tamper');
 assert.throws(()=>verifyRuntime(p,h),/FILE_DIGEST_MISMATCH/);
}));
test('empty and truncated manifests cannot verify even if caller supplies matching digest',()=>fixture((p,m)=>{
 fs.writeFileSync(m,JSON.stringify({format_version:1,files:[]}));
 assert.throws(()=>verifyRuntime(p,hash(fs.readFileSync(m))),/INCOMPLETE_MANIFEST/);
}));
test('extra files, changed manifest, and traversal records fail closed',()=>fixture((p,m,h)=>{
 const extra=path.join(p,'extra');fs.writeFileSync(extra,'fixture');assert.throws(()=>verifyRuntime(p,h),/EXTRA_OR_DUPLICATE_FILE/);fs.unlinkSync(extra);
 const a=JSON.parse(fs.readFileSync(m));a.files[0].path='../outside';fs.writeFileSync(m,JSON.stringify(a));
 assert.throws(()=>verifyRuntime(p,h),/MANIFEST_DIGEST_MISMATCH/);
 assert.throws(()=>verifyRuntime(p,hash(fs.readFileSync(m))),/INVALID_MANIFEST_RECORD/);
}));
test('missing files and substituted hardlinks fail closed',()=>fixture((p,m,h)=>{
 const f=path.join(p,'LICENSE'),other=path.join(path.dirname(p),'copy');fs.renameSync(f,other);fs.linkSync(other,f);
 assert.throws(()=>verifyRuntime(p,h),/UNSAFE_FILE/);
 fs.unlinkSync(f);assert.throws(()=>verifyRuntime(p,h),/INCOMPLETE_OR_CHANGED_PACKAGE/);
}));
