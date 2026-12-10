import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://localhost:3456';

export default defineConfig({
  testDir: './tests',
  globalSetup: './tests/global-setup.ts',
  // One at a time: parallel registrations return 500 on this SQLite setup (DEF-005)
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'api', testDir: './tests/api' },
    { name: 'ui', testDir: './tests/ui', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: 'docker compose up',
    url: `${baseURL}/api/v1/info`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    // Without this the container keeps running after the tests finish
    gracefulShutdown: { signal: 'SIGTERM', timeout: 10_000 },
  },
});
