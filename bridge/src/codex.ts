import { Peer } from './rpc.ts';
import path from 'node:path';
import { mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';

export type CatalogModel = {
  name: string;
  displayName: string;
  hidden: boolean;
  isDefault: boolean;
  efforts: string[];
  defaultEffort: string;
};

export async function listModels(codex: Pick<Peer, 'call'>): Promise<CatalogModel[]> {
  const models = new Map<string, CatalogModel>();
  const cursors = new Set<string>();
  let cursor: string | null = null;
  do {
    const page = await codex.call('model/list', { includeHidden: true, limit: 50, cursor });
    for (const entry of page.data) {
      if (typeof entry.model !== 'string' || !entry.model) continue;
      const efforts = new Set<string>();
      for (const { reasoningEffort } of entry.supportedReasoningEfforts ?? []) {
        if (typeof reasoningEffort === 'string' && reasoningEffort) efforts.add(reasoningEffort);
      }
      const previous = models.get(entry.model);
      if (previous && !previous.hidden) continue;
      models.set(entry.model, {
        name: entry.model,
        displayName: entry.displayName || entry.model,
        hidden: entry.hidden === true,
        isDefault: entry.isDefault === true,
        efforts: [...efforts],
        defaultEffort: efforts.has(entry.defaultReasoningEffort) ? entry.defaultReasoningEffort : '',
      });
    }
    cursor = page.nextCursor ?? null;
    if (cursor && cursors.has(cursor)) throw Error('Codex повторил страницу каталога моделей');
    if (cursor) cursors.add(cursor);
  } while (cursor);
  return [...models.values()].sort((a,b) => Number(a.hidden)-Number(b.hidden));
}

export function resolveModelOptions(models: CatalogModel[], name = '', effort = '') {
  const model = name ? models.find(entry => entry.name === name) : models.find(entry => entry.isDefault);
  if (name && !model) throw Error('Выберите модель из каталога Codex');
  if (effort && !model?.efforts.includes(effort)) throw Error('Выберите доступный уровень рассуждения для этой модели');
  return { model: model?.name ?? '', effort: effort || model?.defaultEffort || '' };
}

function sessionOptions(root: string) {
  const profile = path.join(root,'codex-profile');
  const cwd = path.join(root,'empty-workspace');
  mkdirSync(profile,{recursive:true});
  mkdirSync(cwd,{recursive:true});
  const env = {...process.env,CODEX_HOME:profile};
  for (const key of ['OPENAI_API_KEY','CODEX_API_KEY','OPENAI_BASE_URL']) delete env[key];
  return { executable: process.env.STUDIOGPT_CODEX || 'codex.exe', cwd, env };
}

export async function launchLogin(root: string) {
  const { executable, cwd, env } = sessionOptions(root);
  const child = spawn(executable, ['login'], { cwd, env, stdio: 'ignore', windowsHide: true });
  await new Promise<void>((resolve, reject) => {
    child.once('spawn', resolve);
    child.once('error', reject);
  });
  return child;
}

export async function connectCodex(root: string) {
  const { executable, cwd, env } = sessionOptions(root);
  const rpc = new Peer(executable,[
    'app-server','--listen','stdio://','-c','forced_login_method="chatgpt"',
    '-c','features.shell_tool=false','-c','features.unified_exec=false',
    '-c','features.apps=false','-c','features.multi_agent=false','-c','web_search="disabled"'
  ],{cwd,env});
  try {
    await rpc.call('initialize',{clientInfo:{name:'studiogpt',version:'1.0.0'},capabilities:{experimentalApi:true}});
    rpc.send({method:'initialized'});
    return rpc;
  } catch(e) { rpc.close(); throw e; }
}

export function explain(e: any) {
  const message = String(e?.message || e);
  if (/ENOENT/.test(message)) return 'Codex не найден. Запустите Install.cmd.';
  if (/usage.limit|rate.limit|quota|429/i.test(message)) return 'Достигнут лимит Codex. Проверьте лимиты аккаунта и время сброса.';
  if (/model.*(unavailable|not found|not supported)/i.test(message)) return 'Модель недоступна. Выберите модель из списка.';
  return 'Ошибка: '+message.slice(0,1600);
}
