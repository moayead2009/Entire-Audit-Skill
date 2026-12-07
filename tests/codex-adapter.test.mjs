import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {validatePackets,parseReview,createCodexDispatcher} from '../integrations/codex-adapter.mjs';
import {runCodexHost} from '../integrations/codex-host.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const batch=[{item:{id:'FILE-1',kind:'FILE',binding:sha('one')},locator:{start:1,end:2}}];
const p={id:'FILE-1',binding:sha('one'),start:1,end:2,text:'one\ntwo',contentDigest:sha('one\ntwo')};
const answer={reviews:[{id:'FILE-1',binding:sha('one'),summary:'Synthetic observation',observations:[{line:2,description:'Evidence'}]}]};
const completed=JSON.stringify({type:'turn.completed'});
test('Codex transport rejects altered or mismatched sanitized packet',()=>{
  assert.doesNotThrow(()=>validatePackets(batch,[p]));
  assert.throws(()=>validatePackets(batch,[{...p,text:'other'}]));
  assert.throws(()=>validatePackets(batch,[{...p,end:3}]));
  assert.throws(()=>validatePackets(batch,[{...p,path:'/private/other'}]));
  assert.throws(()=>validatePackets(batch,[p],1));
  assert.throws(()=>validatePackets(batch,[{...p,text:'one',contentDigest:sha('one')}]));
});
test('Codex output must match every exact work ID/range and completed turn',()=>{
  assert.deepEqual(parseReview(completed,answer,batch),answer.reviews);
  assert.throws(()=>parseReview('',answer,batch));
  assert.throws(()=>parseReview(completed,{reviews:[]},batch));
  assert.throws(()=>parseReview(completed,{reviews:[{...answer.reviews[0],id:'OTHER'}]},batch));
  assert.throws(()=>parseReview(completed,{reviews:[{...answer.reviews[0],observations:[{line:3,description:'Out of range'}]}]},batch));
  assert.throws(()=>parseReview(completed+'\n'+JSON.stringify({type:'item.completed',item:{type:'command_execution'}}),answer,batch));
});
test('model response never becomes receipt without independent host verifier',async()=>{
  const review={review:async()=>answer.reviews};
  const dispatch=createCodexDispatcher({reviewer:review,preparePacket:async()=>p,
    verifyAndPersistReview:async()=>null,dispatchNonModel:async()=>{throw Error('Unexpected')}});
  await assert.rejects(dispatch(batch,{}));
});
test('runtime tests and withheld files are not sent to the model',async()=>{
  const testItem={item:{id:'TEST-1',kind:'TEST',binding:sha('test')},locator:{}};
  let modelCalls=0,nativeCalls=0;
  const dispatch=createCodexDispatcher({reviewer:{review:async()=>{modelCalls++;return answer.reviews}},
    preparePacket:async()=>null,verifyAndPersistReview:async()=>{throw Error('Unexpected')},
    dispatchNonModel:async({item})=>{nativeCalls++;return {id:item.id,binding:item.binding,status:'BLOCKED'}}});
  const r=await dispatch([...batch,testItem],{});
  assert.equal(modelCalls,0);assert.equal(nativeCalls,2);assert.equal(r.length,2);
});
test('native launch fails closed without a verified queue and trusted host bridge',async()=>{
  await assert.rejects(runCodexHost({queue:{},host:null,codex:{}}));
});
