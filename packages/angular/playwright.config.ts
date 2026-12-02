import { defineConfig } from '@playwright/test';

import { context7E2EProjects } from '../../common/tests/e2e/projects';

Reflect.deleteProperty(process.env, 'NO_COLOR');

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL: 'http://127.0.0.1:5176',
    trace: 'retain-on-failure'
  },
  projects: context7E2EProjects,
  webServer: [
    {
      command: 'pnpm exec ng serve demo --host 127.0.0.1 --port 5176',
      reuseExistingServer: !process.env.CI,
      url: 'http://127.0.0.1:5176'
    },
    {
      command: 'pnpm exec ng serve demo --configuration lazy --host 127.0.0.1 --port 5178',
      reuseExistingServer: false,
      url: 'http://127.0.0.1:5178'
    }
  ]
});
