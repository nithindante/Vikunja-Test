import type { Page } from '@playwright/test';

export class TaskDetailPage {
  readonly title;
  readonly markDoneButton;
  readonly markUndoneButton;
  readonly deleteButton;
  readonly trashedMessage;

  constructor(private readonly page: Page) {
    this.title = page.getByRole('heading', { name: 'Title' });
    this.markDoneButton = page.getByRole('button', { name: 'Mark task done!' });
    this.markUndoneButton = page.getByRole('button', { name: 'Mark as undone' });
    this.deleteButton = page.getByRole('button', { name: 'Delete', exact: true });
    this.trashedMessage = page.getByText('The task has been moved to the trash.');
  }

  async goto(taskId: number) {
    await this.page.goto(`/tasks/${taskId}`);
  }

  async rename(title: string) {
    const saved = this.page.waitForResponse(
      (response) => response.request().method() === 'PATCH' && /\/tasks\/\d+$/.test(response.url()),
    );
    await this.title.fill(title);
    await this.title.press('Enter');
    await saved;
  }
}
