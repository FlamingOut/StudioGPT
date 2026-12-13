import assert from 'node:assert/strict';
import test from 'node:test';
import {Session} from '../bridge/src/session.ts';

test('English is the default and switching languages preserves the chat thread', async()=>{
  const prompts:string[]=[];
  let threads=0;
  const codex={async call(method:string,params:any){
    if(method==='account/read') return {account:{type:'chatgpt'}};
    if(method==='thread/start'){ threads++; return {thread:{id:'chat'}}; }
    if(method==='turn/start'){
      prompts.push(params.input[0].text);
      return {turn:{id:'turn'}};
    }
  }};
  const session=new Session(codex,{},'.',()=>{});
  for(const language of [undefined,'ru','en','unsupported']){
    await session.start({mode:'Chat',limit:1,text:'Hello',language});
    await session.receive({method:'turn/completed',params:{threadId:'chat',turn:{id:'turn',status:'completed'}}});
    assert.ok(prompts.at(-1)?.startsWith(language==='ru'?'Отвечай на русском.':'Reply in English.'));
    assert.ok(session.events.at(-1).text.startsWith(language==='ru'?'Ответ завершён.':'Reply complete.'));
  }
  assert.equal(threads,1);
});
