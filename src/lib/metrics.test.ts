import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { submitSignup, trackEvent } from './metrics'

const { getSupabaseMock } = vi.hoisted(() => ({ getSupabaseMock: vi.fn() }))

// The project's .env may configure Supabase; tests must never reach the network.
vi.mock('@/lib/supabase', () => ({ getSupabase: getSupabaseMock }))

const fetchMock = vi.fn()

function jsonResponse(status: number, body: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }
}

function mockSupabaseInsert(result: { error: unknown }) {
  const insert = vi.fn().mockResolvedValue(result)
  const from = vi.fn(() => ({ insert }))
  getSupabaseMock.mockReturnValue({ from })
  return { from, insert }
}

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  getSupabaseMock.mockReset()
  getSupabaseMock.mockReturnValue(null)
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

describe('submitSignup (Supabase configured)', () => {
  it('inserts a normalised email and reports success', async () => {
    const { from, insert } = mockSupabaseInsert({ error: null })

    await expect(submitSignup(' Tester@Example.com ')).resolves.toEqual({ ok: true })

    expect(from).toHaveBeenCalledWith('waitlist_signups')
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'tester@example.com', source: 'landing-cta' })
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('treats a duplicate email as a success', async () => {
    mockSupabaseInsert({ error: { code: '23505', message: 'duplicate key value' } })

    await expect(submitSignup('tester@example.com')).resolves.toEqual({ ok: true, duplicate: true })
  })

  it('falls back to the local API when the table is missing', async () => {
    mockSupabaseInsert({ error: { code: '42P01', message: 'relation does not exist' } })
    fetchMock.mockResolvedValue(jsonResponse(201, { ok: true }))

    await expect(submitSignup('tester@example.com')).resolves.toEqual({ ok: true, duplicate: undefined })
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('/api/signup')
  })

  it('reports a friendly error for other database failures', async () => {
    mockSupabaseInsert({ error: { code: '42501', message: 'permission denied' } })

    await expect(submitSignup('tester@example.com')).resolves.toEqual({
      ok: false,
      error: 'Could not save your email. Please try again.',
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('submitSignup (local dev API fallback)', () => {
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
