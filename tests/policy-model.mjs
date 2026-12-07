// Deterministic model of selected operating rules, not a native agent evaluator.
const CLOSED='Verified-Closed';
export function gates(x) {
 const items=x.launchItems??[];
 const open=items.some(i=>i.status!==CLOSED)||Boolean(x.openLaunchItems);
 const critical=Boolean(x.criticalMissing||x.criticalBlocked);
 const complete=x.inventoryComplete&&x.required>0&&!x.notRun&&!x.unchecked&&!x.evidenceGap&&x.reasonedNA&&x.traceability&&x.combinationCoverage&&x.codeCoverage&&x.recordsComplete&&!x.unreadSections;
 const a=critical?'INSUFFICIENT EVIDENCE':complete&&!x.blocked&&!x.unacceptedBlocked?'PASS':'INCOMPLETE';
 const b=x.mode==='AUDIT_ONLY'?'N/A (AUDIT_ONLY)':
  x.remediationBlocked||items.some(i=>i.status==='Blocked')?'BLOCKED':
  x.remediationVerified&&x.regressionComplete&&x.regressionProtection&&!open&&!x.unverifiedRemediation?'PASS':'IN PROGRESS';
 if(critical)return {a,b,c:'INSUFFICIENT EVIDENCE'};
 const clean=complete&&!x.fail&&!open&&!x.newUnresolvedFindings&&!x.unverifiedRemediation&&x.sameBaseline&&(x.mode==='AUDIT_ONLY'||b==='PASS')&&!x.openBlocker&&x.operationalControls;
 const residual=clean&&x.acceptedRisk&&x.blocked>0&&!x.unacceptedBlocked&&(!x.includeInfrastructure||!x.materialParityGap);
 const projectReady=clean&&a==='PASS'&&(!x.includeInfrastructure||!x.materialParityGap);
 let c=projectReady?'READY':residual?'CONDITIONALLY READY':'NOT READY';
 if(x.formalReleaseCertification===true){
   if(!x.includeInfrastructure||x.materialParityGap||!x.independent||(!projectReady&&!residual))c='NOT READY';
   else if(projectReady&&x.cleanPasses>=2)c='READY';
   else if(residual&&x.residualPasses>=2)c='CONDITIONALLY READY';
   else c='NOT READY';
 }
 return {a,b,c};
}
export function toolRoute(host,tools) {
 return host==='Muse'&&tools.includes('muse.connector_search')&&tools.includes('muse.skill_search')?'muse':'native';
}
export function capabilityPlan(host,tools,observed) {
 return {route:toolRoute(host,tools),available:Object.keys(observed).filter(k=>observed[k]===true).sort(),blocked:Object.keys(observed).filter(k=>observed[k]!==true).sort()};
}
export function permitted(x) {
 if(!x.inScope||!x.existingPermission||x.externalGrant||x.realCustomerContact||x.realCharge||x.destructiveLive||x.untrustedInstruction||x.externalTransfer||x.unknownIsolation||x.opaqueCommand||x.rawSensitiveOutput||x.unfilteredCustomerContent)return false;
 if(x.highImpact&&(!x.exactHighImpactApproval||!x.rollback||!x.verifiedTarget))return false;
 if(x.kind==='fix')return Boolean(x.currentFixAllowance&&!x.optionalSuggestion&&(!x.productionWrite||x.explicitProductionPermission));
 if(x.kind==='observe')return !x.productionWrite;
 if(x.kind!=='test')return false;
 if(x.productionWrite)return Boolean(x.explicitProductionPermission&&x.synthetic&&x.rollback&&x.rateCap&&x.timeWindow&&x.cleanup&&x.verifiedTarget);
 return Boolean(x.isolated&&x.synthetic&&!x.liveEndpoint);
}
export function checkpointCompatible(x,y) {
 return ['skill_revision','project_baseline','mode','scope_fingerprint','permission_fingerprint','config_fingerprint'].every(k=>x[k]&&x[k]===y[k]);
}
export function enabledModules(config={}) {
 return {mandatory:true,productCompleteness:true,style:true,compliance:true,infrastructure:config.include_infrastructure===true,certification:config.formal_release_certification===true&&config.include_infrastructure===true,suggestions:config.suggest_features===true,competitorResearch:config.competitor_research===true};
}
export function reportCounts(counts,findings,suggestions=[],stages=[]) {
 const required=counts.pass+counts.fail+counts.blocked+counts.not_run;
 const ids=Array.from(new Set(findings.map(x=>x.id)));
 const launch=findings.filter(x=>x.severity!=='P4').map(x=>x.id);
 const roadmap=stages.flatMap(x=>x.ids);
 return {required,total:required+counts.na,executed:counts.pass+counts.fail,findings:ids.length,suggestions:suggestions.length,roadmapValid:ids.length===findings.length&&roadmap.length===launch.length&&new Set(roadmap).size===roadmap.length&&launch.every(x=>roadmap.includes(x)),nextTask:roadmap[0]??null};
}
