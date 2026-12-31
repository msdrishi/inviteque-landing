import { defineConfig, devices } from '@playwright/test'

// Builds the app and tests that build with a fake API (see e2e/fixtures.js), so it never touches real data.
const PORT = 5181
const OUT = 'node_modules/.e2e-build'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: 4,
  timeout: 45_000,
  expect: { timeout: 20_000 }, // invites show a loading screen first
  use: { baseURL: `http://localhost:${PORT}`, channel: 'chrome', screenshot: 'only-on-failure' },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'], channel: 'chrome' } },
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } }, grep: /@desktop/ },
  ],
  webServer: {
    command: `npx vite build --outDir ${OUT} --logLevel error && npx vite preview --outDir ${OUT} --port ${PORT} --strictPort`,
    port: PORT,
    reuseExistingServer: false, // an old server would test old code
    timeout: 120_000,
    env: { VITE_API_URL: 'http://api.invalid' },
  },
})
