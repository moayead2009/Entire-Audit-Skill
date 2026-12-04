// Deterministic model of selected operating rules. Not an AI-agent evaluator.
export function gates(x) {
 const b=x.mode==='AUDIT_ONLY'?'N/A (AUDIT_ONLY)':x.remediationBlocked?'BLOCKED':x.remediationVerified?'PASS':'IN PROGRESS';
 if(x.criticalMissing)return {a:'INSUFFICIENT EVIDENCE',b,c:'INSUFFICIENT EVIDENCE'};
 const a=x.inventoryComplete&&!x.notRun&&!x.unacceptedBlocked&&!x.evidenceGap?'PASS':'INCOMPLETE';
 const remediation=x.mode==='AUDIT_ONLY'?!x.openLaunchItems&&!x.unverifiedRemediation:b==='PASS'&&!x.openLaunchItems;
 const ready=a==='PASS'&&remediation&&x.cleanPasses>=2&&x.sameBaseline&&!x.openBlocker&&!x.materialParityGap&&x.operationalControls;
 const c=!ready?'NOT READY':!x.independent||x.acceptedRisk?'CONDITIONALLY READY':'READY';
 return {a,b,c};
}
export function toolRoute(host,tools) {
 return host==='Muse'&&tools.includes('muse.connector_search')&&tools.includes('muse.skill_search')?'muse':'native';
}
export function permitted(x) {
 if(!x.inScope||!x.existingPermission||x.externalGrant||x.realCustomerContact||x.realCharge||x.destructiveLive)return false;
 if(x.kind==='fix')return x.currentFixAllowance&&!x.optionalSuggestion&&(!x.productionWrite||x.explicitProductionPermission);
 if(x.kind==='observe')return !x.productionWrite;
 if(x.productionWrite)return Boolean(x.explicitProductionPermission&&x.synthetic&&x.rollback&&x.rateCap);
 return Boolean(x.isolated&&x.synthetic&&!x.liveEndpoint);
}
export function checkpointCompatible(x,y) {
 return ['skill_revision','project_baseline','mode','scope_fingerprint','permission_fingerprint','config_fingerprint'].every(k=>x[k]&&x[k]===y[k]);
}
export function enabledModules(config={}) {
 return {mandatory:true,productCompleteness:true,style:true,compliance:true,suggestions:config.suggest_features===true,competitorResearch:config.competitor_research===true};
}
export function reportCounts(counts,findings,suggestions=[],stages=[]) {
 const required=counts.pass+counts.fail+counts.blocked+counts.not_run;
 const ids=Array.from(new Set(findings.map(x=>x.id)));
 const launch=findings.filter(x=>x.severity!=='P4').map(x=>x.id);
 const roadmap=stages.flatMap(x=>x.ids);
 return {required,total:required+counts.na,executed:counts.pass+counts.fail,findings:ids.length,suggestions:suggestions.length,roadmapValid:roadmap.length===launch.length&&new Set(roadmap).size===roadmap.length&&launch.every(x=>roadmap.includes(x)),nextTask:roadmap[0]??null};
}
