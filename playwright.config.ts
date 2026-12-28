import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'

const systemChrome = '/usr/bin/chromium'
export default defineConfig({
  testDir: 'tests',
  workers: 2,
  timeout: 45000,
  use: {
    baseURL: 'http://localhost:4173',
    launchOptions: existsSync(systemChrome) ? { executablePath: systemChrome } : {},
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  },
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort --bypass-lock',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
  },
})
