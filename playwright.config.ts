import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { defineConfig } from '@playwright/test'

// The e2e test uses its own database, so it never touches your data.
const dbPath = join(mkdtempSync(join(tmpdir(), 'to-e2e-')), 'e2e.db')
const API_PORT = 8100
const WEB_PORT = 5273

export default defineConfig({
  testDir: 'e2e',
  workers: 1,
  reporter: 'list',
  use: { baseURL: `http://127.0.0.1:${WEB_PORT}`, channel: 'chrome' },
  webServer: [
    {
      command: `uv run uvicorn backend.app.main:app --port ${API_PORT} --host 127.0.0.1`,
      url: `http://127.0.0.1:${API_PORT}/api/products`,
      env: { TO_DB: dbPath },
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev -w frontend -- --host 127.0.0.1 --strictPort',
      url: `http://127.0.0.1:${WEB_PORT}`,
      env: { WEB_PORT: String(WEB_PORT), API_URL: `http://127.0.0.1:${API_PORT}` },
      reuseExistingServer: false,
    },
  ],
})
