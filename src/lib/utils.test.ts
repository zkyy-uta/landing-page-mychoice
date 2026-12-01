import { describe, expect, it } from 'vitest'
import { cn } from './utils'

describe('cn', () => {
  it('merges conflicting Tailwind classes, keeping the last value', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4')
    expect(cn('text-sm text-muted', 'text-ink')).toBe('text-sm text-ink')
  })

  it('skips falsy values and flattens arrays', () => {
    expect(cn('text-sm', false && 'hidden', undefined, ['font-bold', null])).toBe('text-sm font-bold')
  })

  it('returns an empty string when nothing is passed', () => {
    expect(cn()).toBe('')
  })
})
