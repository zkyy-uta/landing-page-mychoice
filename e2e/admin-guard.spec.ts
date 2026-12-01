import { expect, test } from '@playwright/test'

const ADMIN_PATHS = [
  '/admin',
  '/admin/users',
  '/admin/catalogue',
  '/admin/reports',
  '/admin/notifications',
  '/admin/settings',
] as const

for (const path of ADMIN_PATHS) {
  test(`guest visiting ${path} is sent to the admin login`, async ({ page }) => {
    await page.goto(path)

    await expect(page).toHaveURL(/\/admin\/login$/)
    await expect(page.getByRole('heading', { name: /sign in to the console/i })).toBeVisible()
    await expect(page.getByLabel('Email address')).toBeVisible()
    await expect(page.getByLabel('Password')).toBeVisible()
  })
}

test('admin login page does not reveal the console to guests', async ({ page }) => {
  await page.goto('/admin/login')

  await expect(page.getByRole('heading', { name: /sign in to the console/i })).toBeVisible()
  await expect(page.getByRole('link', { name: /back to mychoice/i })).toBeVisible()
  await expect(page.getByRole('navigation').filter({ hasText: 'User Management' })).toHaveCount(0)
})

test('admin sign-in with real credentials lands on the overview', async ({ page }) => {
  const email = process.env.E2E_ADMIN_EMAIL
  const password = process.env.E2E_ADMIN_PASSWORD
  test.skip(!email || !password, 'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run this live sign-in test.')

  await page.goto('/admin/login')
  await page.getByLabel('Email address').fill(email!)
  await page.getByLabel('Password').fill(password!)
  await page.getByRole('button', { name: /^sign in$/i }).click()

  await expect(page).toHaveURL(/\/admin$/)
  await expect(page.getByRole('link', { name: 'User Management' })).toBeVisible()
})
