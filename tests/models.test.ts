import assert from 'node:assert/strict';
import test from 'node:test';
import { listModels, resolveModelOptions } from '../bridge/src/codex.ts';

test('model picker includes every page and retains the reported effort options', async () => {
  const requests: object[] = [];
  const defaults = {
    model: 'gpt-test',
    displayName: 'GPT Test',
    isDefault: true,
    defaultReasoningEffort: 'medium',
    supportedReasoningEfforts: [
      { reasoningEffort: 'medium' }, { reasoningEffort: 'xhigh' }, { reasoningEffort: 'xhigh' },
    ],
  };
  const hidden = { model: 'test-hidden', hidden: true };
  const models = await listModels({
    async call(method, params: { cursor?: string } = {}) {
      assert.equal(method, 'model/list');
      requests.push(params);
      return params.cursor
        ? { data: [defaults, { model: 'other', supportedReasoningEfforts: [{ reasoningEffort: 'none' }] }], nextCursor: null }
        : { data: [hidden, { ...defaults, hidden: true }], nextCursor: 'page-2' };
    },
  });
  assert.deepEqual(requests, [
    { includeHidden: true, limit: 50, cursor: null },
    { includeHidden: true, limit: 50, cursor: 'page-2' },
  ]);
  assert.deepEqual(models.map(model => [model.name, model.hidden]), [
    ['gpt-test', false], ['other', false], ['test-hidden', true],
  ]);
  assert.equal(models[0].displayName, 'GPT Test');
  assert.deepEqual(models[0].efforts, ['medium', 'xhigh']);
  assert.deepEqual(resolveModelOptions(models), { model: 'gpt-test', effort: 'medium' });
  assert.deepEqual(resolveModelOptions(models, '', 'xhigh'), { model: 'gpt-test', effort: 'xhigh' });
  assert.deepEqual(resolveModelOptions(models, 'other', 'none'), { model: 'other', effort: 'none' });
  assert.deepEqual(resolveModelOptions(models, 'test-hidden'), { model: 'test-hidden', effort: '' });
  assert.throws(() => resolveModelOptions(models, 'other', 'xhigh'), /уровень рассуждения/);
  assert.throws(() => resolveModelOptions(models, 'removed'), /каталога Codex/);
});
