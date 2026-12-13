// Test peer only. Production starts codex.exe.
import readline from 'node:readline';
const send=p=>process.stdout.write(JSON.stringify(p)+'\n');
const threads='fixture-thread',turn='fixture-turn';
const call=(id,tool,args)=>send({id,method:'item/tool/call',params:{threadId:threads,turnId:turn,tool,arguments:args}});
const good=(p,result)=>send({id:p.id,result});
for await(const line of readline.createInterface({input:process.stdin})){
  const p=JSON.parse(line);
  if(p.method==='account/read') good(p,{account:{type:'chatgpt'}});
  if(p.method==='thread/start') good(p,{thread:{id:threads}});
  if(p.method==='turn/start'){
    good(p,{turn:{id:turn}});
    send({method:'turn/started',params:{threadId:threads,turn:{id:turn}}});
    call(401,'multi_edit',{file_path:'game.Workspace.Touch.Script',edits:[{old_string:'',new_string:'script.Parent.Touched:Connect(function(hit) if game.Players:GetPlayerFromCharacter(hit.Parent) then script.Parent.Color=Color3.fromRGB(0,255,0) end end)'}]});
  }
  if(p.id===401 && p.result?.success) call(402,'screen_capture',{});
  if(p.id===402){
    const ok=p.result?.contentItems.some(c=>c.type==='inputImage' && c.imageUrl.startsWith('data:image/png;base64,'));
    send({method:'item/completed',params:{threadId:threads,turnId:turn,item:{type:'agentMessage',text:ok?'fixture received image':'fixture missing image'}}});
    send({method:'turn/completed',params:{threadId:threads,turn:{id:turn,status:'completed'}}});
  }
}
