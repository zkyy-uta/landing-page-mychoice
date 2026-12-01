import { getSupabase } from '@/lib/supabase'

const API_BASE = (import.meta.env.VITE_METRICS_API as string | undefined) ?? ''

const POST_HEADERS = { 'Content-Type': 'application/json' }

/** Fire-and-forget event counter (e.g. `cta_click`). Never blocks the UI. */
export async function trackEvent(
  name: string,
  props: Record<string, string | number> = {}
): Promise<void> {
  try {
    await fetch(`${API_BASE}/api/track`, {
      method: 'POST',
      headers: POST_HEADERS,
      keepalive: true,
      body: JSON.stringify({ name, props, path: window.location.pathname }),
    })
  } catch {
    // Analytics failures must never break the page.
  }
}

export type SignupResult = { ok: true; duplicate?: boolean } | { ok: false; error: string }

function isMissingTable(error: { code?: string; message: string }) {
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    /does not exist|schema cache|could not find the table/i.test(error.message)
  )
}

/** Local dev-server fallback (vite.config.ts keeps the signup in .data/metrics.json). */
async function submitSignupLocal(email: string, source: string): Promise<SignupResult> {
  try {
    const res = await fetch(`${API_BASE}/api/signup`, {
      method: 'POST',
      headers: POST_HEADERS,
      body: JSON.stringify({ email, source, path: window.location.pathname }),
    })
    const data = (await res.json().catch(() => ({}))) as { error?: string; duplicate?: boolean }
    if (!res.ok) {
      return { ok: false, error: data.error ?? 'Something went wrong. Please try again.' }
    }
    return { ok: true, duplicate: data.duplicate }
  } catch {
    return { ok: false, error: 'Network error. Please check your connection and try again.' }
  }
}

/**
 * Stores a pre-launch (waitlist) signup in Supabase so it is counted for every
 * visitor, not only on the dev machine. Falls back to the local dev API when the
 * table has not been provisioned yet.
 */
export async function submitSignup(email: string, source = 'landing-cta'): Promise<SignupResult> {
  const supabase = getSupabase()
  if (supabase) {
    const { error } = await supabase.from('waitlist_signups').insert({
      email: email.trim().toLowerCase(),
      source,
      path: window.location.pathname,
    })

    if (!error) return { ok: true }
    if (error.code === '23505') return { ok: true, duplicate: true }
    if (!isMissingTable(error)) {
      return { ok: false, error: 'Could not save your email. Please try again.' }
    }
  }

  return submitSignupLocal(email, source)
}

/** Number of people on the pre-launch waitlist, or null when it cannot be read. */
export async function fetchWaitlistCount(): Promise<number | null> {
  const supabase = getSupabase()
  if (!supabase) return null

  const { data, error } = await supabase.rpc('waitlist_count')
  if (error) return null

  const count = typeof data === 'number' ? data : Number(data)
  return Number.isFinite(count) ? count : null
}
