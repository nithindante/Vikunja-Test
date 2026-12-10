import type { Page } from '@playwright/test';

export class LoginPage {
  readonly username;
  readonly password;
  readonly submitButton;
  readonly errorMessage;

  constructor(private readonly page: Page) {
    this.username = page.getByLabel('Username Or Email Address');
    this.password = page.getByLabel('Password', { exact: true });
    this.submitButton = page.getByRole('button', { name: 'Login', exact: true });
    this.errorMessage = page.getByText('Wrong username or password.');
  }

  async goto() {
    await this.page.goto('/login');
  }

  async login(username: string, password: string) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.submitButton.click();
  }
}
