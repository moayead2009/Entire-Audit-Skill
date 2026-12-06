// Developer-only reproducible packaging. No project data, subprocesses, network, or lifecycle scripts.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';

const root=fs.realpathSync(fileURLToPath(new URL('../',import.meta.url)));
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const inside=(parent,child)=>{
  const rel=path.relative(parent,child);
  return rel===''||(!path.isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+path.sep));
};
const allowedTop=new Set(['SKILL.md','STARTUP-CONTRACT.md','docs/NATIVE-ADAPTER.md','skill.yaml','LICENSE','NOTICE.md','runtime-package.json','package-lock.json','runtime-files.json','docs/RUNTIME-INSTALL.md','docs/STATIC-SETUP.md']);
const allowedHelpers=new Set(['scripts/redact.mjs','scripts/records.mjs','scripts/ledger-schema.mjs',
  'scripts/report-skeleton.mjs','scripts/report-contract.mjs','scripts/session-protocol.mjs',
  'scripts/scoped-evidence.mjs','scripts/onboarding.mjs','scripts/prepare-static.mjs','scripts/source-selection.mjs','scripts/remote-selection.mjs','scripts/discover-remote.mjs','scripts/inventory-reconcile.mjs','scripts/verify-runtime.mjs','scripts/structural-projection.mjs']);
const safePath=p=>typeof p==='string'&&/^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(p)&&!p.split('/').some(x=>x==='.'||x==='..');
const allowed=p=>safePath(p)&&(allowedTop.has(p)||allowedHelpers.has(p)||
  /^(?:references|schemas|templates)\/[A-Za-z0-9_.\/-]+\.(?:md|json)$/.test(p));
function approvedFiles(){
  const files=JSON.parse(fs.readFileSync(path.join(root,'runtime-files.json'),'utf8'));
  if(!Array.isArray(files)||files.some(p=>!allowed(p))||new Set(files).size!==files.length)throw Error('Invalid runtime file allowlist');
  for(const required of [...allowedTop,...allowedHelpers])if(!files.includes(required))throw Error('Missing required runtime file');
  const expected=[];
  for(const dir of ['references','schemas','templates']){
    function collect(relative){
      for(const entry of fs.readdirSync(path.join(root,relative),{withFileTypes:true})){
        const p=relative+'/'+entry.name;
        if(entry.isDirectory())collect(p);
        else if(entry.isFile()&&allowed(p))expected.push(p);
        else throw Error('Unexpected runtime content');
      }
    }
    collect(dir);
  }
  if(expected.some(p=>!files.includes(p)))throw Error('Incomplete runtime reference allowlist');
  return files.slice().sort();
}
export function buildRuntime(destination){
  const target=path.resolve(destination),parent=fs.realpathSync(path.dirname(target));
  const output=path.join(parent,path.basename(target));
  if(inside(root,output)||fs.existsSync(output))throw Error('Use a new directory outside the reviewed source checkout');
  const sourcePackage=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
  const runtimePackage=JSON.parse(fs.readFileSync(path.join(root,'runtime-package.json'),'utf8'));
  const lock=JSON.parse(fs.readFileSync(path.join(root,'package-lock.json'),'utf8'));
  if(runtimePackage.name!==sourcePackage.name||runtimePackage.version!==sourcePackage.version||
     runtimePackage.version!==lock.version||Object.hasOwn(runtimePackage,'scripts')||
     JSON.stringify(runtimePackage.dependencies)!==JSON.stringify(sourcePackage.dependencies)||
     JSON.stringify(runtimePackage.dependencies)!==JSON.stringify(lock.packages[''].dependencies)||
     Object.hasOwn(runtimePackage,'devDependencies'))
    throw Error('Runtime dependency manifest mismatch');
  const records=[];
  fs.mkdirSync(output,{mode:0o700});
  for(const relative of approvedFiles()){
    const source=path.join(root,relative),real=fs.realpathSync(source);
    if(!inside(root,real)||path.relative(source,real)!==''||!fs.lstatSync(source).isFile())throw Error('Runtime source is not a reviewed regular file');
    const targetName=relative==='runtime-package.json'?'package.json':relative;
    const to=path.join(output,targetName);
    fs.mkdirSync(path.dirname(to),{recursive:true,mode:0o700});
    fs.copyFileSync(source,to,fs.constants.COPYFILE_EXCL);
    const bytes=fs.readFileSync(to);
    records.push({path:targetName,bytes:bytes.length,sha256:digest(bytes),source:relative});
  }
  const manifest={format_version:1,files:records.sort((a,b)=>a.path.localeCompare(b.path,'en'))};
  fs.writeFileSync(path.join(output,'RUNTIME-MANIFEST.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx',mode:0o600});
  return manifest;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    if(process.argv.length!==3)throw Error('Use one new output directory');
    const result=buildRuntime(process.argv[2]);
    console.log('Runtime package built: '+result.files.length+' reviewed files');
    console.log('Retain independently: manifest SHA-256 '+digest(fs.readFileSync(path.join(process.argv[2],'RUNTIME-MANIFEST.json'))));
  }catch{console.error('Runtime packaging rejected; verify the reviewed source and use a new private destination.');process.exitCode=1;}
}
