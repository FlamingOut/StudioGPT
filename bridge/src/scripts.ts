const types=['Script','LocalScript','ModuleScript'];
export const scriptTool={type:'function',name:'write_game_script',description:'Create or replace a server, client or module script in Edit mode. parent is a slash-separated service/child path. source is the complete Luau source. Returns the full path and verifies editor source.',inputSchema:{
  type:'object',additionalProperties:false,required:['parent','name','className','source'],properties:{
    parent:{type:'string'},name:{type:'string'},className:{type:'string',enum:types},source:{type:'string'}
  }
}};
function literal(text:string){
  return '"'+text.replace(/[\x00-\x1f"\\]/g,c=>'\\'+String(c.charCodeAt(0)).padStart(3,'0'))+'"';
}
export function scriptCode(args:any){
  if(!types.includes(args?.className)||typeof args.name!=='string'||!args.name.trim()||args.name.length>128||typeof args.source!=='string'||args.source.length>48000||typeof args.parent!=='string')throw Error('Invalid script definition');
  const parts=args.parent.split('/');
  if(parts.some((p:string)=>!p||p.length>128)||parts.length>32)throw Error('Invalid parent path');
  return [
    'local parent=game:GetService('+literal(parts[0])+')',
    ...parts.slice(1).map((p:string)=>'parent=assert(parent:FindFirstChild('+literal(p)+'),"Missing parent")'),
    'local name='+literal(args.name),'local class='+literal(args.className),'local source='+literal(args.source),
    'local existing=parent:FindFirstChild(name)','assert(not existing or existing.ClassName==class,"Class mismatch")',
    'local obj=existing or Instance.new(class)','local editor=game:GetService("ScriptEditorService")',
    'local ok,err=pcall(function()',
    'if not existing then obj.Name=name; obj.Source=source; obj.Parent=parent else editor:UpdateSourceAsync(obj,function() return source end) end',
    'assert(editor:GetEditorSource(obj)==source,"Editor source verification failed")','end)',
    'if not ok then if not existing then obj:Destroy() end; error(err) end',
    'return (existing and "Updated " or "Created ")..obj:GetFullName().." ("..class.."); editor source verified"'
  ].join('\n');
}
