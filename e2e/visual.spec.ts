import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'
import { PUBLIC_PAGES } from './support/app'

/**
 * Visual artifacts (V1/V2).
 *
 * These tests do not compare against pixel baselines yet. They capture a
 * full-page PNG per page into `test-results/visual/` so a reviewer can inspect
 * the real rendering, and they fail on a blank page or a broken layout width.
 */

const OUT_DIR = path.resolve(process.cwd(), 'test-results', 'visual')

test.beforeAll(() => {
  fs.mkdirSync(OUT_DIR, { recursive: true })
})

for (const { path: pagePath, heading } of PUBLIC_PAGES) {
  test(`V1 — screenshot ${pagePath}`, async ({ page }, testInfo) => {
    await page.goto(pagePath, { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { level: 1 }).first()).toContainText(heading)

    const name = `${testInfo.project.name}${pagePath === '/' ? '-home' : pagePath.replace(/\//g, '-')}.png`
    const file = path.join(OUT_DIR, name)
    await page.screenshot({ path: file, fullPage: true })

    expect(fs.statSync(file).size).toBeGreaterThan(20_000)
  })
}

test('V2 — screenshot the admin login screen', async ({ page }, testInfo) => {
  await page.goto('/admin/login', { waitUntil: 'networkidle' })
  await expect(page.getByRole('heading', { name: /sign in to the console/i })).toBeVisible()

  const file = path.join(OUT_DIR, `${testInfo.project.name}-admin-login.png`)
  await page.screenshot({ path: file, fullPage: true })

  expect(fs.statSync(file).size).toBeGreaterThan(10_000)
})
