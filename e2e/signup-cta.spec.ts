import { expect, test, type Page, type Route } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  // Never write real analytics or waitlist data while testing the form.
  await page.route('**/api/track', (route) => route.fulfill({ status: 200, json: { ok: true } }))
  await page.route('**/rest/v1/rpc/waitlist_count', (route) => route.fulfill({ status: 200, json: 0 }))
})

async function openSignupForm(page: Page) {
  await page.goto('/')
  const section = page.locator('#signup')
  await section.scrollIntoViewIfNeeded()
  return section
}

/** Reads the email out of a signup request, whether it hits Supabase or the local API. */
function readSubmittedEmail(route: Route): string | undefined {
  const body = route.request().postDataJSON() as
    | { email?: string }
    | { email?: string }[]
    | null
  const row = Array.isArray(body) ? body[0] : body
  return row?.email
}

test('signup form rejects an email the app considers invalid', async ({ page }) => {
  const section = await openSignupForm(page)

  // `user@localhost` passes the browser's native email check but not the app regex.
  await page.getByLabel('Email address').fill('user@localhost')
  await section.getByRole('button', { name: /claim now/i }).click()

  await expect(section.getByRole('status')).toContainText(/valid email address/i)
  await expect(page).toHaveURL(/\/$/)
})

test('signup form submits a valid email and shows the success message', async ({ page }) => {
  let submittedEmail = ''
  await page.route('**/api/signup', async (route) => {
    submittedEmail = readSubmittedEmail(route) ?? submittedEmail
    await route.fulfill({ status: 201, json: { ok: true } })
  })
  await page.route('**/rest/v1/waitlist_signups*', async (route) => {
    submittedEmail = readSubmittedEmail(route) ?? submittedEmail
    await route.fulfill({ status: 201, json: [] })
  })

  const section = await openSignupForm(page)
  await page.getByLabel('Email address').fill('tester@example.com')
  await section.getByRole('button', { name: /claim now/i }).click()

  await expect(section.getByRole('status')).toContainText(/You're in!/i)
  expect(submittedEmail).toBe('tester@example.com')
})

test('signup form reports an API error without crashing', async ({ page }) => {
  await page.route('**/api/signup', (route) =>
    route.fulfill({ status: 400, json: { error: 'Please enter a valid email address.' } })
  )
  await page.route('**/rest/v1/waitlist_signups*', (route) =>
    route.fulfill({
      status: 400,
      json: {
        code: '23514',
        message: 'Please enter a valid email address.',
        details: null,
        hint: null,
      },
    })
  )

  const section = await openSignupForm(page)
  await page.getByLabel('Email address').fill('tester@example.com')
  await section.getByRole('button', { name: /claim now/i }).click()

  await expect(section.getByRole('status')).toContainText(
    /valid email address|could not save your email/i
  )
  // The form is still usable, so the page did not crash.
  await expect(page.getByLabel('Email address')).toBeEnabled()
})
