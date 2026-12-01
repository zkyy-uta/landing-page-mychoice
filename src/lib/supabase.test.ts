import { describe, expect, it } from 'vitest'
import { getSupabase, isSupabaseConfigured } from './supabase'

const url = ((import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? '').trim()
const anonKey = ((import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? '').trim()
const expectedConfigured = Boolean(url && anonKey)

describe('supabase helper', () => {
  it('reports whether the environment variables are present', () => {
    expect(isSupabaseConfigured).toBe(expectedConfigured)
  })

  it('never creates a client without configuration', () => {
    if (!expectedConfigured) {
      expect(getSupabase()).toBeNull()
    }
  })

  it('reuses a single client instance when configured', () => {
    if (!expectedConfigured) return
    const first = getSupabase()
    const second = getSupabase()
    expect(first).not.toBeNull()
    expect(second).toBe(first)
  })
})
