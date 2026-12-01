import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  // Keep the dev metrics file untouched while testing the form.
  await page.route('**/api/track', (route) => route.fulfill({ status: 200, json: { ok: true } }))
})

async function openSignupForm(page: import('@playwright/test').Page) {
  await page.goto('/')
  const section = page.locator('#signup')
  await section.scrollIntoViewIfNeeded()
  return section
}

test('signup form rejects an email the app considers invalid', async ({ page }) => {
  const section = await openSignupForm(page)

  // `user@localhost` passes the browser's native email check but not the app regex.
  await page.getByLabel('Email address').fill('user@localhost')
  await section.getByRole('button', { name: /sign up now/i }).click()

  await expect(section.getByRole('status')).toContainText(/valid email address/i)
  await expect(page).toHaveURL(/\/$/)
})

test('signup form submits a valid email and shows the success message', async ({ page }) => {
  let submittedEmail = ''
  await page.route('**/api/signup', async (route) => {
    const body = route.request().postDataJSON() as { email?: string }
    submittedEmail = body.email ?? ''
    await route.fulfill({ status: 201, json: { ok: true } })
  })

  const section = await openSignupForm(page)
  await page.getByLabel('Email address').fill('tester@example.com')
  await section.getByRole('button', { name: /sign up now/i }).click()

  await expect(section.getByRole('status')).toContainText(/You're in!/i)
  expect(submittedEmail).toBe('tester@example.com')
})

test('signup form reports an API error without crashing', async ({ page }) => {
  await page.route('**/api/signup', (route) =>
    route.fulfill({ status: 400, json: { error: 'Please enter a valid email address.' } })
  )

  const section = await openSignupForm(page)
  await page.getByLabel('Email address').fill('tester@example.com')
  await section.getByRole('button', { name: /sign up now/i }).click()

  await expect(section.getByRole('status')).toContainText(/valid email address/i)
})
