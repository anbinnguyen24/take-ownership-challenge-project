import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const api = process.env.API_URL ?? 'http://127.0.0.1:8000'

export default defineConfig({
  plugins: [react()],
  server: {
    // IPv4 loopback: http://127.0.0.1 and http://localhost both reach it.
    host: '127.0.0.1',
    port: Number(process.env.WEB_PORT ?? 5173),
    proxy: { '/api': api, '/images': api },
  },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
})
