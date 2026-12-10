import { authedTest as test, expect } from '../fixtures';
import { unique } from '../utils/data';

test.beforeEach(async ({ projectPage, project }) => {
  await projectPage.goto(project);
});

test('TASK-001 create a task with a valid title', { tag: '@smoke' }, async ({ page, api, account, project, projectPage }) => {
  const title = unique('task');

  await projectPage.addTask(title);

  await expect(projectPage.task(title)).toBeVisible();
  await page.reload();
  await expect(projectPage.task(title)).toBeVisible();
  const titles = (await api.listTasks(account.token, project.id)).map((task) => task.title);
  expect(titles).toEqual([title]);
});

test('TASK-002 reject an empty title', async ({ api, account, project, projectPage }) => {
  await projectPage.addTaskInput.press('Enter');

  await expect(projectPage.titleError).toBeVisible();
  expect(await api.listTasks(account.token, project.id)).toEqual([]);
});
