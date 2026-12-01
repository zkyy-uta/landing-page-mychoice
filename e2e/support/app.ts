import { expect, type Page } from '@playwright/test'

export const PUBLIC_PAGES = [
  { path: '/', heading: /Better Decisions/i },
  { path: '/features', heading: /Everything You Need/i },
  { path: '/how-it-works', heading: /From Confusion to Confidence/i },
  { path: '/explore', heading: /Explore MyChoice/i },
  { path: '/about', heading: /Making Every Choice/i },
  { path: '/pricing', heading: /Choose the Plan That Fits/i },
  { path: '/faq', heading: /How Can We Help You/i },
] as const

export const DASHBOARD_PAGES = [
  '/dashboard/ai-criteria',
  '/dashboard/comparison',
  '/dashboard/ranking',
  '/dashboard/what-if',
] as const

/** Collects uncaught browser exceptions for the current page. */
export function trackPageErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  return errors
}

/** Opens a local route and fails if the server errors or the SPA crashes. */
export async function gotoAndExpectHealthy(page: Page, path: string) {
  const errors = trackPageErrors(page)
  const response = await page.goto(path, { waitUntil: 'domcontentloaded' })

  expect(response?.status() ?? 0, `HTTP status for ${path}`).toBeLessThan(400)
  await expect(page.locator('#root')).not.toBeEmpty()
  expect(errors, `uncaught page errors on ${path}`).toEqual([])
}
