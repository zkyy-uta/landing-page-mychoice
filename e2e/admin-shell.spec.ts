/**
 * E2E tests for the admin shell with a mocked Supabase session.
 *
 * These tests do not touch the real Supabase project: auth and REST requests
 * are intercepted and answered with fake admin data.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test, type Page } from '@playwright/test'

function supabaseProjectRef(): string | null {
  let url = process.env.VITE_SUPABASE_URL ?? ''
  if (!url) {
    try {
      const env = readFileSync(resolve(process.cwd(), '.env'), 'utf8')
      url =
        env
          .match(/^VITE_SUPABASE_URL=(.*)$/m)?.[1]
          ?.trim()
          .replace(/^["']|["']$/g, '') ?? ''
    } catch {
      // No .env file; fall back to the skip below.
    }
  }
  try {
    const host = new URL(url).hostname
    return host.endsWith('.supabase.co') ? host.split('.')[0] : null
  } catch {
    return null
  }
}

const PROJECT_REF = supabaseProjectRef()

const nowIso = new Date().toISOString()

const adminUser = {
  id: 'admin-1',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'admin@example.com',
  user_metadata: { full_name: 'Admin User' },
  app_metadata: {},
  created_at: nowIso,
}

const adminRow = {
  id_pengguna: 'admin-1',
  email: 'admin@example.com',
  nama: 'Admin User',
  role: 'admin',
  plan: 'premium',
  status_akun: 'aktif',
  jenis_langganan: 'premium',
  tanggal_dibuat: nowIso,
}

const session = {
  access_token: 'mock-access-token',
  refresh_token: 'mock-refresh-token',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: adminUser,
}

type MockSessionOptions = {
  /** Value of the admin "session_timeout" setting (default: "12 hours"). */
  sessionTimeout?: string
}

async function mockAdminSession(page: Page, options: MockSessionOptions = {}) {
  const { sessionTimeout } = options
  let savedEngine: Record<string, unknown> | null = null
  await page.route('**/realtime/**', (route) => route.abort())

  await page.route('**/auth/v1/**', (route) => {
    const url = route.request().url()
    const body = url.includes('/user') ? adminUser : session
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(body),
    })
  })

  await page.route('**/rest/v1/**', (route) => {
    const url = route.request().url()
    if (url.includes('admin_settings')) {
      if (route.request().method() !== 'GET') {
        const payload = route.request().postDataJSON() as { engine?: Record<string, unknown> } | null
        if (payload?.engine) savedEngine = payload.engine
        return route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: '[]',
        })
      }
      const engine = savedEngine ?? (sessionTimeout ? { session_timeout: sessionTimeout } : {})
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ engine }),
      })
    }
    if (url.includes('users') && url.includes('id_pengguna=eq.admin-1')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(adminRow),
      })
    }
    if (url.includes('users')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([adminRow]),
      })
    }
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '[]',
    })
  })

  await page.addInitScript(
    ([key, value]) => {
      // Tests can clear the session and reload; do not seed it again then.
      if (sessionStorage.getItem('mychoice:test:skip-seed') === '1') return
      localStorage.setItem(key, value)
      localStorage.setItem('mychoice:admin:last-active', String(Date.now()))
    },
    [`sb-${PROJECT_REF}-auth-token`, JSON.stringify(session)]
  )
}

async function openAdmin(page: Page, options: MockSessionOptions = {}) {
  await mockAdminSession(page, options)
  await page.goto('/admin')
  await expect(page.getByRole('banner')).toBeVisible()
}

test.describe('Admin shell (mobile drawer)', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test.beforeEach(async ({ page }) => {
    test.skip(!PROJECT_REF, 'Supabase URL is not configured in .env')
    await openAdmin(page)
  })

  test('close button sits above the sidebar header and is clickable', async ({ page }) => {
    await page.getByRole('button', { name: 'Open navigation' }).click()

    const closeButton = page.getByRole('button', { name: 'Close navigation' })
    await expect(closeButton).toBeVisible()

    // Regression guard for the z-index bug: the hit target at the center of the
    // button must be the button (or its icon), not the sidebar header on top.
    const hit = await closeButton.evaluate((el) => {
      const rect = el.getBoundingClientRect()
      const top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
      return { hitButton: top !== null && (top === el || el.contains(top)) }
    })
    expect(hit.hitButton).toBe(true)

    await closeButton.click()
    await expect(closeButton).toBeHidden()
    await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused()

    // The drawer can be opened again after closing.
    await page.getByRole('button', { name: 'Open navigation' }).click()
    await expect(closeButton).toBeVisible()
  })

  test('Escape closes the drawer and returns focus to the menu button', async ({ page }) => {
    await page.getByRole('button', { name: 'Open navigation' }).click()

    const closeButton = page.getByRole('button', { name: 'Close navigation' })
    await expect(closeButton).toBeVisible()

    await page.keyboard.press('Escape')

    await expect(closeButton).toBeHidden()
    await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused()
  })

  test('focus starts in the drawer and stays inside while tabbing', async ({ page }) => {
    await page.getByRole('button', { name: 'Open navigation' }).click()

    const drawer = page.getByRole('dialog', { name: 'Admin navigation' })
    await expect(drawer).toBeVisible()
    await expect(drawer).toHaveAttribute('aria-modal', 'true')

    const closeButton = page.getByRole('button', { name: 'Close navigation' })
    await expect(closeButton).toBeFocused()

    // Shift+Tab on the first control wraps to the last control in the drawer.
    await page.keyboard.press('Shift+Tab')
    const lastInsideDrawer = await page.evaluate(() => {
      const dialog = document.querySelector('[role="dialog"][aria-label="Admin navigation"]')
      return dialog !== null && document.activeElement !== null && dialog.contains(document.activeElement)
    })
    expect(lastInsideDrawer).toBe(true)
    await expect(page.getByRole('link', { name: 'Support' })).toBeFocused()

    // Tab on the last control wraps back to the first control.
    await page.keyboard.press('Tab')
    await expect(closeButton).toBeFocused()

    // Tabbing through every control never leaves the drawer.
    const focusCount = await drawer
      .locator('a[href], button:not([disabled])')
      .evaluateAll((elements) => elements.filter((el) => el.getClientRects().length > 0).length)
    for (let index = 0; index <= focusCount + 1; index++) {
      await page.keyboard.press('Tab')
      const stillInside = await page.evaluate(() => {
        const dialog = document.querySelector('[role="dialog"][aria-label="Admin navigation"]')
        return dialog !== null && document.activeElement !== null && dialog.contains(document.activeElement)
      })
      expect(stillInside).toBe(true)
    }
  })

  test('clicking a navigation link closes the drawer and changes the page', async ({ page }) => {
    await page.getByRole('button', { name: 'Open navigation' }).click()

    const closeButton = page.getByRole('button', { name: 'Close navigation' })
    await expect(closeButton).toBeVisible()

    await page.getByRole('link', { name: 'User Management', exact: true }).click()

    await expect(page).toHaveURL(/\/admin\/users$/)
    await expect(closeButton).toBeHidden()
    await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused()
  })

  test('clicking the backdrop closes the drawer', async ({ page }) => {
    await page.getByRole('button', { name: 'Open navigation' }).click()

    const closeButton = page.getByRole('button', { name: 'Close navigation' })
    await expect(closeButton).toBeVisible()

    // The drawer is 260px wide; click the overlay to its right.
    await page.mouse.click(340, 400)

    await expect(closeButton).toBeHidden()
    await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused()
  })
})

test.describe('Admin shell (desktop)', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test.beforeEach(async ({ page }) => {
    test.skip(!PROJECT_REF, 'Supabase URL is not configured in .env')
    await openAdmin(page)
  })

  test('shows the fixed sidebar instead of the mobile menu button', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Open navigation' })).toBeHidden()
    await expect(page.locator('aside a[href="/admin/users"]')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Close navigation' })).toHaveCount(0)
  })
})

test.describe('Admin idle timeout warning', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  // 1 hour timeout; the stored last-active time is moved 30 seconds before the limit.
  const settings = { sessionTimeout: '1 hour' }

  async function moveLastActiveNearTimeout(page: Page) {
    await page.evaluate(() => {
      localStorage.setItem('mychoice:admin:last-active', String(Date.now() - (3_600_000 - 30_000)))
    })
  }

  async function openNearTimeout(page: Page) {
    await openAdmin(page, settings)
    await moveLastActiveNearTimeout(page)
  }

  test.beforeEach(async ({ page }) => {
    test.skip(!PROJECT_REF, 'Supabase URL is not configured in .env')
  })

  test('shows the warning near the timeout and Stay signed in resets the timer', async ({ page }) => {
    await openNearTimeout(page)

    const dialog = page.getByRole('alertdialog', { name: 'Your session will end soon' })
    await expect(dialog).toBeVisible()
    await expect(page.getByRole('button', { name: 'Stay signed in' })).toBeFocused()
    await expect(page.getByRole('banner')).toBeVisible()

    const before = Date.now()
    await page.getByRole('button', { name: 'Stay signed in' }).click()

    await expect(dialog).toBeHidden()
    const lastActive = await page.evaluate(
      () => Number(localStorage.getItem('mychoice:admin:last-active') ?? 0),
      undefined
    )
    expect(lastActive).toBeGreaterThanOrEqual(before - 1000)

    // The warning stays hidden after the next timer tick because the timer restarted.
    await page.waitForTimeout(1200)
    await expect(dialog).toBeHidden()
    await expect(page).toHaveURL(/\/admin$/)
  })

  test('Escape on the warning keeps the admin signed in', async ({ page }) => {
    await openNearTimeout(page)

    const dialog = page.getByRole('alertdialog', { name: 'Your session will end soon' })
    await expect(dialog).toBeVisible()

    await page.keyboard.press('Escape')

    await expect(dialog).toBeHidden()
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page).toHaveURL(/\/admin$/)
  })

  test('unsaved settings survive session expiry and come back after sign-in', async ({ page }) => {
    await openAdmin(page)
    await page.goto('/admin/settings')

    const maintenance = page.getByRole('switch', { name: 'Maintenance mode' })
    await expect(maintenance).toHaveAttribute('aria-checked', 'false')
    await maintenance.click()
    await expect(maintenance).toHaveAttribute('aria-checked', 'true')

    // Simulate the session ending: drop the auth token and reload the page.
    await page.evaluate(() => {
      sessionStorage.setItem('mychoice:test:skip-seed', '1')
      Object.keys(localStorage)
        .filter((key) => key.startsWith('sb-') && key.includes('auth-token'))
        .forEach((key) => localStorage.removeItem(key))
    })
    await page.reload()
    await expect(page).toHaveURL(/\/admin\/login$/)

    await page.getByLabel('Email address').fill('admin@example.com')
    await page.getByLabel('Password').fill('secret')
    await page.getByRole('button', { name: /^sign in$/i }).click()

    await expect(page).toHaveURL(/\/admin\/settings$/)
    await expect(page.getByText('Draft restored from your last session')).toBeVisible()
    await expect(page.getByRole('switch', { name: 'Maintenance mode' })).toHaveAttribute(
      'aria-checked',
      'true'
    )

    // Saving clears the temporary draft.
    await page.getByRole('button', { name: 'Save changes' }).click()
    await expect(page.getByText('Draft restored from your last session')).toHaveCount(0)
    const draft = await page.evaluate(() => sessionStorage.getItem('mychoice:admin:draft:settings'))
    expect(draft).toBeNull()
  })

  test('Sign out now ends the session and shows the login page', async ({ page }) => {
    await openNearTimeout(page)

    const dialog = page.getByRole('alertdialog', { name: 'Your session will end soon' })
    await expect(dialog).toBeVisible()

    await page.getByRole('button', { name: 'Sign out now' }).click()

    await expect(page).toHaveURL(/\/admin\/login$/)
    await expect(page.getByRole('heading', { name: /sign in to the console/i })).toBeVisible()
  })
})
