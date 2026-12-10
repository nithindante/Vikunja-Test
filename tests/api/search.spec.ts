import { test, expect } from '../fixtures';
import { unique } from '../utils/data';

test('SRCH-002 find a task by part of its title', async ({ api, account, project }) => {
  const word = unique('partial');
  await api.createTask(account.token, project.id, `Prepare ${word} report`);

  const response = await api.searchTasks(account.token, word);

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual([expect.objectContaining({ title: `Prepare ${word} report` })]);
});

test('SRCH-013 do not return another user\'s tasks', { tag: '@smoke' }, async ({ api, account, project }) => {
  const title = unique('private');
  await api.createTask(account.token, project.id, title);
  const other = await api.createAccount('other');

  const response = await api.searchTasks(other.token, title);

  expect(response.status()).toBe(200);
  expect((await response.json()) ?? []).toEqual([]);
  // Control: the owner does find it, so the empty result is not a broken search
  expect(await (await api.searchTasks(account.token, title)).json()).toHaveLength(1);
});
