import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createHmac} from 'node:crypto';
import {discoverSSHMetadata} from '../adapters/native-ssh-metadata.mjs';
test('static authorized config resolves explicit principal and hashed known_hosts without executing directives or reading identity bytes',()=>{
 const dir=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'native-ssh-metadata-')));
 try{
   const config=path.join(dir,'config'),inc=path.join(dir,'included'),trust=path.join(dir,'known_hosts'),identity=path.join(dir,'unused-identity');
   const salt=Buffer.alloc(20,7),hashed=createHmac('sha1',salt).update('[127.0.0.1]:2222').digest('base64');
   fs.writeFileSync(trust,'|1|'+salt.toString('base64')+'|'+hashed+' ssh-ed25519 FIXTURE-KEY\n');
   const configPath=p=>p.split(path.sep).join('/');
   const content='Host fixture\n HostName 127.0.0.1\n Port 2222\n User fixture-user\n IdentityFile "'+configPath(identity)+'"\n UserKnownHostsFile "'+configPath(trust)+'"\n';
   fs.writeFileSync(inc,content);fs.writeFileSync(config,'Include "'+configPath(inc)+'"\n');
   const p={id:'fixture',alias:'fixture',authorityHost:'127.0.0.1',authorityPort:2222,config,includes:[inc],home:dir,trustFiles:[trust],identityLocators:[identity],associationRef:'approved-fixture'};
   const run=()=>discoverSSHMetadata({sshProfiles:[p]}).profiles[0];
   let r=run();assert.equal(r.status,'EXISTING_TRUST_CANDIDATE');assert.equal(r.hashed_matches,1);assert.equal(r.explicit_principal,true);assert.equal(r.login_attempted,false);
   assert(!JSON.stringify(r).includes('FIXTURE-KEY'));assert(!fs.existsSync(identity));
   fs.writeFileSync(inc,content.replace(' User fixture-user\n',''));assert.equal(run().reason,'CONFIGURED_PRINCIPAL_REQUIRED');
   fs.writeFileSync(inc,content.replace('127.0.0.1','127.0.0.2'));assert.equal(run().reason,'CURRENT_ENDPOINT_MISMATCH');
   fs.writeFileSync(inc,'Match exec "ignored"\n'+content);assert.equal(run().reason,'MATCH_DIRECTIVE_REQUIRES_REVIEW');
   fs.writeFileSync(inc,content+' ProxyCommand "ignored"\n');assert.equal(run().reason,'COMMAND_CAPABLE_DIRECTIVE_REQUIRES_REVIEW');
   fs.writeFileSync(inc,content);assert.equal(discoverSSHMetadata({sshProfiles:[{...p,includes:[]}]}).profiles[0].reason,'UNAPPROVED_INCLUDE');
   fs.writeFileSync(trust,'@revoked [127.0.0.1]:2222 ssh-ed25519 FIXTURE-KEY\n');assert.equal(run().status,'REVOKED_MATCH');
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
