import { expect, test } from '@playwright/test'
import { PUBLIC_PAGES, gotoAndExpectHealthy } from './support/app'

for (const item of PUBLIC_PAGES) {
  test(`public page ${item.path} renders header, heading, footer and CTA`, async ({ page }) => {
    await gotoAndExpectHealthy(page, item.path)

    await expect(page.getByRole('heading', { level: 1 }).first()).toContainText(item.heading)
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.getByRole('contentinfo')).toBeVisible()
    await expect(page.getByRole('link', { name: /try mychoice/i }).first()).toBeVisible()
  })
}

test('public pages do not leak browser console errors', async ({ page }) => {
  const consoleErrors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })

  for (const item of PUBLIC_PAGES) {
    await gotoAndExpectHealthy(page, item.path)
  }

  const unexpected = consoleErrors.filter(
    (line) => !/favicon|failed to load resource|net::ERR/i.test(line)
  )
  expect(unexpected).toEqual([])
})
