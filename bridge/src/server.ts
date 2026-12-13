import http from 'node:http';
import { timingSafeEqual,randomBytes } from 'node:crypto';
import { appendFileSync,mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectCodex,explain,launchLogin,listModels,resolveModelOptions,type CatalogModel } from './codex.ts';
import { Studio } from './studio.ts';
import { Session } from './session.ts';
import { accountKey,listSkills,personalStore,skillMenu,type Skill } from './personal.ts';

export function createBridge(root: string,token: string) {
  let owner='',busyOpening=false,lastSeen=0,diagnostic='';
  let models: CatalogModel[] = [];
  let session: Session | undefined, codex:any, studio:Studio | undefined;
  const cwd=path.join(root,'empty-workspace');
  let identity='', accountLabel='', skillsError='', loginInProgress=false;
  let personal: ReturnType<typeof personalStore> | undefined;
  let skills=new Map<string,Skill>();
  let generation=0;
  function release() {
    generation++;
    if (session?.pending) session.decide(session.pending.id,false);
    if (session) {session.busy=false;session.epoch++;}
    session=undefined; owner=''; models=[]; skills.clear(); skillsError='';
    identity=''; accountLabel=''; personal=undefined;
    const c=codex,s=studio; codex=undefined;studio=undefined;
    c?.close(); s?.rpc.close();
  }
  // Persist only operation metadata. Arguments can include entire scripts.
  const audit=({id,stage,name}: {id:string;stage:string;name:string})=>
    appendFileSync(path.join(root,'history.jsonl'),JSON.stringify({time:new Date().toISOString(),id,stage,name})+'\n');
  async function open(o:any) {
    if (owner && owner!==o.window) throw Error('Мост занят другим окном Studio');
    if (busyOpening || session?.busy || session?.inflight) throw Error('Подключение или задача уже выполняется');
    release(); const gen=generation;
    busyOpening=true;owner=o.window;lastSeen=Date.now();diagnostic='Подключение к Codex…';
    try {
      codex=await connectCodex(root);
      const account=await codex.call('account/read',{});
      if (account.account?.type!=='chatgpt') throw Error('Нажмите «Войти через ChatGPT» или запустите Login.cmd, затем подключитесь заново.');
      identity=accountKey(account.account);
      accountLabel='ChatGPT';
      personal=identity ? personalStore(root,identity,o.placeId) : undefined;
      models=await listModels(codex);
      try { skills=await listSkills(codex,cwd,process.env.USERPROFILE); }
      catch { skillsError='Codex не загрузил навыки. Переподключитесь к мосту.'; }
      diagnostic='Codex подключён. Поиск окна Roblox MCP…';
      studio=new Studio(process.env.LOCALAPPDATA!);
      await studio.init(); await studio.bind(o.window);
      if (gen!==generation) throw Error('Подключение отменено');
      session=new Session(codex,studio,cwd,audit);
      const lost=(why:string)=>{if(gen===generation){release();diagnostic='Связь потеряна. '+explain(why);}};
      codex.disconnected=lost;studio.rpc.disconnected=lost;
      diagnostic='Codex · Roblox MCP';
    } catch(e) {release();diagnostic=explain(e);throw e;}
    finally {busyOpening=false;}
  }
  const timer=setInterval(()=>{
    if (owner && !busyOpening && Date.now()-lastSeen>90000) {release();diagnostic='Окно Studio отключилось';}
    if (session?.busy && !session.pending && Date.now()-session.lastActivity>180000) {
      const s=session;s.add('Ошибка','Агент не отвечает три минуты. Запрошена остановка.');
      void s.stop().catch(e=>s.add('Ошибка',explain(e)));
    }
  },5000);
  timer.unref();
  const server=http.createServer(async(req,res)=>{
    const reply=(status:number,data:any)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
    const auth=Buffer.from(req.headers.authorization || ''), expected=Buffer.from('Bearer '+token);
    if (req.headers.origin!==undefined || req.headers.host!=='127.0.0.1:'+req.socket.localPort || auth.length!==expected.length || !timingSafeEqual(auth,expected)) return reply(403,{error:'Проверьте код подключения из окна Start.cmd'});
    if(req.method!=='POST' || req.headers['content-type']?.split(';',1)[0].trim().toLowerCase()!=='application/json') return reply(405,{error:'Ожидается POST JSON'});
    try {
      const parts:Buffer[]=[];let bytes=0;
      for await(const chunk of req){bytes+=chunk.length;if(bytes>65536)return reply(413,{error:'Слишком большой запрос'});parts.push(chunk);}
      let o;
      try { o=JSON.parse(Buffer.concat(parts).toString('utf8')); }
      catch { return reply(400,{error:'Некорректный JSON'}); }
      if(typeof o?.window!=='string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(o.window)) throw Error('Некорректное окно');
      if(req.url==='/login') {
        if (owner || busyOpening) throw Error('Сначала отключитесь от моста.');
        if (loginInProgress) throw Error('Вход уже запущен. Проверьте браузер.');
        loginInProgress=true;
        try {
          const login=await launchLogin(root);
          login.once('close',()=>{loginInProgress=false;});
          return reply(200,{ok:true});
        } catch(e) {loginInProgress=false;throw e;}
      }
      if(req.url==='/open') {
        await open(o);
        return reply(200,{models,skills:skillMenu(skills),skillsError,account:accountLabel,
          personal:personal?.readProfile() ?? null,status:diagnostic});
      }
      if(o.window!==owner || !session) throw Error(diagnostic || 'Нажмите «Подключить»');
      lastSeen=Date.now();
      if(req.url==='/state'){
        const pending=session.pending;
        return reply(200,{busy:session.busy,status:diagnostic,events:session.events.filter(e=>e.id>Number(o.after||0)).sort((a,b)=>a.id-b.id),pending:pending?{id:pending.id,name:pending.name,detail:pending.detail}:null});
      }
      if(req.url==='/start') {
        const skill=skills.get(o.skill);
        if(o.skill && !skill) throw Error('Навык больше недоступен. Переподключитесь к мосту.');
        const profile=personal?.readProfile();
        const conversation=personal?.conversation(o.localName ?? '');
        await session.start({...o,...resolveModelOptions(models,o.model,o.effort),skill,accountKey:identity,
          personal:profile && conversation ? {
            about:profile.about, project:conversation.project,
            history:profile.enabled ? conversation.read() : [],
            remember:profile.enabled ? (assistant:string)=>conversation.append(o.text,assistant) : undefined,
          } : undefined});
      }
      else if(req.url==='/personal') {
        const active=session;
        const account=await codex.call('account/read',{});
        if(session!==active || !personal || identity!==accountKey(account.account)) throw Error('Переподключитесь через свой аккаунт ChatGPT.');
        if(active.busy || active.starting || active.inflight || active.stopping) throw Error('Дождитесь завершения задания.');
        if (o.clear===true) personal.conversation(o.localName ?? '').clear();
        else personal.saveProfile(o.about,o.enabled);
        active.thread='';
      }
      else if(req.url==='/stop') await session.stop();
      else if(req.url==='/decision') session.decide(o.id,o.accept===true);
      else if(req.url==='/close') release();
      else return reply(404,{error:'Неизвестный запрос'});
      reply(200,{ok:true});
    } catch(e) {reply(400,{error:explain(e)});}
  });
  server.once('close',()=>{clearInterval(timer);release();});
  return server;
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const root=path.join(process.env.LOCALAPPDATA!,'StudioGPT');
  mkdirSync(root,{recursive:true});
  const token=randomBytes(24).toString('base64url');
  const server=createBridge(root,token);
  server.on('error',e=>{console.error(explain(e));process.exitCode=1;});
  server.listen(38471,'127.0.0.1',()=>console.log('StudioGPT · 127.0.0.1:38471\nConnection code / Код подключения: '+token));
  process.on('SIGINT',()=>server.close());
}
