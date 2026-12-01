import { expect, test } from '@playwright/test'

/**
 * I17 — ChobbyChat is a local, rule-based assistant: no network request is made.
 * The test drives the real UI: launcher → help form → answer → free-text reply.
 */

test('Chobby opens from the launcher and answers the help form', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('button', { name: /ask chobby/i }).click()
  const dialog = page.getByRole('dialog', { name: /chobby support chat/i })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('heading', { name: /customer service help form/i })).toBeVisible()

  await dialog.getByLabel(/full name/i).fill('Ada Lovelace')
  await dialog.getByLabel(/email \/ whatsapp/i).fill('ada@example.com')
  await dialog.getByLabel(/help topic/i).selectOption({ label: 'Criteria, weights & SAW scoring' })
  await dialog.getByRole('button', { name: /start cs chat/i }).click()

  await expect(dialog.getByText(/hi Ada/i)).toBeVisible()
  await expect(dialog.getByText(/SAW \(Simple Additive Weighting\)/i)).toBeVisible()
})

test('the help form validates an empty name and contact', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /ask chobby/i }).click()

  const dialog = page.getByRole('dialog', { name: /chobby support chat/i })
  await dialog.getByRole('button', { name: /start cs chat/i }).click()

  await expect(dialog.getByText(/please enter your name/i)).toBeVisible()
  await expect(dialog.getByText(/please add an email or whatsapp number/i)).toBeVisible()
})

test('a free-text question gets the matching answer', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /ask chobby/i }).click()

  const dialog = page.getByRole('dialog', { name: /chobby support chat/i })
  await dialog.getByLabel(/full name/i).fill('Grace Hopper')
  await dialog.getByLabel(/email \/ whatsapp/i).fill('grace@example.com')
  await dialog.getByRole('button', { name: /start cs chat/i }).click()

  const input = dialog.getByLabel(/message chobby/i)
  await input.fill('How does the scoring work?')
  await dialog.getByRole('button', { name: /send message/i }).click()

  await expect(dialog.getByText('How does the scoring work?', { exact: true })).toBeVisible()
  await expect(dialog.getByText(/normalizes each criterion/i)).toBeVisible({ timeout: 15_000 })
})

test('the chat closes with Escape and from the close button', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /ask chobby/i }).click()
  const dialog = page.getByRole('dialog', { name: /chobby support chat/i })
  await expect(dialog).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()

  await page.getByRole('button', { name: /ask chobby/i }).click()
  await dialog.getByRole('button', { name: /close chat/i }).click()
  await expect(dialog).toBeHidden()
})
