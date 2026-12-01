import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useAsyncData } from './useAsync'

describe('useAsyncData', () => {
  it('starts loading and resolves the data', async () => {
    const { result } = renderHook(() => useAsyncData(() => Promise.resolve(42)))

    expect(result.current.loading).toBe(true)
    expect(result.current.data).toBeNull()

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data).toBe(42)
    expect(result.current.error).toBeNull()
  })

  it('exposes the message of a rejected loader', async () => {
    const { result } = renderHook(() =>
      useAsyncData(() => Promise.reject(new Error('Could not load users')))
    )

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data).toBeNull()
    expect(result.current.error).toBe('Could not load users')
  })

  it('falls back to a friendly message for non-Error rejections', async () => {
    const { result } = renderHook(() => useAsyncData(() => Promise.reject('boom')))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe('Something went wrong.')
  })

  it('runs the loader again on reload', async () => {
    let calls = 0
    const { result } = renderHook(() => useAsyncData(() => Promise.resolve(++calls)))

    await waitFor(() => expect(result.current.data).toBe(1))

    act(() => result.current.reload())

    await waitFor(() => expect(result.current.data).toBe(2))
    expect(calls).toBe(2)
  })

  it('lets the caller replace the data without a request', async () => {
    const { result } = renderHook(() => useAsyncData(() => Promise.resolve(1)))
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => result.current.setData(99))

    expect(result.current.data).toBe(99)
    expect(result.current.error).toBeNull()
  })
})
