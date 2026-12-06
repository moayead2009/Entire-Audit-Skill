// Reviewed optional host adapter; run from a pinned trusted checkout.
// Scope and plan digests are external binding checks, not owner authorization.
import {loadScope,resolve,plan,native,fail} from './native-source.mjs';
import {setup,reconcile,detectRuntime,inventoryPage,structurePage} from './native-prepare.mjs';
import {verifyRuntime} from '../scripts/verify-runtime.mjs';
import {discoverSSHMetadata} from './native-ssh-metadata.mjs';
function main(){
 const [command,scopeFile,digest,extra,...rest]=process.argv.slice(2);
 if(command==='inventory-page'||command==='structure-page'){
   const scope=loadScope(scopeFile,digest);
   if(command==='inventory-page'&&rest.length===2&&rest.every(x=>/^\d+$/.test(x)))return inventoryPage(scope,digest,extra,Number(rest[0]),Number(rest[1]));
   if(command==='structure-page'&&rest.length===3&&rest.slice(1).every(x=>/^\d+$/.test(x)))return structurePage(scope,digest,extra,rest[0],Number(rest[1]),Number(rest[2]));
   fail('USAGE');
 }
 if(rest.length)fail('USAGE');
 if(command==='verify-runtime'){if(extra!==undefined)fail('USAGE');return verifyRuntime(scopeFile,digest);}
 const scope=loadScope(scopeFile,digest);
 if(scope.skill)verifyRuntime(scope.skill.root,scope.skill.manifestSha);
 if(command==='resolve-source'||command==='probe-access'){
   if(extra!==undefined)fail('USAGE');
   const decision=resolve(scope),p=plan(scope,digest,decision);
   const tools=[];
   if(command==='probe-access')for(const [kind,binary] of Object.entries(scope.tools)){
     try{
       if(kind==='ssh-keygen'){tools.push({tool:kind,status:'LOCATOR_VERIFIED_NOT_EXECUTED'});continue;}
       native(scope,kind,[kind==='ssh'?'-V':'--version'],{timeout:10000,limit:65536});
       tools.push({tool:kind,status:'CLIENT_AVAILABLE_NOT_AUDIT_ACCESS'});
     }catch{tools.push({tool:kind,status:'CLIENT_PROBE_BLOCKED'});}
   }
   return {status:decision.status,project:scope.project,round:scope.round,decision,tools,ssh_metadata:scope.sshProfiles?discoverSSHMetadata(scope):null,setup_plan:p,whole_agent_isolation_verified:false};
 }
 if(command==='discover-ssh'){if(extra!==undefined)fail('USAGE');return discoverSSHMetadata(scope);}
 if(command==='prepare-static')return setup(scope,digest,extra);
 if(command==='reconcile-inventory')return reconcile(scope,digest,extra);
 if(command==='detect-runtime')return detectRuntime(scope,digest,extra);
 fail('UNKNOWN_COMMAND');
}
try{
 const result=main();
 console.log(JSON.stringify(result));
 if(['PREPARATION_PARTIAL_OR_BLOCKED','AUTHORITY_UNVERIFIED','REJECTED'].includes(result.status))process.exitCode=2;
}catch(e){console.log(JSON.stringify({status:'REJECTED',code:e.auditCode??(/^[A-Z_]+$/.test(e.code??'')?e.code:'ADAPTER_REJECTED'),ready:false}));process.exitCode=1;}
