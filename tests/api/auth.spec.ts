import { test, expect } from '../fixtures';
import { newUser } from '../utils/data';

test('AUTH-002 reject registration with an existing email', async ({ api }) => {
  const existing = await api.createAccount();
  const duplicate = { ...newUser(), email: existing.email };

  const registration = await api.register(duplicate);

  expect(registration.status()).toBe(400);
  expect((await api.login(duplicate.username, duplicate.password)).status()).toBe(403);
});

test('AUTH-008 reject login for an unknown account', async ({ api }) => {
  const stranger = newUser();

  const login = await api.login(stranger.username, stranger.password);

  expect(login.status()).toBe(403);
  expect(await login.json()).not.toHaveProperty('token');
});
