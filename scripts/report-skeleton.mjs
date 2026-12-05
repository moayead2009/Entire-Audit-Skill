// Intentionally emits only IDs and counts. No arbitrary evidence text crosses into model context.
const titles=['Executive summary','Audit statistics','Launch readiness','Audit category breakdown','Critical P0','High P1','Medium P2','Low P3','Style/UI/UX','General improvements','Missing essential features','Unused components','Optional feature suggestions','Blocked / unverified / owner decisions','Post-launch backlog','Implementation roadmap','Next task','Evidence and limitations'];
const safeId=id=>typeof id==='string'&&/^(ISSUE|FEATURE|IMP|CLEANUP|SUGGESTION)-[0-9]+$/.test(id)?id:'[invalid ID]';
export function reportSkeleton(records,result){
 if(result.errors.length)throw Error('Invalid ledger');
 return '# Reconciled report skeleton — NOT a completed audit\n\n'+titles.map((title,i)=>{
  let body='Populate from authorized sanitized records; do not invent evidence or verdicts.';
  if(i===1)body='| Total | Required | Pass | Fail | Blocked | Not Run | N/A | Executed coverage |\n|---|---|---|---|---|---|---|---|\n| '+[result.total,result.required,result.counts.Pass,result.counts.Fail,result.counts.Blocked,result.counts['Not Run'],result.counts['N/A'],result.coverage===null?'N/A':result.coverage.toFixed(1)+'%'].join(' | ')+' |\n\nUnique findings: '+result.findings+'; suggestions: '+result.suggestions+'; unchecked: '+result.unchecked;
  if(i>=4&&i<=7||i===14)body=records.findings.filter(x=>x.severity==='P'+(i===14?4:i-4)).map(x=>safeId(x.id)).join(', ')||'None.';
  if(i===15)body='Active: '+(records.stages??[]).flatMap(x=>x.ids).map(safeId).join(', ')+'; history: '+(records.history??[]).flatMap(x=>x.ids).map(safeId).join(', ');
  return '## '+(i+1)+'. '+title+'\n\n'+body;
 }).join('\n\n')+'\n';
}
