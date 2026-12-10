import { authedTest as test, expect } from '../fixtures';
import { unique } from '../utils/data';

test('SRCH-007 filter done tasks', async ({ api, account, project, projectPage }) => {
  const open = unique('open');
  const done = unique('done');
  await api.createTask(account.token, project.id, open);
  await api.createTask(account.token, project.id, done, true);
  await projectPage.gotoTable(project);
  await expect(projectPage.row(open)).toBeVisible();

  await projectPage.filter('done = true');

  await expect(projectPage.row(open)).toBeHidden();
  await expect(projectPage.row(done)).toBeVisible();
});
