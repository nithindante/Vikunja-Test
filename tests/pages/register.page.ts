import type { Page } from '@playwright/test';
import type { User } from '../utils/data';

export class RegisterPage {
  readonly username;
  readonly email;
  readonly password;
  readonly submitButton;
  readonly passwordWarning;

  constructor(private readonly page: Page) {
    this.username = page.getByLabel('Username');
    this.email = page.getByLabel('Email address');
    this.password = page.getByLabel('Password', { exact: true });
    this.submitButton = page.getByRole('button', { name: 'Create account' });
    this.passwordWarning = page.getByText('Please provide a password.');
  }

  async goto() {
    await this.page.goto('/register');
  }

  /** Types key by key, as the password defects do not show with an instant fill. */
  async fillForm(user: User) {
    await this.username.pressSequentially(user.username);
    await this.email.pressSequentially(user.email);
    await this.password.pressSequentially(user.password);
  }
}
