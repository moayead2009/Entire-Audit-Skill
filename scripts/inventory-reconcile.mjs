// Reconcile trusted pinned-tree metadata against the private screening inventory.
// No filesystem, network, subprocess or source-content access. Input paths
// remain inside the trusted local runner; output contains only typed counts.
const fail=()=>{throw Error('Inventory reconciliation rejected');};
const oid=x=>typeof x==='string'&&/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(x);
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const validPath=p=>typeof p==='string'&&p.length>0&&p.length<=4096&&!p.includes('\0')&&!p.startsWith('/')&&!p.split('/').some(x=>!x||x==='.'||x==='..');
const statuses=new Set(['SCREENED_COPY','BLOCKED_SENSITIVE_NAME','BLOCKED_SENSITIVE_PATTERN','BLOCKED_SUBTREE','BLOCKED_LINK_OR_SPECIAL','BLOCKED_UNKNOWN_TYPE','BLOCKED_SIZE_OR_LINK','BLOCKED_BUDGET','BLOCKED_BINARY','BLOCKED_READ_OR_COPY']);
export function reconcileTrackedInventory(tree,manifest,expected){
 if(!tree||!manifest||!expected||!oid(expected.revision)||!oid(expected.tree)||!sha(expected.baseline)||
    tree.revision!==expected.revision||tree.tree!==expected.tree||manifest.baseline!==expected.baseline||
    !Array.isArray(tree.entries)||!Array.isArray(manifest.entries)||tree.entries.length>100000||manifest.entries.length>100000)fail();
 const tracked=new Map(),rows=new Map(),subtrees=new Set();
 for(const entry of tree.entries){
   if(!entry||!validPath(entry.path)||tracked.has(entry.path)||!['100644','100755','120000','160000'].includes(entry.mode))fail();
   tracked.set(entry.path,entry);
 }
 for(const row of manifest.entries){
   if(!row||!validPath(row.relative)||rows.has(row.relative)||!statuses.has(row.status)||!['file','directory','special'].includes(row.kind))fail();
   if(row.status==='BLOCKED_SUBTREE'){
     if(row.kind!=='directory')fail();subtrees.add(row.relative);
   }else if(row.kind==='directory')fail();
   if(row.status==='SCREENED_COPY'&&(row.kind!=='file'||!sha(row.sha256)))fail();
   rows.set(row.relative,row);
 }
 const counts={tracked_entries:tracked.size,screened_tracked:0,withheld_tracked:0,within_excluded_subtrees:0,missing_tracked:0,untracked_inventory_units:0,excluded_subtree_units:subtrees.size,invalid_screened_entry_types:0};
 for(const [name,entry] of tracked){
   const row=rows.get(name);
   if(row&&row.status!=='BLOCKED_SUBTREE'){
     if(row.status==='SCREENED_COPY'){
       if(!['100644','100755'].includes(entry.mode))counts.invalid_screened_entry_types++;
       else counts.screened_tracked++;
     }else counts.withheld_tracked++;
     continue;
   }
   // A gitlink is one tracked entry, never proof its nested repo was reviewed.
   let prefix=name,blocked=false;
   while(prefix){
     if(subtrees.has(prefix)){blocked=true;break;}
     const i=prefix.lastIndexOf('/');prefix=i<0?'':prefix.slice(0,i);
   }
   if(blocked)counts.within_excluded_subtrees++;
   else counts.missing_tracked++;
 }
 for(const [name,row] of rows){
   if(row.status==='BLOCKED_SUBTREE')continue;
   if(!tracked.has(name))counts.untracked_inventory_units++;
 }
 const accounted=counts.screened_tracked+counts.withheld_tracked+counts.within_excluded_subtrees;
 return {...counts,accounted_tracked:accounted,not_screened_tracked:counts.tracked_entries-counts.screened_tracked,semantic_unreviewed_tracked:counts.tracked_entries,
  reconciled:accounted===counts.tracked_entries&&counts.invalid_screened_entry_types===0,
  preparation_fraction:counts.tracked_entries?counts.screened_tracked/counts.tracked_entries:null,
  semantic_review_complete:false};
}
