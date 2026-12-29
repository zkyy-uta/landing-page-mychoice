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
  { path: '/faq', heading: /How Can We Help You/i },
  { path: '/explore', heading: /Category & Subcategory/i },
  { path: '/login', heading: /Choose How You Want to Sign In/i },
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

test('the fixed weight panel opens the app promo in this browser', async ({ page }) => {
  await page.goto('/explore')

  await page.getByRole('button', { name: /want to change the priority/i }).click()
  await expect(page.getByRole('dialog')).toContainText(/Want to Change the Priority/i)
  await expect(page.getByRole('dialog').getByRole('link', { name: /download mychoice app/i })).toBeVisible()
})

test('the navbar opens the mobile menu in this browser', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  await page.getByRole('button', { name: /open menu|menu/i }).first().click()
  await page.getByRole('link', { name: /^Explore$/i }).first().click()

  await expect(page).toHaveURL(/\/explore$/)
})

test('the wave background renders and moves in this browser', async ({ page }) => {
  const errors = trackPageErrors(page)
  await page.goto('/')

  const wave = page.locator('svg.wave-background')
  await expect(wave).toBeVisible()
  await expect(page.locator('svg.wave-background path')).toHaveCount(4)

  const firstLayer = page.locator('svg.wave-background path').first()
  const before = await firstLayer.getAttribute('transform')
  await expect.poll(async () => firstLayer.getAttribute('transform'), { timeout: 4000 }).not.toBe(before)

  expect(errors).toEqual([])
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('the CSS gradient fallback replaces the animated wave', async ({ page }) => {
    await page.goto('/')

    await expect(page.locator('svg.wave-background')).toHaveCount(0)
    const fallback = page.locator('.wave-static')
    await expect(fallback).toBeVisible()

    const background = await fallback.evaluate((element) => getComputedStyle(element).backgroundImage)
    expect(background).toContain('gradient')
  })
})

test('a published page has no horizontal overflow at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/faq')

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  )
  expect(overflow).toBeLessThanOrEqual(2)
})
