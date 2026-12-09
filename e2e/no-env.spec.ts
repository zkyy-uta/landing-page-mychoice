import { expect, test } from '@playwright/test'
import { trackPageErrors } from './support/app'

/**
 * I18 — boots against a dev server started with empty VITE_SUPABASE_URL /
 * VITE_SUPABASE_ANON_KEY (see playwright.no-env.config.ts).
 */

const PAGES = [
  { path: '/', heading: /Better Decisions/i },
  { path: '/explore', heading: /Category & Subcategory/i },
  { path: '/login', heading: /Choose How You Want to Sign In/i },
  { path: '/admin/login', heading: /One console for every decision/i },
] as const

for (const { path, heading } of PAGES) {
  test(`${path} renders without Supabase configuration`, async ({ page }) => {
    const errors = trackPageErrors(page)
    const response = await page.goto(path, { waitUntil: 'domcontentloaded' })

    expect(response?.status() ?? 0).toBeLessThan(400)
    await expect(page.getByRole('heading', { level: 1 }).first()).toContainText(heading)
    expect(errors).toEqual([])
  })
}

test('the signup CTA is still usable without Supabase', async ({ page }) => {
  await page.goto('/')
  await page.locator('#signup').scrollIntoViewIfNeeded()

  await expect(page.locator('#signup-email')).toBeVisible()
  await expect(page.getByRole('button', { name: /claim now/i })).toBeVisible()
})
