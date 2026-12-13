import test from 'node:test';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {Session} from '../bridge/src/session.ts';
import {sceneCode} from '../bridge/src/scene.ts';
import {Studio,reads,writes,convert} from '../bridge/src/studio.ts';

function fixture() {
  const calls:any[]=[],log:any[]=[];
  const codex={send:()=>{},call:async(method:string)=>{
    calls.push(method);
    if(method==='account/read')return {account:{type:'chatgpt'}};
    if(method==='thread/start')return {thread:{id:'t'}};
    if(method==='turn/start')return {turn:{id:'u'}};
  }};
  const studio={target:'x',specs:(write:boolean)=>[...reads,...(write?writes:[])].map(name=>({name})),
    invoke:async(name:string,args:any)=>{calls.push([name,args]);return {success:true,contentItems:[{type:'inputText',text:'fixture'}]};}};
  const s=new Session(codex,studio,'.',(e:any)=>log.push(e));
  const start=(mode:string)=>s.start({text:'Проверка',mode,limit:2,language:'ru'});
  const invoke=(tool:string,args={})=>s.tool({threadId:'t',turnId:'u',tool,arguments:args});
  return {s,calls,log,start,invoke};
}
test('opt-in scene edits use fixed Edit-mode code and keep raw Luau gated',async()=>{
  const f=fixture();
  await f.s.start({text:'Добавь свет',mode:'Build',limit:2,autoScene:true});
  const res=await f.invoke('edit_scene_objects',{objects:[{parent:'',name:'Фонарь',className:'Part',size:[1,8,1]},{parent:'Фонарь',name:'Свет',className:'PointLight',brightness:3}]});
  assert.ok(res.success);assert.equal(f.s.pending,null);
  const [tool,args]=f.calls.at(-1);assert.equal(tool,'execute_luau');assert.equal(args.datamodel_type,'Edit');
  assert.match(args.code,/Vector3.new\(1,8,1\)/);assert.deepEqual(f.log.map(e=>e.stage),['automatic','returned']);
  const raw=f.invoke('execute_luau',{code:'return 1'});assert.ok(f.s.pending);f.s.decide(f.s.pending.id,false);await raw;
});
test('scene mode rejects unknown properties, code, paths and invalid values',()=>{
  const part={parent:'',name:'Test',className:'Part'};
  for(const change of [{className:'Script'},{Source:'print(1)'},{parent:'invalid\\path'},{size:[1,Infinity,1]},{name:'a"); print(1)'},{color:[0,256,0]},{brightness:3}]){
    assert.throws(()=>sceneCode({objects:[{...part,...change}]}));
  }
});
test('scene automation stays disabled by default and in read-only modes',async()=>{
  for(const [mode,opt] of [['Chat',true],['Review',true],['Build',false]]){
    const f=fixture();await f.s.start({text:'Проверка',mode,limit:2,autoScene:opt});
    assert.equal((await f.invoke('edit_scene_objects',{objects:[]})).success,false);
  }
});
test('Build forwards the exact approved object creation request once',async()=>{
  const f=fixture();await f.start('Build');
  const args={code:'for i=0,2 do local p=Instance.new("Part"); p.Color=Color3.fromRGB(255,0,0); p.Size=Vector3.new(4,4,4); p.Position=Vector3.new(i*10,2,0); p.Anchored=true; p.Parent=workspace end'};
  const result=f.invoke('execute_luau',args);
  assert.ok(f.s.pending.detail.includes('i*10'));assert.equal(f.log.some(e=>e.stage==='approved'),false);
  f.s.decide(f.s.pending.id,true);assert.ok((await result).success);
  assert.deepEqual(f.calls.at(-1),['execute_luau',args]);assert.deepEqual(f.log.map(e=>e.stage),['requested','approved','returned']);
  assert.equal(new Set(f.log.map(e=>e.id)).size,1);
  for(const entry of f.log) assert.deepEqual(Object.keys(entry).sort(),['id','name','stage']);
});
test('script edits require approval and follow-up read is recorded',async()=>{
  const f=fixture();await f.start('Debug');
  const args={file_path:'game.Workspace.Block.Touch',edits:[{old_string:'part.Colour',new_string:'part.Color'}]};
  const edit=f.invoke('multi_edit',args); f.s.decide(f.s.pending.id,true);await edit;
  assert.equal(f.s.checked,false);await f.invoke('script_read');assert.equal(f.s.checked,true);
});
test('Chat and Review can inspect but cannot edit, publish, or invoke arbitrary Luau',async()=>{
  for(const mode of ['Review','Chat']){
    const f=fixture();await f.start(mode);
    assert.equal((await f.invoke('inspect_instance')).success,mode==='Review');
    for(const tool of ['execute_luau','multi_edit','save_place','shell']) assert.equal((await f.invoke(tool)).success,false);
  }
});
test('interrupt while approval is pending prevents dispatch',async()=>{
  const f=fixture();await f.start('Build');const edit=f.invoke('multi_edit');
  await f.s.stop();assert.equal((await edit).success,false);assert.equal(f.s.pending,null);
  assert.equal(f.calls.at(-1),'turn/interrupt');assert.equal(f.log.some(e=>e.stage==='approved'),false);
});
test('same mode retains thread and explicit rejection never approves a write',async()=>{
  const f=fixture();await f.start('Build');const edit=f.invoke('multi_edit');f.s.decide(f.s.pending.id,false);await edit;
  await f.s.receive({method:'turn/completed',params:{threadId:'t',turn:{id:'u',status:'completed'}}});await f.start('Build');
  assert.equal(f.calls.filter(x=>x==='thread/start').length,1);assert.equal(f.log.some(e=>e.stage==='approved'),false);
});
test('MCP images become model input items without text substitution',()=>{
  assert.deepEqual(convert({content:[{type:'image',mimeType:'image/png',data:'YWJj'}]}).contentItems,[{type:'inputImage',imageUrl:'data:image/png;base64,YWJj'}]);
  assert.equal(convert({content:[]}).success,false);
});
test('caller cannot redirect a tool to a different Studio',async()=>{
  const studio=Object.create(Studio.prototype);studio.target='verified';studio.tools=new Map([['script_read',{inputSchema:{properties:{studio_id:{}}}}]]);
  studio.raw=async(_:any,args:any)=>{assert.equal(args.studio_id,'verified');return {content:[{type:'text',text:'ok'}]};};
  await studio.invoke('script_read',{studio_id:'other'});
});
test('Build completion after approval expiry reports no confirmed edits',async()=>{
  const f=fixture();await f.start('Build');
  const call=f.invoke('execute_luau',{code:'return 1'});
  f.s.decide(f.s.pending.id,false,'expired');
  assert.equal((await call).success,false);
  await f.s.receive({method:'turn/completed',params:{threadId:'t',turn:{id:'u',status:'completed'}}});
  assert.match(f.s.events.at(-1).text,/Изменения проекта не подтверждены/);
  assert.deepEqual(f.log.map(e=>e.stage),['requested','expired']);
});
test('wrong marker fails to bind',async()=>{
  const studio=Object.create(Studio.prototype);studio.tools=new Map([['get_console_output',{inputSchema:{properties:{studio_id:{}}}}]]);studio.raw=async(name:string)=>({content:[{text:name==='list_roblox_studios'?randomUUID():'wrong'}]});
  await assert.rejects(studio.bind(randomUUID()),/Окно не найдено/);
});
test('binding selects only the window that printed the marker',async()=>{
  const a=randomUUID(),b=randomUUID(),marker=randomUUID();
  const studio=Object.create(Studio.prototype);studio.tools=new Map([['get_console_output',{inputSchema:{properties:{studio_id:{}}}}]]);
  studio.raw=async(name,args)=>({content:[{text:name==='list_roblox_studios'?JSON.stringify({studios:[{id:a},{id:b}]}):args.studio_id===b?'StudioGPT window '+marker:'empty'}]});
  await studio.bind(marker);assert.equal(studio.target,b);
});
test('late, foreign and stale approvals cannot dispatch',async()=>{
  const f=fixture();await f.start('Build');
  assert.equal((await f.s.tool({threadId:'foreign',turnId:'u',tool:'multi_edit'})).success,false);
  assert.equal((await f.s.tool({threadId:'t',turnId:'old',tool:'multi_edit'})).success,false);
  const call=f.invoke('multi_edit');assert.throws(()=>f.s.decide('old',true));
  f.s.decide(f.s.pending.id,false);await call;
  assert.equal(f.log.some(e=>e.stage==='approved'),false);
});
test('full Studio mode can create each script kind, edit Luau and play without prompts', async()=>{
  const f=fixture();
  await f.s.start({text:'Скрипты',mode:'Build',limit:3,autoStudio:true});
  for(const className of ['Script','LocalScript','ModuleScript']){
    assert.ok((await f.invoke('write_game_script',{parent:'ReplicatedStorage',name:'Example',className,source:'return "ok"'})).success);
    assert.equal(f.s.pending,null);
    assert.match(f.calls.at(-1)[1].code,/GetEditorSource/);
  }
  for(const tool of ['execute_luau','multi_edit','start_stop_play'])assert.ok((await f.invoke(tool,{})).success);
  await f.s.receive({method:'turn/completed',params:{threadId:'t',turn:{id:'u',status:'completed'}}});
  assert.match(f.s.events.find(e=>e.role==='Отчёт Studio').text,/write_game_script.*fixture/);
  assert.equal(f.log.filter(e=>e.stage==='requested').length,0);
  await f.start('Build');
  assert.equal((await f.invoke('write_game_script')).success,false);
});
test('multi-place routing checks experience and rejects ambiguous or foreign places',async()=>{
  const ids=[randomUUID(),randomUUID(),randomUUID()];
  const studio=Object.create(Studio.prototype);studio.target=ids[0];studio.tools=new Map();
  studio.raw=async()=>({content:[{text:ids.join(' ')}]});
  let duplicate=false;
  studio.identity=async(id:string)=>({gameId:duplicate||id!==ids[2]?'17':'99',placeId:id===ids[0]?'111':id===ids[1]||duplicate?'222':'333'});
  assert.equal(await studio.places(),'111, 222');
  await studio.places('222');assert.equal(studio.target,ids[1]);
  await assert.rejects(studio.places('333'));assert.equal(studio.target,ids[1]);
  duplicate=true;await assert.rejects(studio.places('222'));assert.equal(studio.target,ids[1]);
});
test('streamed replies update one message and final turn recovers a missing completion',async()=>{
  const f=fixture();await f.start('Chat');
  const params={threadId:'t',turnId:'u',itemId:'m'};
  await f.s.receive({method:'item/agentMessage/delta',params:{...params,delta:'Привет'}});
  const cursor=f.s.seq;
  await f.s.receive({method:'item/agentMessage/delta',params:{...params,delta:'!'}});
  assert.ok(f.s.events.at(-1).id>cursor);
  await f.s.receive({method:'turn/completed',params:{threadId:'t',turn:{id:'u',status:'completed',items:[{id:'m',type:'agentMessage',text:'Привет!'}]}}});
  assert.deepEqual(f.s.events.filter(e=>e.role==='Codex').map(e=>e.text),['Привет!']);
});
test('audio search is available in Review and cannot edit the place',async()=>{
  const f=fixture();await f.start('Review');
  assert.ok((await f.invoke('search_asset',{assetType:'Audio',query:'ambient'})).success);
  assert.equal(f.s.pending,null);
});
