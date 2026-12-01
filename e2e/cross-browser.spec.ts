import { expect, test } from '@playwright/test'
import { trackPageErrors } from './support/app'

/**
 * Cross-browser smoke (FE-X-01).
 *
 * Runs once per configured browser project (firefox, webkit) against the same
 * dev server. Full suites stay on Chromium; this checks that the layout, routing
 * and the decision wizard work in the other engines.
 */

const PAGES = [
  { path: '/', heading: /Better Decisions/i },
  { path: '/pricing', heading: /Choose the Plan That Fits/i },
  { path: '/faq', heading: /How Can We Help You/i },
  { path: '/dashboard', heading: /Category & Subcategory/i },
  { path: '/admin/login', heading: /One console for every decision/i },
] as const

for (const { path, heading } of PAGES) {
  test(`${path} renders in this browser`, async ({ page }) => {
    const errors = trackPageErrors(page)
    const response = await page.goto(path, { waitUntil: 'domcontentloaded' })

    expect(response?.status() ?? 0).toBeLessThan(400)
    await expect(page.getByRole('heading', { level: 1 }).first()).toContainText(heading)
    await expect(page.locator('#root')).not.toBeEmpty()
    expect(errors).toEqual([])
  })
}

test('the SAW wizard advances to the candidate step in this browser', async ({ page }) => {
  await page.goto('/dashboard')

  await page.getByRole('button', { name: /^Technology/ }).click()
  await page.getByRole('button', { name: 'Laptop', exact: true }).click()
  await page.getByRole('button', { name: /Continue to Step 2/ }).click()

  await expect(page.getByRole('heading', { level: 1 })).toContainText('2. Select Candidates')
})

test('the navbar opens the mobile menu in this browser', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  await page.getByRole('button', { name: /open menu|menu/i }).first().click()
  await page.getByRole('link', { name: /^Explore$/i }).first().click()

  await expect(page).toHaveURL(/\/explore$/)
})

test('a published page has no horizontal overflow at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/pricing')

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  )
  expect(overflow).toBeLessThanOrEqual(2)
})
