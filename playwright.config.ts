import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  workers: 2,
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'python -m http.server --directory dist --bind 127.0.0.1 4173',
    stderr: 'ignore',
    url: 'http://127.0.0.1:4173',
  },
})
