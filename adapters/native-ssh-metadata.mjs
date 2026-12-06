// Metadata-only OpenSSH config projection. No SSH command execution,
// private-key reads, host trust modifications, or authentication attempts.
import fs from 'node:fs';
import path from 'node:path';
import {createHmac,timingSafeEqual} from 'node:crypto';
import {isIP} from 'node:net';
import {read,canonical,fail} from './native-source.mjs';
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,80}$/.test(x);
const hostname=x=>typeof x==='string'&&x.length<=253&&(isIP(x)||x.split('.').every(p=>/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(p)));
function glob(p,h){
 if(!/^[A-Za-z0-9.*?_-]+$/.test(p))fail('UNSUPPORTED_HOST_PATTERN');
 return new RegExp('^'+p.replace(/\./g,'\\.').replace(/\*/g,'.*').replace(/\?/g,'.')+'$','i').test(h);
}
function match(patterns,h){
 let positive=false;
 for(const p of patterns){
   if(p.startsWith('!')){if(glob(p.slice(1),h))return false;}
   else if(glob(p,h))positive=true;
 }
 return positive;
}
function tokenize(line){
 // Deliberately limited non-executing syntax. No expansion except approved
 // literal home-relative paths. Unknown syntax is not silently ignored.
 const out=[];let token='',quote=false,started=false;
 for(const c of line){
   if(c==='"'){quote=!quote;started=true;continue;}
   if(c==='\\'||c==="'"||/[\u0000-\u0008\u000b-\u001f]/.test(c))fail('UNSUPPORTED_SSH_SYNTAX');
   if(!quote&&c==='#')break;
   if(!quote&&(/\s/.test(c)||(!out.length&&c==='='))){
     if(started){out.push(token);token='';started=false;}
   }else{token+=c;started=true;}
 }
 if(quote)fail('UNSUPPORTED_SSH_SYNTAX');if(started)out.push(token);
 if(out[1]==='=')out.splice(1,1);return out;
}
function literalPath(value,home){
 if(typeof value!=='string'||value.length>4096||/[%$*?[\]\u0000-\u001f]/.test(value))fail('UNSUPPORTED_SSH_PATH');
 if(value.startsWith('~/'))value=path.join(home,value.slice(2));
 if(!path.isAbsolute(value))fail('UNSUPPORTED_SSH_PATH');
 return path.resolve(value);
}
const scalar=new Set(['user','hostname','port','userknownhostsfile']);
const commands=new Set(['proxycommand','proxyjump','localcommand','remotecommand','knownhostscommand','permitlocalcommand','controlpath','controlmaster','identityagent','canonicalizehostname','pkcs11provider','securitykeyprovider','localforward','remoteforward','dynamicforward']);
const known=new Set(['serveraliveinterval','serveralivecountmax','connecttimeout','connectionattempts','batchmode','identitiesonly','stricthostkeychecking','passwordauthentication','kbdinteractiveauthentication','pubkeyauthentication','forwardagent','forwardx11','requesttty','compression','loglevel','addressfamily','tcpkeepalive','updatehostkeys','verifyhostkeydns','checkhostip','hashknownhosts','globalknownhostsfile','preferredauthentications','hostkeyalgorithms','pubkeyacceptedalgorithms','ciphers','macs','kexalgorithms','ipqos','fingerprinthash','addkeystoagent','usekeychain']);
function parseConfig(profile){
 const fields=['id','alias','authorityHost','authorityPort','config','includes','home','trustFiles','identityLocators','associationRef'];
 if(!profile||Object.keys(profile).some(k=>!fields.includes(k))||fields.some(k=>!Object.hasOwn(profile,k))||
   !id(profile.id)||!id(profile.associationRef)||!hostname(profile.alias)||!hostname(profile.authorityHost)||
   !Number.isInteger(profile.authorityPort)||profile.authorityPort<1||profile.authorityPort>65535||
   !Array.isArray(profile.includes)||profile.includes.length>20||!Array.isArray(profile.trustFiles)||profile.trustFiles.length>8||
   !Array.isArray(profile.identityLocators)||profile.identityLocators.length>8)fail('INVALID_SSH_METADATA_SCOPE');
 const home=canonical(profile.home,'dir'),config=canonical(profile.config,'file'),includes=new Set(profile.includes.map(p=>canonical(p,'file')));
 const trustFiles=new Set(profile.trustFiles.map(p=>canonical(p,'file')));
 // Locator comparison only. Never open or parse identity files.
 const identityLocators=new Set(profile.identityLocators.map(p=>{if(typeof p!=='string'||!path.isAbsolute(p))fail('INVALID_IDENTITY_LOCATOR');return path.resolve(p);}));
 const values=new Map(),identities=[];let active=true,matched=false,visits=0;
 const stack=new Set();
 function visit(file,depth=0){
   if(depth>8||stack.has(file)||++visits>30)fail('SSH_INCLUDE_LIMIT');stack.add(file);
   for(const raw of new TextDecoder('utf-8',{fatal:true}).decode(read(file,1024*1024)).split(/\r?\n/)){
     const parts=tokenize(raw);if(!parts.length)continue;const key=parts.shift().toLowerCase();
     if(key==='host'){if(!parts.length)fail('INVALID_HOST_BLOCK');active=match(parts,profile.alias);if(active)matched=true;continue;}
     if(key==='match')fail('MATCH_DIRECTIVE_REQUIRES_REVIEW'); // never evaluate
     if(!active)continue;
     if(key==='include'){
       if(!parts.length)fail('INVALID_INCLUDE');
       for(const item of parts){const f=literalPath(item,home);if(!includes.has(f))fail('UNAPPROVED_INCLUDE');visit(f,depth+1);}continue;
     }
     if(commands.has(key)){
       if(parts.length!==1||!['none','no'].includes(parts[0].toLowerCase()))fail('COMMAND_CAPABLE_DIRECTIVE_REQUIRES_REVIEW');
       continue;
     }
     if(scalar.has(key)){if(parts.length!==1)fail('UNSUPPORTED_SSH_VALUE');if(!values.has(key))values.set(key,parts[0]);continue;}
     if(key==='identityfile'){if(parts.length!==1)fail('UNSUPPORTED_SSH_VALUE');identities.push(literalPath(parts[0],home));continue;}
     if(!known.has(key))fail('UNSUPPORTED_SSH_DIRECTIVE');
   }
   stack.delete(file);
 }
 visit(config);
 if(!matched)fail('PROJECT_ALIAS_NOT_CONFIGURED');
 const principal=values.get('user');
 if(typeof principal!=='string'||!/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,63}$/.test(principal))fail('CONFIGURED_PRINCIPAL_REQUIRED');
 const endpoint=values.get('hostname')??profile.alias,port=Number(values.get('port')??22);
 if(!hostname(endpoint)||endpoint.toLowerCase()!==profile.authorityHost.toLowerCase()||port!==profile.authorityPort)fail('CURRENT_ENDPOINT_MISMATCH');
 const trust=values.has('userknownhostsfile')?literalPath(values.get('userknownhostsfile'),home):path.join(home,'.ssh','known_hosts');
 if(!trustFiles.has(trust))fail('EXACT_TRUST_FILE_NOT_AUTHORIZED');
 const configured=[...new Set(identities)];
 if(!configured.length||configured.some(x=>!identityLocators.has(x)))fail('IDENTITY_LOCATOR_NOT_AUTHORIZED');
 return {profile:profile.id,principal,endpoint,port,trust,identities:configured};
}
export function trustedHostMetadata(raw,endpoint,port){
 if(typeof raw!=='string'||raw.length>1024*1024||!hostname(endpoint)||!Number.isInteger(port))fail('INVALID_TRUST_METADATA');
 const target=port===22?endpoint:'['+endpoint+']:'+port;
 let exact=0,hashed=0,unresolved=0,revoked=false;
 for(const line of raw.split(/\r?\n/)){
   const s=line.trim();if(!s||s.startsWith('#'))continue;
   const pieces=s.split(/\s+/);let marker=null;if(pieces[0].startsWith('@'))marker=pieces.shift();
   if(pieces.length<3){unresolved++;continue;}
   const field=pieces[0];let found=false,isHashed=false;
   if(field.startsWith('|1|')){
     const parts=field.split('|');if(parts.length!==4){unresolved++;continue;}
     const salt=Buffer.from(parts[2],'base64'),stored=Buffer.from(parts[3],'base64');
     if(salt.length!==20||stored.length!==20){unresolved++;continue;}
     found=timingSafeEqual(stored,createHmac('sha1',salt).update(target).digest());isHashed=found;
   }else{
     const hosts=field.split(',');
     if(hosts.some(x=>/[*?!]/.test(x))){unresolved++;continue;}
     found=hosts.some(x=>x.toLowerCase()===target.toLowerCase());
   }
   if(found){
     if(marker==='@revoked')revoked=true;
     else if(marker)unresolved++;
     else if(isHashed)hashed++;else exact++;
   }
 }
 return {status:revoked?'REVOKED_MATCH':exact+hashed?'EXISTING_TRUST_CANDIDATE':'NO_EXACT_TRUST_CANDIDATE',exact_matches:exact,hashed_matches:hashed,unresolved_entries:unresolved,native_host_authentication_verified:false};
}
export function discoverSSHMetadata(scope){
 const profiles=scope.sshProfiles??[];
 if(!Array.isArray(profiles)||profiles.length>20)fail('INVALID_SSH_METADATA_SCOPE');
 const ids=new Set(),rows=[];
 for(const p of profiles){
   if(!p||!id(p.id)||ids.has(p.id))fail('INVALID_SSH_PROFILE');ids.add(p.id);
   try{
     const t=parseConfig(p),metadata=trustedHostMetadata(read(t.trust,1024*1024).toString('utf8'),t.endpoint,t.port);
     rows.push({profile:p.id,status:'CONFIGURED_METADATA_RESOLVED',explicit_principal:true,root_principal:t.principal==='root',identity_locator_count:t.identities.length,...metadata,credential_contents_read:false,login_attempted:false});
   }catch(e){rows.push({profile:p.id,status:'BLOCKED',reason:e.auditCode??'SSH_METADATA_UNAVAILABLE',login_attempted:false});}
 }
 return {status:'SSH_METADATA_ONLY',profiles:rows,authentication_verified:false,restricted_project_access_verified:false};
}
