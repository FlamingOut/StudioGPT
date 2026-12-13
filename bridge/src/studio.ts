import { Peer } from './rpc.ts';
import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

export const reads = new Set(['search_game_tree','inspect_instance','script_read','script_search','script_grep','get_studio_state','get_console_output','screen_capture','search_asset']);
export const writes = new Set(['multi_edit','execute_luau','start_stop_play','character_navigation','user_keyboard_input','user_mouse_input']);

export class Studio {
  rpc;
  tools = new Map<string, any>();
  target = '';
  constructor(local: string) {
    const bat = path.join(local,'Roblox','mcp.bat');
    const versions = path.join(local,'Roblox','Versions');
    const binaries = existsSync(versions) ? readdirSync(versions,{withFileTypes:true})
      .filter(entry=>entry.isDirectory() && entry.name.startsWith('version-'))
      .map(entry=>path.join(versions,entry.name,'StudioMCP.exe'))
      .filter(file=>existsSync(file))
      .sort((a,b)=>statSync(b).mtimeMs-statSync(a).mtimeMs) : [];
    if (binaries.length) {
      this.rpc = new Peer(binaries[0],[]);
      return;
    }
    if (!existsSync(bat)) throw Error('Компонент Roblox MCP не найден. Обновите Roblox Studio.');
    this.rpc = new Peer('cmd.exe',['/d','/c','mcp.bat'],{cwd:path.dirname(bat)});
  }
  async init() {
    await this.rpc.call('initialize',{ protocolVersion:'2024-11-05', capabilities:{}, clientInfo:{name:'StudioGPT',version:'1.0.0'} });
    this.rpc.send({method:'notifications/initialized'});
    await this.refreshTools();
  }
  async refreshTools() {
    let cursor;
    do {
      const page = await this.rpc.call('tools/list',cursor ? {cursor} : {});
      for (const tool of page.tools) this.tools.set(tool.name,tool);
      cursor = page.nextCursor;
    } while(cursor);
  }
  raw(name: string, args: any) { return this.rpc.call('tools/call',{name,arguments:args},60000); }
  async bind(marker: string) {
    if (typeof marker!=='string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(marker)) throw Error('Неверный идентификатор окна');
    let ids:string[]=[];
    for(let attempt=0;attempt<9;attempt++){
      if(attempt){
        await new Promise(done=>setTimeout(done,750));
        await this.refreshTools();
      }
      const list=await this.raw('list_roblox_studios',{});
      const listing=list.content.map((c:any)=>c.text || '').join('\n');
      ids=[...new Set<string>(listing.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi) || [])];
      if(ids.length && this.tools.has('get_console_output')) break;
    }
    for (const id of ids) {
      if (this.tools.has('set_active_studio')) {
        const active = await this.raw('set_active_studio',{studio_id:id});
        if (active.isError) continue;
      }
      const schema = this.tools.get('get_console_output')?.inputSchema.properties;
      if (!schema || (!schema.studio_id && !this.tools.has('set_active_studio'))) continue;
      const args: any = {...('studio_id' in schema ? {studio_id:id} : {}), ...('datamodel_type' in schema ? {datamodel_type:'Edit'} : {})};
      const result = await this.raw('get_console_output',args);
      if (!result.isError && JSON.stringify(result.content).includes('StudioGPT window '+marker)) { this.target = id; return; }
    }
    throw Error('Окно не найдено через MCP. Откройте Assistant → Manage MCP Servers и включите Enable Studio as MCP server.');
  }
  home = '';
  placeLabel = '';
  async identity(id:string) {
    const args:any={code:'return "STUDIOGPT_PLACE:" .. tostring(game.GameId) .. ":" .. tostring(game.PlaceId)',datamodel_type:'Edit'};
    const props=this.tools.get('execute_luau')?.inputSchema.properties;
    if (!props) throw Error('Нет execute_luau для проверки плейса');
    if (props.studio_id) args.studio_id=id;
    else await this.activate(id);
    const r=await this.raw('execute_luau',args);
    const match=!r.isError && r.content?.map((c:any)=>c.text || '').join(' ').match(/STUDIOGPT_PLACE:(\d+):(\d+)/);
    if(!match) throw Error('MCP не подтвердил GameId и PlaceId');
    return {gameId:match[1],placeId:match[2]};
  }
  async activate(id:string) {
    if(!this.tools.has('set_active_studio'))throw Error('MCP не поддерживает выбор окна');
    const r=await this.raw('set_active_studio',{studio_id:id});
    if(r.isError)throw Error('Не удалось выбрать окно Studio');
  }
  async places(placeId?:string) {
    this.home ||= this.target;
    const previous=this.target;
    try {
      const home=await this.identity(this.home);
      if(home.gameId==='0')throw Error('Для нескольких плейсов требуется ненулевой GameId');
      const r=await this.raw('list_roblox_studios',{});
      if(r.isError)throw Error('Список окон недоступен');
      const ids=new Set<string>(JSON.stringify(r.content).match(/[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}/gi)||[]);
      const matches:{placeId:string,id:string}[]=[];
      for(const id of ids){
        let item;try{item=await this.identity(id);}catch{continue;}
        if(item.gameId===home.gameId && item.placeId!=='0')matches.push({placeId:item.placeId,id});
      }
      if(placeId!==undefined){
        const found=matches.filter(item=>item.placeId===placeId);
        if(found.length!==1)throw Error('Откройте один экземпляр нужного плейса этой игры и включите в нём MCP');
        this.target=found[0].id;
        this.placeLabel=placeId;
      }
      return placeId===undefined ? matches.map(item=>item.placeId).join(', ') || 'Нет доступных плейсов' : 'Выбран PlaceId '+placeId;
    }finally{
      if(this.tools.has('set_active_studio')){
        try{await this.activate(this.target);}catch(e){this.target=previous;throw e;}
      }
    }
  }
  specs(write: boolean) {
    return [...this.tools.values()].filter(t=>reads.has(t.name) || (write && writes.has(t.name))).map(t=>{
      const schema = structuredClone(t.inputSchema);
      delete schema.properties?.studio_id;
      if (schema.required) schema.required = schema.required.filter((x: string)=>x!=='studio_id');
      return {type:'function',name:t.name,description:t.description || t.name,inputSchema:schema};
    });
  }
  async invoke(name: string,args: any) {
    if (!this.target) throw Error('Окно Studio не привязано');
    const props = this.tools.get(name)?.inputSchema.properties;
    if (!props) throw Error('Инструмент недоступен');
    const input = {...args};
    delete input.studio_id;
    if (props.studio_id) input.studio_id = this.target;
    else if(this.tools.has('set_active_studio'))await this.activate(this.target);
    else throw Error('MCP не позволяет направить вызов в выбранное окно');
    const result = await this.raw(name,input);
    const converted=convert(result);
    if (name==='screen_capture' && !converted.contentItems.some(c=>c.type==='inputImage')) {
      return {success:false,contentItems:[{type:'inputText',text:'Roblox MCP не вернул изображение. Визуальный результат не проверен.'}]};
    }
    return converted;
  }
}

export function convert(result: any) {
  const contentItems = [];
  for (const c of result.content || []) {
    if (c.type==='image' && /^image\/(png|jpeg|webp)$/.test(c.mimeType) && c.data)
      contentItems.push({type:'inputImage',imageUrl:'data:'+c.mimeType+';base64,'+c.data});
    if (c.type==='text') contentItems.push({type:'inputText',text:c.text.slice(0,64000)});
  }
  return {success:!result.isError && contentItems.length>0, contentItems};
}
