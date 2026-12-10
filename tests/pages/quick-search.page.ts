import { expect, type Page } from '@playwright/test';

export class QuickSearch {
  readonly dialog;
  readonly noResults;

  constructor(private readonly page: Page) {
    this.dialog = page.getByRole('dialog');
    this.noResults = this.dialog.getByText('No results');
  }

  async search(text: string) {
    // The shortcut is ignored until the app has finished loading
    await expect(async () => {
      await this.page.keyboard.press('Control+k');
      await expect(this.dialog).toBeVisible({ timeout: 1_000 });
    }).toPass();
    await this.dialog.getByRole('textbox').or(this.dialog.getByRole('combobox')).fill(text);
  }

  result(title: string) {
    return this.dialog.getByText(title);
  }
}
