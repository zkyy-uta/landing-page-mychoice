import { expect, test } from '@playwright/test'

test('navbar routes between public pages', async ({ page }) => {
  await page.goto('/')

  const header = page.getByRole('banner')
  await header.getByRole('link', { name: 'Features', exact: true }).click()
  await expect(page).toHaveURL(/\/features$/)
  await expect(page.getByRole('heading', { level: 1 }).first()).toContainText(/Everything You Need/i)

  await page.getByRole('banner').getByRole('link', { name: 'Pricing', exact: true }).click()
  await expect(page).toHaveURL(/\/pricing$/)
  await expect(page.getByRole('heading', { level: 1 }).first()).toContainText(/Choose the Plan/i)

  await page.getByRole('banner').getByRole('link', { name: 'FAQ', exact: true }).click()
  await expect(page).toHaveURL(/\/faq$/)
  await expect(page.getByRole('heading', { level: 1 }).first()).toContainText(/How Can We Help/i)
})

test('footer product links open the dashboard pages', async ({ page }) => {
  await page.goto('/about')
  const footer = page.getByRole('contentinfo')

  await footer.getByRole('link', { name: 'Decision Ranking' }).click()
  await expect(page).toHaveURL(/\/dashboard\/ranking$/)
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
})

test('responsive web: the hamburger menu opens and navigates on a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  await expect(page.getByRole('button', { name: 'Toggle menu' })).toBeVisible()
  await page.getByRole('button', { name: 'Toggle menu' }).click()

  const header = page.getByRole('banner')
  const exploreLink = header.getByRole('link', { name: 'Explore', exact: true })
  await expect(exploreLink).toBeVisible()
  await exploreLink.click()

  await expect(page).toHaveURL(/\/explore$/)
  await expect(page.getByRole('heading', { level: 1 }).first()).toContainText(/Explore MyChoice/i)
})
