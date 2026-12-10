import { test, expect } from '../fixtures';
import { newUser } from '../utils/data';

test.describe('registration', () => {
  test('AUTH-001 register with valid details', { annotation: { type: 'defect', description: 'DEF-001' } }, async ({ page, registerPage }) => {
    await registerPage.goto();
    await registerPage.fillForm(newUser());

    // A person holds the mouse button longer than the password check takes to run
    await registerPage.submitButton.click({ delay: 250 });

    await expect(page).not.toHaveURL(/\/register/);
  });

  test('AUTH-011 password stays after leaving the field', { annotation: { type: 'defect', description: 'DEF-001' } }, async ({ registerPage }) => {
    const user = newUser();
    await registerPage.goto();
    await registerPage.fillForm(user);

    await registerPage.password.press('Tab');

    // The check runs shortly after blur, so give the warning the chance to appear
    const warned = await registerPage.passwordWarning
      .waitFor({ timeout: 2_000 })
      .then(() => true, () => false);

    expect(warned, 'password warning shown').toBe(false);
    await expect(registerPage.password).toHaveValue(user.password);
  });
});

test.describe('login and logout', () => {
  test('AUTH-006 log in with valid credentials', { tag: '@smoke' }, async ({ page, api, loginPage }) => {
    const user = await api.createAccount();

    await loginPage.goto();
    await loginPage.login(user.username, user.password);

    await expect(page).not.toHaveURL(/\/login/);
    await expect(page.getByRole('button', { name: user.username })).toBeVisible();
  });

  test('AUTH-007 reject a wrong password', async ({ page, api, loginPage }) => {
    const user = await api.createAccount();

    await loginPage.goto();
    await loginPage.login(user.username, 'Wrong-Password-2026!');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  // Uses its own user: logging out would end a shared login
  test('AUTH-009 protected page needs login after logout', async ({ page, api, loginPage, appHeader, projectPage }) => {
    const user = await api.createAccount();
    const project = await api.createProject(user.token);
    await loginPage.goto();
    await loginPage.login(user.username, user.password);
    await expect(page).not.toHaveURL(/\/login/);

    await appHeader.logout(user.username);
    await expect(page).toHaveURL(/\/login/);
    await projectPage.goto(project);

    await expect(page).toHaveURL(/\/login/);
    // Logging out ended the sessions of this user, so log in again to clean up
    const { token } = await (await api.login(user.username, user.password)).json();
    await api.deleteProject(token, project.id);
  });
});
