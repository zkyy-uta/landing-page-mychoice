import { defineConfig, devices } from '@playwright/test'

/**
 * I18 — the app with no Supabase configuration.
 *
 * A separate config so the empty VITE_ variables only apply to this server:
 * Vite gives real process.env values precedence over `.env`, so the app runs
 * through `getSupabase() === null` without touching the configured project.
 */

const PORT = Number(process.env.E2E_NO_ENV_PORT ?? 4174)
const BASE_URL = `http://127.0.0.1:${PORT}`

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/no-env.spec.ts',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium-no-env', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npm run dev -- --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: BASE_URL,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      VITE_SUPABASE_URL: '',
      VITE_SUPABASE_ANON_KEY: '',
    },
  },
})
