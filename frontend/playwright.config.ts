import { defineConfig, devices } from '@playwright/test';

// E2E-testi (ADR 0013). V CI tečejo proti izoliranemu okolju: Postgres s testnimi podatki, backend iz JAR-a in
// lažni OpenRouter (e2e/okolje/). Prijava gre prek pravega Supabase z demo računom.
const baseURL = process.env.E2E_BASE_URL ?? 'http://localhost:4173';

export default defineConfig({
  testDir: './e2e',
  // vsi testi si delijo demo račun (OpenRouter ključ), zato tečejo zaporedno
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  outputDir: 'test-results',
  use: {
    baseURL,
    locale: 'sl-SI',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // brez E2E_BASE_URL zažene vite preview nad zgrajenim frontendom (npm run build)
  webServer: process.env.E2E_BASE_URL ? undefined : {
    command: 'npm run preview -- --port 4173 --strictPort',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
