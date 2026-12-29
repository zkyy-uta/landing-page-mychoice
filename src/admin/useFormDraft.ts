import { useCallback, useState } from 'react'

/**
 * Keeps an admin form draft in sessionStorage so typed data survives a session
 * expiry (the page unmounts, then remounts after sign-in on the same tab).
 *
 * - The stored value is read once on mount; `restored` tells the caller that
 *   a draft was found.
 * - `null` or `undefined` removes the stored entry, so closing a modal clears
 *   its draft. `reset` replaces the value and removes the draft without saving
 *   it again (used when fresh server data loads).
 * - Storage failures (blocked or full) are ignored; the form still works in memory.
 */
const DRAFT_PREFIX = 'mychoice:admin:draft:'

function readStored<T>(storageKey: string): T | null {
  try {
    const raw = sessionStorage.getItem(storageKey)
    if (raw === null) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function writeStored(storageKey: string, value: unknown) {
  try {
    if (value === null || value === undefined) {
      sessionStorage.removeItem(storageKey)
    } else {
      sessionStorage.setItem(storageKey, JSON.stringify(value))
    }
  } catch {
    // Storage can be blocked or full; keep the value in memory only.
  }
}

export function useFormDraft<T>(key: string, initial: T) {
  const storageKey = `${DRAFT_PREFIX}${key}`
  const [state, setState] = useState<{ value: T; restored: boolean }>(() => {
    const stored = readStored<T>(storageKey)
    return stored === null
      ? { value: initial, restored: false }
      : { value: stored, restored: true }
  })

  const setValue = useCallback(
    (next: T | ((previous: T) => T)) => {
      setState((previous) => {
        const value =
          typeof next === 'function' ? (next as (previous: T) => T)(previous.value) : next
        writeStored(storageKey, value)
        return { value, restored: previous.restored }
      })
    },
    [storageKey]
  )

  /** Replaces the value with fresh data and drops the stored draft. */
  const reset = useCallback(
    (next: T) => {
      try {
        sessionStorage.removeItem(storageKey)
      } catch {
        // Nothing to clear when storage is blocked.
      }
      setState({ value: next, restored: false })
    },
    [storageKey]
  )

  return { value: state.value, setValue, restored: state.restored, reset }
}
