import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { getSupabase } from '@/lib/supabase'
import { fetchProfile, fetchSettings } from './api'
import { DEFAULT_ENGINE_SETTINGS, type AdminProfile } from './types'

const LAST_ACTIVE_KEY = 'mychoice:admin:last-active'

/** Show the "session will end soon" warning this long before the idle timeout. */
const IDLE_WARNING_MS = 60_000

/** Reads "12 hours" style settings and returns milliseconds. */
function timeoutMs(label: string | undefined): number {
  const hours = Number.parseInt(label ?? '', 10)
  return (Number.isFinite(hours) && hours > 0 ? hours : 12) * 60 * 60 * 1000
}

function readLastActive(): number {
  try {
    return Number(localStorage.getItem(LAST_ACTIVE_KEY) ?? 0) || 0
  } catch {
    return 0
  }
}

function writeLastActive() {
  try {
    localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()))
  } catch {
    // Storage can be blocked; the timeout then only works during this visit.
  }
}

function clearAuthStorage() {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith('sb-') && key.includes('auth-token'))
      .forEach((key) => localStorage.removeItem(key))
    localStorage.removeItem(LAST_ACTIVE_KEY)
  } catch {
    // Storage can be blocked.
  }
}

type AdminAuthValue = {
  loading: boolean
  profile: AdminProfile | null
  email: string | null
  isAdmin: boolean
  /** Email of a signed-in account that was rejected because its role is not admin. */
  deniedEmail: string | null
  /** True after the idle timeout ended the session. */
  sessionExpired: boolean
  /** True when the idle timeout is close and the warning dialog is shown. */
  idleWarning: boolean
  /** Resets the idle timer and closes the warning dialog. */
  staySignedIn: () => void
  clearDenied: () => void
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  refresh: () => Promise<void>
}

const AdminAuthContext = createContext<AdminAuthValue | null>(null)

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const supabase = getSupabase()
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<AdminProfile | null>(null)
  const [email, setEmail] = useState<string | null>(null)
  const [deniedEmail, setDeniedEmail] = useState<string | null>(null)
  const [sessionExpired, setSessionExpired] = useState(false)
  const [idleWarning, setIdleWarning] = useState(false)
  const idleWarningRef = useRef(false)
  const idleLimit = useRef(timeoutMs(DEFAULT_ENGINE_SETTINGS.session_timeout))

  const showIdleWarning = useCallback((value: boolean) => {
    idleWarningRef.current = value
    setIdleWarning(value)
  }, [])

  // The console is admin-only: any signed-in account whose profile role is not
  // "admin" is signed straight back out instead of receiving a session.
  const loadProfile = useCallback(
    async (userId: string, userEmail: string | null, name: string | null) => {
      const row = await fetchProfile(userId, userEmail, name)
      if (row && row.role !== 'admin') {
        await supabase?.auth.signOut()
        setProfile(null)
        setEmail(null)
        setDeniedEmail(row.email ?? userEmail)
        return
      }
      setProfile(row)
      setEmail(userEmail)
      setDeniedEmail(null)
      setSessionExpired(false)
      showIdleWarning(false)
      writeLastActive()
      // The timeout is an admin setting; use it when the settings row is readable.
      void fetchSettings()
        .then((settings) => {
          idleLimit.current = timeoutMs(settings.session_timeout)
        })
        .catch(() => {})
    },
    [supabase, showIdleWarning]
  )

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    let cancelled = false

    supabase.auth.getSession().then(async ({ data }) => {
      if (cancelled) return
      const user = data.session?.user
      if (user) {
        // Read the configured idle timeout before judging the stored session,
        // otherwise a reload would always fall back to the 12 hour default.
        try {
          const settings = await fetchSettings()
          idleLimit.current = timeoutMs(settings.session_timeout)
        } catch {
          // Keep the default timeout when the settings row cannot be read.
        }
        if (cancelled) return
        const last = readLastActive()
        if (last && Date.now() - last > idleLimit.current) {
          await supabase.auth.signOut()
          clearAuthStorage()
          setSessionExpired(true)
          if (!cancelled) setLoading(false)
          return
        }
        try {
          await loadProfile(user.id, user.email ?? null, (user.user_metadata?.full_name as string) ?? null)
        } catch {
          setProfile(null)
        }
      }
      if (!cancelled) setLoading(false)
    })

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user
      if (!user) {
        setProfile(null)
        setEmail(null)
        return
      }
      void loadProfile(user.id, user.email ?? null, (user.user_metadata?.full_name as string) ?? null).catch(
        () => setProfile(null)
      )
    })

    return () => {
      cancelled = true
      subscription.subscription.unsubscribe()
    }
  }, [supabase, loadProfile])

  const signIn = useCallback(
    async (nextEmail: string, password: string) => {
      if (!supabase) {
        return { error: 'Supabase is not configured. Add your project URL and anon key to .env, then restart the dev server.' }
      }
      setDeniedEmail(null)
      const { data, error } = await supabase.auth.signInWithPassword({ email: nextEmail, password })
      if (error) return { error: error.message }

      // Verify the role before the caller navigates, so a regular user never
      // reaches the console even for a moment.
      const user = data.user
      if (user) {
        const row = await fetchProfile(
          user.id,
          user.email ?? nextEmail,
          (user.user_metadata?.full_name as string) ?? null
        )
        if (row.role !== 'admin') {
          await supabase.auth.signOut()
          setProfile(null)
          setEmail(null)
          return { error: 'This account is not an administrator. Ask an admin to grant the administrator role.' }
        }
      }
      setSessionExpired(false)
      return { error: null }
    },
    [supabase]
  )

  const signOut = useCallback(async () => {
    try {
      await supabase?.auth.signOut()
    } catch {
      // Offline sign-out still clears the local token below.
    }
    clearAuthStorage()
    showIdleWarning(false)
    setProfile(null)
    setEmail(null)
  }, [supabase, showIdleWarning])

  // Idle timeout: an open console warns shortly before the configured time
  // passes without mouse, key, touch or scroll activity, then signs out.
  useEffect(() => {
    if (profile?.role !== 'admin') return

    let lastWrite = 0
    const onActivity = () => {
      // While the warning dialog is open, only its buttons decide what happens.
      if (idleWarningRef.current) return
      const now = Date.now()
      if (now - lastWrite < 5000) return
      lastWrite = now
      writeLastActive()
    }

    const check = () => {
      const last = readLastActive()
      if (!last) {
        writeLastActive()
        return
      }
      const remaining = idleLimit.current - (Date.now() - last)
      if (remaining <= 0) {
        showIdleWarning(false)
        setSessionExpired(true)
        void signOut()
        return
      }
      showIdleWarning(remaining <= IDLE_WARNING_MS)
    }

    const events = ['mousedown', 'keydown', 'touchstart', 'scroll'] as const
    events.forEach((event) => window.addEventListener(event, onActivity, { passive: true }))
    const timer = window.setInterval(check, 1000)
    check()

    return () => {
      events.forEach((event) => window.removeEventListener(event, onActivity))
      window.clearInterval(timer)
    }
  }, [profile, signOut, showIdleWarning])

  const staySignedIn = useCallback(() => {
    showIdleWarning(false)
    writeLastActive()
  }, [showIdleWarning])

  const clearDenied = useCallback(() => setDeniedEmail(null), [])

  const refresh = useCallback(async () => {
    if (!supabase) return
    const { data } = await supabase.auth.getUser()
    const user = data.user
    if (!user) return
    await loadProfile(user.id, user.email ?? null, (user.user_metadata?.full_name as string) ?? null)
  }, [supabase, loadProfile])

  const value = useMemo<AdminAuthValue>(
    () => ({
      loading,
      profile,
      email,
      isAdmin: profile?.role === 'admin',
      deniedEmail,
      sessionExpired,
      idleWarning,
      staySignedIn,
      clearDenied,
      signIn,
      signOut,
      refresh,
    }),
    [
      loading,
      profile,
      email,
      deniedEmail,
      sessionExpired,
      idleWarning,
      staySignedIn,
      clearDenied,
      signIn,
      signOut,
      refresh,
    ]
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}

export function useAdminAuth(): AdminAuthValue {
  const value = useContext(AdminAuthContext)
  if (!value) throw new Error('useAdminAuth must be used inside AdminAuthProvider')
  return value
}
