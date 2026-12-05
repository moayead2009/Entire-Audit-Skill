import test from 'node:test';
import assert from 'node:assert/strict';
import {reconcileTrackedInventory} from '../scripts/inventory-reconcile.mjs';
const expected={revision:'a'.repeat(40),tree:'b'.repeat(40),baseline:'c'.repeat(64)};
const tree=(paths)=>({...expected,entries:paths.map(path=>({path,mode:'100644'}))});
const row=(relative,status='SCREENED_COPY',kind='file')=>({relative,status,kind,sha256:'d'.repeat(64)});
const manifest=entries=>({baseline:expected.baseline,entries});
test('counts tracked descendants of excluded subtrees without equating subtree units and files',()=>{
 const r=reconcileTrackedInventory(tree(['app/a.js','storage/a','storage/b','private.env','missing.js']),manifest([row('app/a.js'),row('storage','BLOCKED_SUBTREE','directory'),row('private.env','BLOCKED_SENSITIVE_NAME'),row('generated.js')]),expected);
 assert.equal(r.tracked_entries,5);assert.equal(r.screened_tracked,1);assert.equal(r.withheld_tracked,1);assert.equal(r.within_excluded_subtrees,2);
 assert.equal(r.missing_tracked,1);assert.equal(r.untracked_inventory_units,1);assert.equal(r.reconciled,false);assert.equal(r.preparation_fraction,.2);
});
test('reconciles complete pinned inventory, but never claims semantic audit completion',()=>{
 const r=reconcileTrackedInventory(tree(['app.js','data/a','data/b']),manifest([row('app.js'),row('data','BLOCKED_SUBTREE','directory')]),expected);
 assert.equal(r.reconciled,true);assert.equal(r.not_screened_tracked,2);assert.equal(r.semantic_unreviewed_tracked,3);assert.equal(r.semantic_review_complete,false);
 assert.equal(r.preparation_fraction,1/3);
});
test('rejects mismatched baselines, duplicate paths and falsely screened links',()=>{
 assert.throws(()=>reconcileTrackedInventory(tree(['a','a']),manifest([row('a')]),expected));
 assert.throws(()=>reconcileTrackedInventory(tree(['a']),manifest([row('a'),row('a')]),expected));
 assert.throws(()=>reconcileTrackedInventory(tree(['a']),manifest([row('a')]),{...expected,baseline:'e'.repeat(64)}));
 const t=tree(['link']);t.entries[0].mode='120000';
 assert.equal(reconcileTrackedInventory(t,manifest([row('link')]),expected).reconciled,false);
});
