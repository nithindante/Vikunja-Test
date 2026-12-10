import { authedTest as test, expect } from '../fixtures';
import type { Task } from '../api/vikunja-api';
import { unique } from '../utils/data';

let task: Task;

test.beforeEach(async ({ api, account, project, taskDetail }) => {
  task = await api.createTask(account.token, project.id, unique('task'));
  await taskDetail.goto(task.id);
});

test('TASK-011 update a task title', async ({ page, api, account, taskDetail }) => {
  const title = unique('renamed');

  await taskDetail.rename(title);

  await page.reload();
  await expect(taskDetail.title).toHaveText(title);
  expect((await (await api.getTask(account.token, task.id)).json()).title).toBe(title);
});

test('TASK-014 delete a task', async ({ api, account, taskDetail }) => {
  await taskDetail.deleteButton.click();

  await expect(taskDetail.trashedMessage).toBeVisible();
  expect((await api.getTask(account.token, task.id)).status()).toBe(404);
});
