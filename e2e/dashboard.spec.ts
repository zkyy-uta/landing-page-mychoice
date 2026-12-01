import { expect, test, type Page } from '@playwright/test'
import { DASHBOARD_PAGES, gotoAndExpectHealthy } from './support/app'

async function totalWeight(page: Page): Promise<number> {
  const label = page.getByText(/Total Weight: \d+%/).first()
  const text = (await label.textContent()) ?? ''
  return Number(text.match(/Total Weight: (\d+)%/)?.[1] ?? Number.NaN)
}

test('SAW wizard: category → candidates → weights → ranking', async ({ page }) => {
  await page.goto('/dashboard')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('1. Category & Subcategory')

  const toStep2 = page.getByRole('button', { name: /Continue to Step 2/ })
  await expect(toStep2).toBeDisabled()

  await page.getByRole('button', { name: /^Technology/ }).click()
  await page.getByRole('button', { name: 'Laptop', exact: true }).click()
  await expect(toStep2).toBeEnabled()
  await toStep2.click()

  await expect(page.getByRole('heading', { level: 1 })).toContainText('2. Select Candidates')
  await expect(page.getByText(/options selected/)).toBeVisible()

  await page.getByRole('button', { name: /Continue to Step 3/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('3. Weights & SAW Priority')

  // Defaults can overshoot 100% on datasets with more than four criteria.
  for (let attempt = 0; attempt < 40 && (await totalWeight(page)) > 100; attempt += 1) {
    await page.getByRole('slider').first().press('ArrowLeft')
  }
  expect(await totalWeight(page)).toBe(100)

  const toStep4 = page.getByRole('button', { name: /Continue to Step 4/ })
  await expect(toStep4).toBeEnabled()
  await toStep4.click()

  await expect(page.getByRole('heading', { level: 1 })).toContainText('4. Review & Decision Cockpit')
  await expect(page.getByText('Top Recommendation #1')).toBeVisible()
  await expect(page.getByText(/Calculation complete/)).toBeVisible()
  await expect(page.getByText('SAW Score').first()).toBeVisible()
  await expect(page.getByText(/Scale 0–1 · index \d+\/100/)).toBeVisible()
})

test('the wizard blocks the next step until a subcategory is chosen', async ({ page }) => {
  await page.goto('/dashboard')

  const toStep2 = page.getByRole('button', { name: /Continue to Step 2/ })
  await page.getByRole('button', { name: /^Education/ }).click()
  await expect(toStep2).toBeDisabled()

  await page.getByRole('button', { name: 'Bootcamp', exact: true }).click()
  await expect(toStep2).toBeEnabled()
})

for (const path of DASHBOARD_PAGES) {
  test(`dashboard page ${path} renders without crashing`, async ({ page }) => {
    await gotoAndExpectHealthy(page, path)

    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
    expect(((await page.locator('body').innerText()) ?? '').length).toBeGreaterThan(200)
  })
}
