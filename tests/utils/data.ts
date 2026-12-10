import { randomUUID } from 'node:crypto';

export const PASSWORD = 'Vikunja-QA-2026!';

export const unique = (prefix: string) => `${prefix}-${randomUUID().slice(0, 8)}`;

export function newUser(prefix = 'qa') {
  const username = unique(prefix);
  return { username, email: `${username}@example.test`, password: PASSWORD };
}

export type User = ReturnType<typeof newUser>;
