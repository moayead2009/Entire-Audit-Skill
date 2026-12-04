import fs from 'node:fs';
import {createHash} from 'node:crypto';
const files=['references/sections-01-42.md','references/sections-43-70.md'];
const heading=/^#{2,3} (?:Part [12] Section \d+|Expansion Part [12] Section \d+|\d+\. |Expansion Section \d+ )/;
export function buildIndex(){
 const manifest=[],checklist=[],index=['# Reference index','','Read the governing contracts and both preambles first. Follow the batch protocol in EXECUTION-PROTOCOL.md. All applicable base and expansion sections remain mandatory. Ranges are 1-based inclusive.',''];
 for(const file of files){
  const lines=fs.readFileSync(file,'utf8').split('\n'),heads=lines.flatMap((l,i)=>heading.test(l)?[[i,l.replace(/^#+ /,'')]]:[]);
  index.push('## '+file.split('/').pop(),'','Preamble: lines 1–'+heads[0][0],'','| Section | Lines |','|---|---|');
  for(let j=0;j<heads.length;j++){const [i,h]=heads[j],end=heads[j+1]?.[0]??lines.length;
   const id=h.match(/^(Expansion )?Part ([12]) Section (\d+)/);const other=h.match(/^(Expansion Section )?(\d+)/);
   const key=id?'P'+id[2]+'-'+id[3]+(id[1]?'-X':'-B'):'S'+other[2]+(other[1]?'-X':'-B');
   const x={file,heading:h,start:i+1,end};manifest.push(x);index.push('| '+h+' | '+(i+1)+'–'+end+' |');
   const body=lines.slice(i,end).join('\n'), obligations=[];let first=null;
   const flush=last=>{if(first===null)return;const text=lines.slice(first,last+1).join('\n');obligations.push({id:key+'-C'+String(obligations.length+1).padStart(3,'0'),start:first+1,end:last+1,sha256:createHash('sha256').update(text).digest('hex'),test_type_mentions:[...new Set(text.match(/\\bT(?:0[1-9]|1[0-9]|20)\\b/g)??[])].sort()});first=null};
   for(let n=i+1;n<end;n++){if(!lines[n].trim()){flush(n-1);continue}if(/^[-*] |^\\d+\\. /.test(lines[n]))flush(n-1);if(first===null)first=n}flush(end-1);
   checklist.push({...x,id:key,sha256:createHash('sha256').update(body).digest('hex'),mandatory_if_applicable:true,source_required:true,source_chunks:obligations});
  }index.push('');
 }
 return {manifest,checklist,index:index.join('\n')+'\n'};
}
if(process.argv.includes('--write')){const x=buildIndex();for(const key of ['manifest','checklist'])fs.writeFileSync('references/'+key+'.json',JSON.stringify(x[key],null,2)+'\n');fs.writeFileSync('references/INDEX.md',x.index)}
