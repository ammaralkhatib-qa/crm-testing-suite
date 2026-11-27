import { defineConfig, devices } from '@playwright/test';

// EspoCRM public demo: signs visitors in automatically as the published demo admin (admin / 1).
export const BASE_URL = process.env.CRM_BASE_URL ?? 'https://demo.us.espocrm.com';

export default defineConfig({
  testDir: './tests',
  // One worker on purpose: the target is a shared public demo, so keep the load light.
  workers: 1,
  fullyParallel: false,
  // The demo sits behind a proxy that now and then answers 502; one retry absorbs that without hiding real failures.
  retries: process.env.CI ? 2 : 1,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    viewport: { width: 1400, height: 900 },
  },
  projects: [
    { name: 'api', testDir: './tests/api' },
    { name: 'chromium', testDir: './tests/ui', use: { ...devices['Desktop Chrome'], viewport: { width: 1400, height: 900 } } },
    { name: 'consistency', testDir: './tests/consistency', use: { ...devices['Desktop Chrome'], viewport: { width: 1400, height: 900 } } },
  ],
});
