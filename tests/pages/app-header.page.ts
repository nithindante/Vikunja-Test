import type { Page } from '@playwright/test';

export class AppHeader {
  constructor(private readonly page: Page) {}

  async logout(username: string) {
    await this.page.getByRole('button', { name: username }).click();
    await this.page.getByText('Logout', { exact: true }).click();
  }
}
