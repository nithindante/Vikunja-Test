import { test, expect } from '../fixtures';
import { unique } from '../utils/data';

test('PERM-002 another user cannot read an unshared project', { tag: '@smoke' }, async ({ api, account, project }) => {
  const task = await api.createTask(account.token, project.id, unique('private'));
  const other = await api.createAccount('other');

  expect((await api.getProject(project.id, other.token)).status()).toBe(403);
  expect((await api.getTask(other.token, task.id)).status()).toBe(403);
});

test('PERM-008 a project cannot be read without a token', async ({ api, project }) => {
  const response = await api.getProject(project.id);

  expect(response.status()).toBe(401);
  expect(await response.text()).not.toContain(project.title);
});
