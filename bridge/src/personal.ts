import { createHash, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { Peer } from './rpc.ts';

const digest = (value: string) => createHash('sha256').update(value).digest('hex');
export const personalLimit = 4000;
const historyLimit = 8;
type Exchange = { user: string; assistant: string };
export type Skill = { id: string; name: string; path: string; description: string };

export function accountKey(account: any) {
  const email = account?.type === 'chatgpt' && account.email?.trim().toLowerCase();
  return email ? digest(JSON.stringify([email, account.workspaceName ?? ''])) : '';
}

export function projectKey(placeId: unknown, localName: string) {
  if (typeof placeId === 'string' && /^[1-9]\d{0,19}$/.test(placeId)) return 'place:' + placeId;
  return localName ? 'local:' + localName.toLowerCase() : '';
}

export function personalStore(root: string, key: string, placeId: unknown) {
  const dir = path.join(root, 'personal', key);
  const profileFile = path.join(dir, 'profile.json');
  const read = <T>(file: string, fallback: T): T => existsSync(file)
    ? JSON.parse(readFileSync(file, 'utf8')) : fallback;
  const write = (file: string, value: unknown) => {
    mkdirSync(dir, { recursive: true });
    const temp = path.join(dir, randomUUID() + '.tmp');
    writeFileSync(temp, JSON.stringify(value), { flag: 'wx' });
    renameSync(temp, file);
  };
  const defaults = { about: '', enabled: true };
  return {
    readProfile: () => read(profileFile, defaults),
    saveProfile(about: unknown, enabled: unknown) {
      if (typeof about !== 'string' || about.length > personalLimit || typeof enabled !== 'boolean') {
        throw Error('Раздел «Обо мне» рассчитан на 4 000 символов');
      }
      const profile = { about: about.trim(), enabled };
      write(profileFile, profile);
      return profile;
    },
    conversation(localName: unknown) {
      if (typeof localName !== 'string' || localName.length > 100) throw Error('Название памяти проекта должно быть не длиннее 100 символов');
      const project = projectKey(placeId, localName.trim());
      const file = project ? path.join(dir, digest(project) + '.json') : '';
      return {
        project,
        read: () => file ? read<Exchange[]>(file, []) : [],
        append(user: string, assistant: string) {
          if (!file) return;
          const previous = read<Exchange[]>(file, []);
          write(file, [...previous, { user: user.slice(0, 900), assistant: assistant.slice(0, 1200) }].slice(-historyLimit));
        },
        clear() { if (file) write(file, []); },
      };
    },
  };
}

export async function listSkills(codex: Pick<Peer, 'call'>, cwd: string, home?: string) {
  if (home) {
    const roots = [path.join(home, '.agents', 'skills'), path.join(home, '.codex', 'skills')].filter(existsSync);
    if (roots.length) {
      try { await codex.call('skills/extraRoots/set', { extraRoots: roots }); }
      catch (error) {
        if (!/method not found|unknown method/i.test(String(error))) throw error;
      }
    }
  }
  const response = await codex.call('skills/list', { cwds: [cwd], forceReload: true });
  const skills = new Map<string, Skill>();
  const seenPaths = new Set<string>();
  for (const { skills: entries } of response.data) {
    for (const entry of entries) {
      if (!entry.enabled || typeof entry.name !== 'string' || !entry.name
        || typeof entry.path !== 'string' || !entry.path || seenPaths.has(entry.path)) continue;
      seenPaths.add(entry.path);
      const skill = {
        id: digest(entry.path),
        name: entry.name,
        path: entry.path,
        description: (entry.shortDescription || entry.description || '').slice(0, 500),
      };
      skills.set(skill.id, skill);
    }
  }
  return skills;
}

export function skillMenu(skills: Map<string, Skill>) {
  return [...skills.values()].map(({ id, name, description }) => ({ id, name, description }));
}
