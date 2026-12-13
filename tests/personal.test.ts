import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { accountKey, personalStore, listSkills, skillMenu } from '../bridge/src/personal.ts';
import { Session } from '../bridge/src/session.ts';

const account = { type: 'chatgpt', email: 'fixture-one', workspaceName: 'Personal' };

test('memory survives reopening, stays isolated, and can be cleared', () => {
  const root = mkdtempSync(path.join(os.tmpdir(), 'studiogpt-personal-'));
  try {
    const identity = accountKey(account);
    const first = personalStore(root, identity, '501');
    first.saveProfile('Use Russian', true);
    const project = first.conversation('');
    for (let i=0; i<10; i++) project.append('question '+i,'answer '+i);
    const reopened = personalStore(root, identity, '501');
    assert.equal(reopened.readProfile().about, 'Use Russian');
    assert.deepEqual(reopened.conversation('').read().map(item=>item.user),
      Array.from({length:8},(_,i)=>'question '+(i+2)));
    assert.deepEqual(personalStore(root, identity, '502').conversation('').read(), []);
    assert.deepEqual(personalStore(root, accountKey({...account,email:'fixture-two'}), '501').conversation('').read(), []);
    const local = personalStore(root, identity, '0');
    local.conversation('').append('discard', 'discard');
    assert.deepEqual(local.conversation('').read(), []);
    local.conversation('My Level').append('local prompt','local answer');
    assert.equal(local.conversation('my level').read()[0].assistant, 'local answer');
    reopened.conversation('').clear();
    assert.deepEqual(project.read(), []);
  } finally { rmSync(root, {recursive:true,force:true}); }
});

test('skill menu exposes enabled names without paths and deduplicates entries', async () => {
  const available = {name:'studio-notes',path:'fixtures/studio-notes/SKILL.md',enabled:true,description:'A test skill'};
  const skills = await listSkills({async call(method){
    assert.equal(method,'skills/list');
    return {data:[{skills:[available,available,{...available,path:'fixtures/off/SKILL.md',enabled:false}]}]};
  }},'.');
  const [option] = skillMenu(skills);
  assert.equal(skills.size,1);
  assert.equal(option.name,'studio-notes');
  assert.equal(Object.hasOwn(option,'path'),false);
  assert.equal(skills.get(option.id)?.path,available.path);
});

test('new session includes relevant memory and passes the chosen native skill', async () => {
  const calls:any[]=[];
  const remembered:string[]=[];
  const codex={send(){},async call(method:string, input:unknown) {
    calls.push({method,input});
    if(method==='account/read') return {account};
    if(method==='thread/start') return {thread:{id:'thread'}};
    return {turn:{id:'turn'}};
  }};
  const session=new Session(codex,{target:'test',specs:()=>[]},'.',()=>{});
  await session.start({mode:'Chat',text:'Question',limit:1,accountKey:accountKey(account),
    skill:{name:'studio-notes',path:'fixtures/studio-notes/SKILL.md'},personal:{
      about:'Personal preference',project:'place:1',history:[{user:'Old question',assistant:'Old answer'}],
      remember:(answer:string)=>remembered.push(answer),
    }});
  const input=calls.at(-1).input.input;
  assert.match(input[0].text,/Personal preference/);
  assert.match(input[0].text,/Old answer/);
  assert.deepEqual(input[1],{type:'skill',name:'studio-notes',path:'fixtures/studio-notes/SKILL.md'});
  await session.receive({method:'turn/completed',params:{threadId:'thread',turn:{
    id:'turn',status:'completed',items:[{type:'agentMessage',id:'message',text:'New answer'}],
  }}});
  assert.deepEqual(remembered,['New answer']);
  await assert.rejects(session.start({mode:'Chat',text:'Question',limit:1,accountKey:'another-account'}),/Аккаунт изменился/);
});
