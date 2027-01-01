import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from '@playwright/test'

const dir = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(dir, '../../../..')

export default defineConfig({
  testDir: dir,
  testMatch: '*.spec.ts',
  outputDir: path.join(dir, '.results'),
  reporter: 'list',
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:4317',
    headless: true,
    channel: process.env.PW_CHANNEL || 'chrome',
    trace: 'off',
  },
  webServer: {
    command:
      'pnpm exec vite --config ecosystem/reka-ui/test/browser/vite.config.ts --host 127.0.0.1 --port 4317 --strictPort',
    cwd: repoRoot,
    url: 'http://127.0.0.1:4317',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
