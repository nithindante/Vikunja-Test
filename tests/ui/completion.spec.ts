import { authedTest as test, expect } from '../fixtures';
import { unique } from '../utils/data';

const isDone = async (response: { json(): Promise<{ done: boolean }> }) => (await response.json()).done;

// Also covers COMP-003: the state persists after a reload
test('COMP-001 mark a task as done', async ({ page, api, account, project, taskDetail }) => {
  const task = await api.createTask(account.token, project.id, unique('task'));
  await taskDetail.goto(task.id);

  await taskDetail.markDoneButton.click();

  await expect(taskDetail.markUndoneButton).toBeVisible();
  await page.reload();
  await expect(taskDetail.markUndoneButton).toBeVisible();
  expect(await isDone(await api.getTask(account.token, task.id))).toBe(true);
});

test('COMP-002 reopen a done task', async ({ page, api, account, project, taskDetail }) => {
  const task = await api.createTask(account.token, project.id, unique('task'), true);
  await taskDetail.goto(task.id);

  await taskDetail.markUndoneButton.click();

  await expect(taskDetail.markDoneButton).toBeVisible();
  await page.reload();
  await expect(taskDetail.markDoneButton).toBeVisible();
  expect(await isDone(await api.getTask(account.token, task.id))).toBe(false);
});
