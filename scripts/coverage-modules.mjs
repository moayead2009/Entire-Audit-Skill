import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';

const hash = text => createHash('sha256').update(text).digest('hex');
const source = file => fs.readFileSync(file, 'utf8').split('\n');
const controls = ['OPERATING-RULES','REPORT-FORMAT','EXECUTION-PROTOCOL','DESIGN-AND-PRODUCT','DOMAIN-ANNEXES','STARTUP-CONTRACT'];
export function buildModules() {
  const checklist = JSON.parse(fs.readFileSync('references/checklist.json', 'utf8'));
  const groups = new Map();
  for (const entry of checklist) {
    const topic = entry.id.replace(/-[BX]$/, '');
    const group = groups.get(topic) ?? [];
    group.push(entry);
    groups.set(topic, group);
  }
  const outputs = new Map();
  const summary = ['# Compact agent reference index','','Read the governing contracts and the two original preambles first. Load each applicable paired topic from the table in bounded batches; these generated files reproduce the exact original text and are an alternative to reading the corresponding original line ranges. Read either representation, not both. The detailed JSON checklist is for validator/CLI use; it is not mandatory to load it in chat.','','| Topic ID | Source topic | Paired source sections | Module | UTF-8 bytes | Approx. tokens (bytes/3) |','|---|---|---|---|---:|---:|'];
  for (const [topic, entries] of groups) {
    const sections = entries.map(entry => {
      const text = source(entry.file).slice(entry.start-1,entry.end).join('\n');
      if (hash(text)!==entry.sha256) throw Error('Stale source section '+entry.id);
      return '<!-- '+entry.id+' '+entry.file+':'+entry.start+'-'+entry.end+' -->\n'+text;
    });
    // Remove only identical consecutive blank lines in the wrapper, never unique source text.
    const text = '# '+topic+' — paired original source sections\n\nRead these exact source excerpts as part of their original files; source-relative paths resolve from references/. Governing contracts are linked in the compact index.\n\n'+sections.join('\n\n')+'\n';
    const file = 'references/domains/'+topic+'.md';
    outputs.set(file,text.replace(/\n+$/,'\n'));
    const bytes=Buffer.byteLength(outputs.get(file));
    summary.push('| '+topic+' | '+entries[0].heading.replace(/\|/g,'\\|')+' | '+entries.map(e=>e.id).join(', ')+' | [Read](domains/'+topic+'.md) | '+bytes+' | '+Math.ceil(bytes/3)+' |');
  }
  const obligations=[];
  for (const name of controls) {
    const file=name==='STARTUP-CONTRACT'?'STARTUP-CONTRACT.md':'references/'+name+'.md';
    const lines=source(file);
    const headings=lines.flatMap((line,i)=>/^#{1,2} /.test(line)?[i]:[]);
    headings.forEach((start,i)=>{
      const end=headings[i+1]??lines.length;
      const text=lines.slice(start,end).join('\n');
      obligations.push({id:'CONTROL-'+name+'-'+String(i+1).padStart(2,'0'),file,heading:lines[start].replace(/^#+ /,''),start:start+1,end,sha256:hash(text)});
    });
  }
  summary.push('','## Governing and annex obligations','','Track the following source blocks independently. Only explicitly elective portions may be disabled.','', '| ID | Source | Lines |','|---|---|---|');
  for(const o of obligations)summary.push('| '+o.id+' | ['+o.heading+']('+(o.file==='STARTUP-CONTRACT.md'?'../STARTUP-CONTRACT.md':path.basename(o.file))+') | '+o.start+'–'+o.end+' |');
  outputs.set('references/AGENT-INDEX.md',summary.join('\n')+'\n');
  outputs.set('references/control-checklist.json',JSON.stringify(obligations,null,2)+'\n');
  return outputs;
}
export function checkModules(write=false) {
  const outputs=buildModules();
  if(write)fs.mkdirSync('references/domains',{recursive:true});
  for(const [file,text] of outputs){
    if(write)fs.writeFileSync(file,text);
    else if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==text)throw Error('Stale generated module: '+file);
  }
  if(fs.readdirSync('references/domains').filter(f=>f.endsWith('.md')).length!==[...outputs.keys()].filter(f=>f.startsWith('references/domains/')).length)throw Error('Unexpected domain modules');
  return outputs.size;
}
if(process.argv.includes('--write'))console.log('Generated',checkModules(true),'coverage artifacts');
