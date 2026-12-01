import { expect, test, type Page } from '@playwright/test'
import { trackPageErrors } from './support/app'

/**
 * Live admin console checks.
 *
 * These tests talk to the real Supabase project configured in `.env`, so they
 * run only when real test credentials are supplied:
 *
 *   E2E_ADMIN_EMAIL=... E2E_ADMIN_PASSWORD=... npm run test:e2e
 *
 * The suite is read-only: it never changes a role, a setting, a catalogue row
 * or a review. Anything that would write to the project is intentionally left
 * out (see I10/I12-save/I13-moderate in LAPORAN_HASIL_PENGUJIAN.md).
 */

const ADMIN_PATHS = [
  '/admin',
  '/admin/users',
  '/admin/catalogue',
  '/admin/reports',
  '/admin/notifications',
  '/admin/settings',
] as const

const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD
const USER_EMAIL = process.env.E2E_USER_EMAIL
const USER_PASSWORD = process.env.E2E_USER_PASSWORD

const missingAdminMessage =
  'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD (a real administrator account) to run the live console tests.'

async function signIn(page: Page, email: string, password: string) {
  await page.goto('/admin/login')
  await page.getByLabel('Email address').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: /^sign in$/i }).click()
}

test.describe('live admin console', () => {
  test.beforeEach(() => {
    test.skip(!ADMIN_EMAIL || !ADMIN_PASSWORD, missingAdminMessage)
  })

  test('I5/E5 — an administrator signs in and lands on the overview', async ({ page }) => {
    const errors = trackPageErrors(page)
    await signIn(page, ADMIN_EMAIL!, ADMIN_PASSWORD!)

    await expect(page).toHaveURL(/\/admin$/)
    await expect(page.getByRole('link', { name: 'User Management' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Catalogue & Criteria' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
    expect(errors).toEqual([])
  })

  test('I6 — a wrong password is rejected without opening the console', async ({ page }) => {
    await signIn(page, ADMIN_EMAIL!, 'definitely-the-wrong-password-123')

    await expect(page).toHaveURL(/\/admin\/login$/)
    await expect(page.getByLabel('Password')).toBeVisible()
    await expect(page.getByRole('link', { name: 'User Management' })).toHaveCount(0)
    await expect(page.getByText(/invalid|incorrect|wrong|failed|not an administrator/i).first()).toBeVisible()
  })

  test('the sidebar opens every console page for a signed-in admin', async ({ page }) => {
    await signIn(page, ADMIN_EMAIL!, ADMIN_PASSWORD!)
    await expect(page).toHaveURL(/\/admin$/)

    for (const path of ADMIN_PATHS) {
      const errors = trackPageErrors(page)
      await page.goto(path)

      await expect(page, `redirected away from ${path}`).toHaveURL(new RegExp(`${path.replace(/\//g, '\\/')}$`))
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
      expect(((await page.locator('body').innerText()) ?? '').length).toBeGreaterThan(200)
      expect(errors, `uncaught page errors on ${path}`).toEqual([])
    }
  })

  test('I9/E6 — user management lists the real accounts table', async ({ page }) => {
    await signIn(page, ADMIN_EMAIL!, ADMIN_PASSWORD!)
    await page.goto('/admin/users')

    await expect(page.getByRole('heading', { name: 'User Management' })).toBeVisible()
    await expect(page.getByText(/Loading users/i)).toBeHidden({ timeout: 30000 })
    await expect(page.getByText(/\d+ accounts? found/)).toBeVisible()

    const table = page.getByRole('table')
    const empty = page.getByText(/No accounts yet in public\.users/i)
    await expect(table.or(empty)).toBeVisible()

    if (await table.isVisible()) {
      await expect(page.getByRole('columnheader', { name: 'User' })).toBeVisible()
      await expect(page.getByRole('columnheader', { name: 'Role' })).toBeVisible()
      expect(await page.getByRole('row').count()).toBeGreaterThan(1)
    }
  })

  test('I9 — the user search narrows the list without touching data', async ({ page }) => {
    await signIn(page, ADMIN_EMAIL!, ADMIN_PASSWORD!)
    await page.goto('/admin/users')

    const search = page.getByLabel('Search users')
    await search.fill('this-account-should-not-exist@example.invalid')
    await expect(page.getByText(/No account matches these filters/i)).toBeVisible()
    await expect(page.getByText(/0 accounts found/)).toBeVisible()
  })

  test('I11/E7 — the catalogue page reads real categories', async ({ page }) => {
    await signIn(page, ADMIN_EMAIL!, ADMIN_PASSWORD!)
    await page.goto('/admin/catalogue')

    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
    await expect(page.getByText(/Loading/i)).toBeHidden({ timeout: 30000 })
    await expect(page.getByRole('button', { name: /add/i }).first()).toBeVisible()
  })

  test('I12 — system settings load the saved engine configuration', async ({ page }) => {
    await signIn(page, ADMIN_EMAIL!, ADMIN_PASSWORD!)
    await page.goto('/admin/settings')

    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
    await expect(page.getByRole('switch').first()).toBeVisible()
    expect(await page.getByRole('switch').count()).toBeGreaterThan(1)
    await expect(page.getByText(/maintenance mode/i).first()).toBeVisible()
  })

  test('I13/E6 — reports page opens the real feedback list', async ({ page }) => {
    await signIn(page, ADMIN_EMAIL!, ADMIN_PASSWORD!)
    await page.goto('/admin/reports')

    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
    await expect(page.getByText(/Loading/i)).toBeHidden({ timeout: 30000 })
    expect(((await page.locator('main').innerText()) ?? '').length).toBeGreaterThan(80)
  })

  test('S6 — signing out ends the console session', async ({ page }) => {
    await signIn(page, ADMIN_EMAIL!, ADMIN_PASSWORD!)
    await expect(page).toHaveURL(/\/admin$/)

    await page.getByRole('button', { name: /chevrons|superuser|admin/i }).last().click()
    await page.getByRole('button', { name: /sign out/i }).click()

    await expect(page).toHaveURL(/\/admin\/login$/)
    await page.goto('/admin/users')
    await expect(page).toHaveURL(/\/admin\/login$/)
  })
})

test.describe('live console authorisation', () => {
  test.beforeEach(() => {
    test.skip(
      !ADMIN_EMAIL || !ADMIN_PASSWORD || !USER_EMAIL || !USER_PASSWORD,
      'Set E2E_ADMIN_EMAIL/E2E_ADMIN_PASSWORD and E2E_USER_EMAIL/E2E_USER_PASSWORD to run the role checks.'
    )
  })

  test('I8 — a regular account cannot open the console', async ({ page }) => {
    await signIn(page, USER_EMAIL!, USER_PASSWORD!)

    await expect(page).toHaveURL(/\/admin\/login$/)
    await expect(page.getByRole('link', { name: 'User Management' })).toHaveCount(0)
    await expect(page.getByText(/not an administrator|access denied|signed out/i).first()).toBeVisible()
  })
})
