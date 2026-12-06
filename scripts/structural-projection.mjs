// Safe structural projection for the verified private preparation. It emits
// only fixed vocabulary, opaque IDs and numeric line locations. It is NOT
// a source sanitizer, a complete semantic review or a raw-code read route.
const vocabulary=new Set(['if','else','for','while','switch','case','try','catch','finally','throw','return','await','async','function','class','extends','import','export','const','let','var','new','public','private','protected','static','interface','type','def','lambda','with','except','raise','yield','select','insert','update','delete','where','join','grant','revoke','create','alter','drop']);
const opKeys={ '===':'strict-equal','!==':'strict-not-equal','==':'equal','!=':'not-equal','=':'assignment','&&':'and','||':'or','=>':'arrow','?':'conditional','+':'plus','-':'minus','*':'multiply','/':'divide','<':'less','>':'greater','!':'not','&':'bit-and','|':'bit-or' };
const punctuation={'{':'brace-open','}':'brace-close','(':'paren-open',')':'paren-close','[':'bracket-open',']':'bracket-close',';':'semicolon',',':'comma',':':'colon','.':'dot'};
export function structuralPage(text,start,count){
 if(typeof text!=='string'||text.includes('\0')||!Number.isSafeInteger(start)||start<1||!Number.isSafeInteger(count)||count<1||count>100)throw Error('Invalid structural page');
 const lines=text.length?text.split(/\r\n|\n|\r/):[];
 if(lines.length&&start>lines.length||!lines.length&&start!==1)throw Error('Invalid structural range');
 const rows=[];
 for(let i=start-1;i<Math.min(lines.length,start-1+count);i++){
   const line=lines[i],keywords=new Set(),operators=new Set(),punctuationKinds=new Set();
   // Entire literals, identifiers and comment bodies are never returned.
   // No promise that this generic lexer understands every language.
   const tokens=line.matchAll(/(?:'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|[\x60](?:\\.|[^\x60\\])*[\x60])|(?:\/\/.*|#.*)|(?:[A-Za-z_$][A-Za-z0-9_$]*)|(?:===|!==|==|!=|&&|\|\||=>|[=?!+\-*/<>&|])|[{}()[\];,:.]/g);
   for(const [t] of tokens){
     const k=t.toLowerCase();
     if(vocabulary.has(k))keywords.add(k);
     else if(Object.hasOwn(opKeys,t))operators.add(opKeys[t]);
     else if(Object.hasOwn(punctuation,t))punctuationKinds.add(punctuation[t]);
   }
   rows.push({line:i+1,keywords:[...keywords],operators:[...operators],punctuation:[...punctuationKinds]});
 }
 return {kind:'STRUCTURAL_INDICATORS_ONLY',total_lines:lines.length,start_line:start,end_line:rows.length?rows.at(-1).line:null,next_start_line:start-1+rows.length<lines.length?start+rows.length:null,rows,raw_content_emitted:false,semantic_review_complete:false};
}
