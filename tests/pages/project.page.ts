import type { Page } from '@playwright/test';
import type { Project } from '../api/vikunja-api';

export class ProjectPage {
  readonly addTaskInput;
  readonly titleError;

  constructor(private readonly page: Page) {
    this.addTaskInput = page.getByPlaceholder('Add a task…');
    this.titleError = page.getByText('Please specify a title.');
  }

  async goto(project: Project) {
    await this.page.goto(`/projects/${project.id}/${project.views[0].id}`);
  }

  /** The table view has no built-in filter; the list view hides done tasks. */
  async gotoTable(project: Project) {
    const table = project.views.find((view) => view.view_kind === 'table');
    await this.page.goto(`/projects/${project.id}/${table?.id}`);
  }

  async filter(query: string) {
    await this.page.getByRole('button', { name: 'Filters' }).click();
    const dialog = this.page.getByRole('dialog', { name: 'Filters' });
    await dialog.getByRole('textbox', { name: 'Filter query' }).pressSequentially(query);
    await dialog.getByRole('button', { name: 'Show results' }).click();
  }

  row(title: string) {
    return this.page.getByRole('row').filter({ hasText: title });
  }

  async addTask(title: string) {
    await this.addTaskInput.fill(title);
    await this.addTaskInput.press('Enter');
  }

  task(title: string) {
    return this.page.getByRole('link', { name: title });
  }
}
