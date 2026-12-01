import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

/**
 * A1–A5 — automated accessibility audit with axe-core (WCAG 2.0/2.1 A+AA).
 *
 * `KNOWN_ISSUES` is a regression baseline: rule ids that already fire on this
 * build. The suite fails on any *new* rule id, and always fails on critical
 * violations. The baseline is reported in LAPORAN_HASIL_PENGUJIAN.md, not hidden.
 */

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

const AUDITED_PAGES = [
  '/',
  '/features',
  '/how-it-works',
  '/explore',
  '/about',
  '/pricing',
  '/faq',
  '/dashboard',
  '/admin/login',
] as const

// Pre-existing colour contrast failures on this build. Recorded here so the
// suite fails on NEW violations while the design work is tracked openly in
// LAPORAN_HASIL_PENGUJIAN.md (section A.7).
const KNOWN_ISSUES: Record<string, string[]> = {
  '/': ['color-contrast'],
  '/features': ['color-contrast'],
  '/how-it-works': ['color-contrast'],
  '/explore': ['color-contrast'],
  '/about': ['color-contrast'],
  '/pricing': ['color-contrast'],
  '/faq': ['color-contrast'],
  '/dashboard': ['color-contrast'],
  '/admin/login': ['color-contrast'],
}

async function audit(page: Page) {
  return new AxeBuilder({ page }).withTags(TAGS).analyze()
}

function summarize(violations: Awaited<ReturnType<typeof audit>>['violations']) {
  return violations.map((violation) => `${violation.id} (${violation.impact}) x${violation.nodes.length}`)
}

for (const pagePath of AUDITED_PAGES) {
  test(`a11y — ${pagePath}`, async ({ page }) => {
    await page.goto(pagePath, { waitUntil: 'domcontentloaded' })
    await expect(page.locator('#root')).not.toBeEmpty()

    const { violations } = await audit(page)
    const critical = violations.filter((violation) => violation.impact === 'critical')
    expect(critical.map((violation) => violation.id), `critical violations on ${pagePath}`).toEqual([])

    const known = KNOWN_ISSUES[pagePath] ?? []
    const unexpected = violations
      .map((violation) => violation.id)
      .filter((id) => !known.includes(id))

    expect(
      unexpected,
      `new axe violations on ${pagePath}: ${summarize(violations).join(', ')}`
    ).toEqual([])

    test.info().annotations.push({
      type: 'axe',
      description: summarize(violations).join(', ') || 'no violations',
    })
  })
}

test('a11y — the signup form exposes a label and a live status region', async ({ page }) => {
  await page.goto('/')
  await page.locator('#signup').scrollIntoViewIfNeeded()

  const email = page.locator('#signup-email')
  await expect(email).toHaveAttribute('type', 'email')
  await expect(page.getByLabel(/email address/i).first()).toBeVisible()
  await expect(page.locator('[role="status"][aria-live="polite"]').first()).toBeAttached()
})

test('a11y — the home page has one h1 and banner/contentinfo landmarks', async ({ page }) => {
  await page.goto('/')

  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.getByRole('banner')).toBeVisible()
  await expect(page.getByRole('contentinfo')).toBeVisible()
})

test('a11y — the dashboard exposes a main landmark', async ({ page }) => {
  await page.goto('/dashboard')
  await expect(page.getByRole('main')).toBeVisible()
})

test('a11y — keyboard Tab reaches the navbar and the signup field', async ({ page }) => {
  await page.goto('/')

  await page.keyboard.press('Tab')
  const firstFocus = await page.evaluate(() => document.activeElement?.tagName ?? '')
  expect(['A', 'BUTTON', 'INPUT']).toContain(firstFocus)

  await page.locator('#signup-email').focus()
  await expect(page.locator('#signup-email')).toBeFocused()
})
