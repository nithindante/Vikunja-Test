import { authedTest as test, expect } from '../fixtures';
import { unique } from '../utils/data';

test('SRCH-001 find a task by its exact title', { tag: '@smoke' }, async ({ page, api, account, project, quickSearch }) => {
  const title = unique('findme');
  await api.createTask(account.token, project.id, title);
  await page.goto('/');

  await quickSearch.search(title);

  await expect(quickSearch.result(title)).toBeVisible();
});

test('SRCH-003 show no results for an unknown title', async ({ page, quickSearch }) => {
  await page.goto('/');

  await quickSearch.search(unique('no-match'));

  await expect(quickSearch.noResults).toBeVisible();
});
