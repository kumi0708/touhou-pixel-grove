import { defineConfig, devices } from '@playwright/test';

const port = 4183;
// 公開後のスモークテストは E2E_URL に公開先を渡して同じテストを使う
const remote = process.env.E2E_URL;

// 手元に別の版のChromiumしかないとき、その実行ファイルを指定して使う
const executablePath = process.env.PW_CHROMIUM_PATH;
const chromium = executablePath ? { launchOptions: { executablePath } } : {};

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: process.env.CI ? 2 : 3,
  reporter: [['list'], ['json', { outputFile: process.env.E2E_REPORT ?? 'test-results/e2e.json' }]],
  use: { baseURL: remote ?? `http://localhost:${port}/touhou-pixel-grove/`, locale: 'ja-JP', trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], ...chromium } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 7'], ...chromium } },
    { name: 'mobile-webkit', use: { ...devices['iPhone 14'] } },
  ],
  webServer: remote ? undefined : {
    command: `npm run build && npx vite preview --port ${port} --strictPort`,
    url: `http://localhost:${port}/touhou-pixel-grove/`,
    reuseExistingServer: !process.env.CI,
  },
});
