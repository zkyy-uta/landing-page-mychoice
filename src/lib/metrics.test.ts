import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { submitSignup, trackEvent } from './metrics'

const fetchMock = vi.fn()

function jsonResponse(status: number, body: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }
}

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('trackEvent', () => {
  it('posts the event name to the track endpoint', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { ok: true }))

    await trackEvent('cta_click', { label: 'Sign Up Now' })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(String(url)).toContain('/api/track')
    expect(init.method).toBe('POST')
    expect(JSON.parse(String(init.body))).toMatchObject({
      name: 'cta_click',
      props: { label: 'Sign Up Now' },
    })
  })

  it('swallows network errors so analytics never breaks the page', async () => {
    fetchMock.mockRejectedValue(new Error('offline'))

    await expect(trackEvent('page_view')).resolves.toBeUndefined()
  })
})

describe('submitSignup', () => {
  it('returns ok for a fresh signup', async () => {
    fetchMock.mockResolvedValue(jsonResponse(201, { ok: true }))

    await expect(submitSignup('tester@example.com')).resolves.toEqual({ ok: true, duplicate: undefined })
  })

  it('flags an email that is already on the list', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { ok: true, duplicate: true }))

    await expect(submitSignup('tester@example.com')).resolves.toEqual({ ok: true, duplicate: true })
  })

  it('surfaces the validation message from the API', async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: 'Please enter a valid email address.' }))

    await expect(submitSignup('bad-email')).resolves.toEqual({
      ok: false,
      error: 'Please enter a valid email address.',
    })
  })

  it('returns a friendly message when the network is down', async () => {
    fetchMock.mockRejectedValue(new Error('offline'))

    const result = await submitSignup('tester@example.com')
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toMatch(/network error/i)
  })
})
