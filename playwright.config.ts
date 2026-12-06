import { defineConfig, devices } from '@playwright/test'

const browser = { ...devices['Desktop Chrome'] }
const port = Number(process.env.PLAYWRIGHT_PORT ?? 3210)
const baseURL = `http://127.0.0.1:${port}`
const publicTests = /screenshot\.test\.ts/
const liveRecovery = process.env.FOUNDIT_RUN_RECOVERY === '1'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  workers: 2,
  reporter: 'list',
  use: { baseURL, trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', testMatch: publicTests, use: browser },
    ...[
      { width: 360, height: 640 }, { width: 390, height: 844 }, { width: 768, height: 1024 },
      { width: 1024, height: 768 }, { width: 1440, height: 900 },
    ].map((viewport) => ({
      name: `viewport-${viewport.width}`, testMatch: publicTests, use: { ...browser, viewport },
    })),
    { name: 'a11y', testMatch: /accessibility\.test\.ts/, use: { ...browser, viewport: { width: 390, height: 844 } } },
    ...(liveRecovery ? [{ name: 'recovery', testMatch: /recovery\.test\.ts/, use: browser }] : []),
  ],
  webServer: {
    command: `npm run dev -- --hostname 127.0.0.1 --port ${port}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120000,
  },
})
