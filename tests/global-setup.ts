import { readFileSync } from 'node:fs';
import { request, type FullConfig } from '@playwright/test';

/** Stops the run if the server on port 3456 is not the version pinned in docker-compose.yml. */
export default async function globalSetup(config: FullConfig) {
  const pinned = readFileSync('docker-compose.yml', 'utf8').match(/vikunja\/vikunja:(\S+)/)?.[1];
  const api = await request.newContext({ baseURL: config.projects[0].use.baseURL });
  const { version } = await (await api.get('/api/v1/info')).json();
  await api.dispose();

  if (version !== `v${pinned}`) {
    throw new Error(
      `Expected Vikunja v${pinned} but found ${version}. Stop whatever else is using port 3456.`,
    );
  }
}
