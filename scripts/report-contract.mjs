import {continuationDecision} from './audit-runner.mjs';
import assert from 'node:assert/strict';
export const reportTitles=['Executive summary','Audit statistics','Launch readiness','Audit category breakdown','Critical P0','High P1','Medium P2','Low P3','Style/UI/UX','General improvements','Missing essential features','Unused components','Optional feature suggestions','Blocked / unverified / owner decisions','Post-launch backlog','Implementation roadmap','Next task','Evidence and limitations'];
const headers={1:'Field | Value',2:'Total | Required | Pass | Fail | Blocked | Not Run | N/A | Executed coverage',3:'Gate | Exact verdict | Evidence / reason / conditions',4:'Category | Required | Pass | Fail | Blocked | Not Run | N/A | Finding IDs',13:'SUGGESTION ID | Feature / user | Benefit / business value | Complexity / cost | Dependencies / risk | Evidence / success metric',14:'Test or finding ID | Status | Attempts and exact blocker | Owner | Next action',15:'ID | Type | P4 item | Rationale',16:'Stage | Objective | Task IDs | Dependencies | Status',17:'Field | Details'};
for(let i=5;i<=8;i++)headers[i]='ID / type | Category / location | Finding / impact | Launch blocker | Status | Evidence | Proposed fix';
for(let i=9;i<=12;i++)headers[i]='Finding ID | Location | Summary / proposed action';
export function validateExample(text,name,version){
 const sections=[...text.matchAll(/^## (\d+)\. (.+)$/gm)];
 assert.deepEqual(sections.map(x=>x[2]),reportTitles,name+' titles');
 assert(text.includes(version),name+' stale version');
 for(let i=0;i<sections.length;i++){
  assert.equal(Number(sections[i][1]),i+1);
  const body=text.slice(sections[i].index,sections[i+1]?.index??text.length);
  const rows=body.split('\n').filter(l=>l.startsWith('|'));
  if(!rows.length){assert(![1,2,3,4,16,17].includes(i+1),name+' required table '+(i+1));continue;}
  assert.equal(rows[0],'| '+headers[i+1]+' |',name+' header '+(i+1));
  const count=rows[0].split('|').length;
  for(const row of rows)assert.equal(row.split('|').length,count,name+' table width '+(i+1));
 }
}

// A host must call this before publishing a report as a completed audit.
export function assertCompleteAuditReport(plan,receipts,observation) {
  const decision=continuationDecision(plan,receipts,observation);
  if(decision.action!=='COMPLETE') throw Error('Completed audit report rejected: outstanding or unverified work');
  return decision;
}
