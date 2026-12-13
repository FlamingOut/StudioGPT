import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
import {Peer} from '../bridge/src/rpc.ts';
import {Studio} from '../bridge/src/studio.ts';
import {Session} from '../bridge/src/session.ts';
async function until(check:Function){
  for(let i=0;i<150;i++){if(check())return;await delay(20);}
  throw Error('Fixture timed out');
}
test('stdio agent request → approval → MCP result → image response → chat event',async()=>{
  const rpc=new Peer(process.execPath,[fileURLToPath(new URL('./fixture-app.mjs',import.meta.url))]);
  const studio=Object.create(Studio.prototype);
  studio.target='test-window';
  studio.tools=new Map(['multi_edit','screen_capture'].map(name=>[name,{name,inputSchema:{type:'object',properties:{studio_id:{type:'string'}}}}]));
  const calls=[];
  studio.raw=async(name,args)=>{
    calls.push({name,args});
    assert.equal(args.studio_id,'test-window');
    return {content:name==='screen_capture'?[{type:'image',mimeType:'image/png',data:'iVBORw0KGgo='}]:[{type:'text',text:'edit acknowledged'}]};
  };
  try{
    const s=new Session(rpc,studio,'.',()=>{});
    await s.start({text:'Добавь обработчик касания и запроси снимок',mode:'Build',limit:2});
    await until(()=>s.pending);
    assert.equal(calls.length,0);
    assert.match(s.pending.detail,/GetPlayerFromCharacter/);
    s.decide(s.pending.id,true);
    await until(()=>!s.busy);
    assert.deepEqual(calls.map(c=>c.name),['multi_edit','screen_capture']);
    assert.ok(s.events.some(e=>e.role==='Codex' && e.text==='fixture received image'));
  }finally{rpc.close();}
});
