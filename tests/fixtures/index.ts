import { test as base, expect } from '@playwright/test';
import { VikunjaApi, type Account, type Project } from '../api/vikunja-api';
import { AppHeader } from '../pages/app-header.page';
import { LoginPage } from '../pages/login.page';
import { ProjectPage } from '../pages/project.page';
import { QuickSearch } from '../pages/quick-search.page';
import { RegisterPage } from '../pages/register.page';
import { TaskDetailPage } from '../pages/task-detail.page';

type TestFixtures = {
  api: VikunjaApi;
  project: Project;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  projectPage: ProjectPage;
  appHeader: AppHeader;
  quickSearch: QuickSearch;
  taskDetail: TaskDetailPage;
  browserLog: void;
};

type WorkerFixtures = {
  /** One registered user per parallel worker. */
  account: Account;
  /** Path to the saved browser login of that user. */
  accountState: string;
};

export const test = base.extend<TestFixtures, WorkerFixtures>({
  account: [
    async ({ playwright }, use, workerInfo) => {
      const request = await playwright.request.newContext({ baseURL: workerInfo.project.use.baseURL });
      await use(await new VikunjaApi(request).createAccount('worker'));
      await request.dispose();
    },
    { scope: 'worker' },
  ],

  accountState: [
    async ({ browser, account }, use, workerInfo) => {
      const path = `playwright/.auth/worker-${workerInfo.workerIndex}.json`;
      const context = await browser.newContext({ baseURL: workerInfo.project.use.baseURL });
      const page = await context.newPage();
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.login(account.username, account.password);
      await expect(page).not.toHaveURL(/\/login/);
      await context.storageState({ path });
      await context.close();
      await use(path);
    },
    { scope: 'worker' },
  ],

  api: async ({ request }, use) => use(new VikunjaApi(request)),

  /** A fresh project of the worker's user, deleted after the test. */
  project: async ({ api, account }, use) => {
    const project = await api.createProject(account.token);
    await use(project);
    await api.deleteProject(account.token, project.id);
  },

  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  projectPage: async ({ page }, use) => use(new ProjectPage(page)),
  appHeader: async ({ page }, use) => use(new AppHeader(page)),
  quickSearch: async ({ page }, use) => use(new QuickSearch(page)),
  taskDetail: async ({ page }, use) => use(new TaskDetailPage(page)),

  /** Attaches browser errors and failed requests to the report when a test fails. */
  browserLog: [
    async ({ context }, use, testInfo) => {
      const entries: string[] = [];
      context.on('console', (message) => {
        if (message.type() === 'error') entries.push(`[console] ${message.text()}`);
      });
      context.on('weberror', (error) => entries.push(`[page error] ${error.error().message}`));
      context.on('response', (response) => {
        if (response.status() >= 400) {
          entries.push(`[http ${response.status()}] ${response.request().method()} ${response.url()}`);
        }
      });

      await use();

      if (testInfo.status !== testInfo.expectedStatus && entries.length > 0) {
        await testInfo.attach('browser-log', { body: entries.join('\n'), contentType: 'text/plain' });
      }
    },
    { auto: true },
  ],
});

/** The same fixtures, with the browser already logged in as the worker's user. */
export const authedTest = test.extend({
  storageState: async ({ accountState }, use) => use(accountState),
});

export { expect };
