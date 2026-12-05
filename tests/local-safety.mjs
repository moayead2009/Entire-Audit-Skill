// Developer-only fixture boundary. Never install this as an agent runtime.
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

export function fixtureFetch(base,path,options={}) {
  let origin,url;
  try {
    origin=new URL(base);
    if(origin.protocol!=='http:'||origin.hostname!=='127.0.0.1'||!origin.port||
        origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash||
        typeof path!=='string'||!path.startsWith('/')||path.startsWith('//')) throw Error();
    url=new URL(path,origin);
    if(url.origin!==origin.origin||url.username||url.password||url.hash) throw Error();
    if(!options||typeof options!=='object'||Object.keys(options).some(k=>!['method','headers','body'].includes(k))) throw Error();
  } catch { throw Error('Non-loopback or unsupported fixture request rejected'); }
  return fetch(url,{method:options.method,headers:options.headers,body:options.body,
    redirect:'error',signal:AbortSignal.timeout(5000)});
}

export function fixtureCli(kind,input) {
  const scripts={redact:['scripts/redact.mjs'],records:['scripts/records.mjs','reconcile']};
  if(!Object.hasOwn(scripts,kind)||typeof input!=='string') throw Error('Unsupported fixture CLI');
  const root=fileURLToPath(new URL('../',import.meta.url));
  const [script,...args]=scripts[kind];
  // Never inherit NODE_OPTIONS, provider tokens, proxy configuration, or PATH.
  const env={NODE_ENV:'test'};
  if(process.platform==='win32'&&process.env.SystemRoot)env.SystemRoot=process.env.SystemRoot;
  return spawnSync(process.execPath,[resolve(root,script),...args],{
    cwd:root,env,shell:false,input,encoding:'utf8',timeout:10000,maxBuffer:1024*1024,windowsHide:true
  });
}
