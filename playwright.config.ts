import { defineConfig, devices } from '@playwright/test'

/**
 * End-to-end tests against the production build, in a real browser.
 * Locally they use the installed Chrome; CI installs Playwright's Chromium.
 */
const port = 4173
const base = `http://localhost:${String(port)}/fridge-scanner/`

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  // In CI, the github reporter turns failures into annotations on the run page.
  reporter: process.env.CI ? [['github'], ['list'], ['html', { open: 'never' }]] : 'list',
  // One baseline per screenshot, made on Linux in CI (see e2e/visual.spec.ts).
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}{ext}',
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled', caret: 'hide' },
  },
  use: {
    baseURL: base,
    trace: 'retain-on-failure',
    // Animations are tested by eye; here they would only slow things down.
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  },
  projects: [
    {
      name: 'mobile',
      use: {
        ...devices['Pixel 7'],
        ...(process.env.CI ? {} : { channel: 'chrome' }),
      },
    },
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 900 },
        ...(process.env.CI ? {} : { channel: 'chrome' }),
      },
    },
  ],
  webServer: {
    command: `npx vite preview --port ${String(port)} --strictPort`,
    url: base,
    reuseExistingServer: !process.env.CI,
  },
})
