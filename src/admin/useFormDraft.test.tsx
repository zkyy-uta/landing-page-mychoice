import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useFormDraft } from './useFormDraft'

const STORAGE_KEY = 'mychoice:admin:draft:settings'

describe('useFormDraft', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    sessionStorage.clear()
  })

  it('returns the initial value when no draft is stored', () => {
    const { result } = renderHook(() => useFormDraft('settings', { name: 'A' }))

    expect(result.current.value).toEqual({ name: 'A' })
    expect(result.current.restored).toBe(false)
  })

  it('writes every change to sessionStorage', () => {
    const { result } = renderHook(() => useFormDraft('settings', { name: 'A' }))

    act(() => {
      result.current.setValue({ name: 'B' })
    })

    expect(result.current.value).toEqual({ name: 'B' })
    expect(JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null')).toEqual({ name: 'B' })
  })

  it('supports functional updates', () => {
    const { result } = renderHook(() => useFormDraft('settings', { count: 1 }))

    act(() => {
      result.current.setValue((previous) => ({ count: previous.count + 1 }))
    })

    expect(result.current.value).toEqual({ count: 2 })
    expect(JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null')).toEqual({ count: 2 })
  })

  it('restores a stored draft on mount', () => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ name: 'Saved draft' }))

    const { result } = renderHook(() => useFormDraft('settings', { name: 'A' }))

    expect(result.current.value).toEqual({ name: 'Saved draft' })
    expect(result.current.restored).toBe(true)
  })

  it('removes the stored entry when the value becomes null', () => {
    const { result } = renderHook(() => useFormDraft<{ name: string } | null>('settings', null))

    act(() => {
      result.current.setValue({ name: 'Open modal' })
    })
    expect(sessionStorage.getItem(STORAGE_KEY)).not.toBeNull()

    act(() => {
      result.current.setValue(null)
    })
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull()
    expect(result.current.value).toBeNull()
  })

  it('reset replaces the value and drops the stored draft', () => {
    const { result } = renderHook(() => useFormDraft('settings', 'initial'))

    act(() => {
      result.current.setValue('edited')
    })
    expect(sessionStorage.getItem(STORAGE_KEY)).toBe('"edited"')

    act(() => {
      result.current.reset('from server')
    })

    expect(result.current.value).toBe('from server')
    expect(result.current.restored).toBe(false)
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('ignores corrupted stored JSON', () => {
    sessionStorage.setItem(STORAGE_KEY, '{not json')

    const { result } = renderHook(() => useFormDraft('settings', 'initial'))

    expect(result.current.value).toBe('initial')
    expect(result.current.restored).toBe(false)
  })

  it('keeps working in memory when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })

    const { result } = renderHook(() => useFormDraft('settings', 'initial'))

    expect(() =>
      act(() => {
        result.current.setValue('edited')
      })
    ).not.toThrow()
    expect(result.current.value).toBe('edited')
  })
})
