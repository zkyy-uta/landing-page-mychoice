import { describe, expect, it } from 'vitest'
import { formatCurrency, formatDate, formatNumber, initials, timeAgo, toCsv } from './format'

describe('formatDate', () => {
  it('formats an ISO date in short US style', () => {
    expect(formatDate('2026-01-05T10:30:00.000Z')).toBe('Jan 5, 2026')
  })

  it('returns a dash for empty or invalid values', () => {
    expect(formatDate(null)).toBe('—')
    expect(formatDate(undefined)).toBe('—')
    expect(formatDate('not-a-date')).toBe('—')
  })
})

describe('formatCurrency', () => {
  it('formats an IDR amount with thousands separators', () => {
    const value = formatCurrency(1500000)
    expect(value).toContain('1,500,000')
    expect(value).not.toContain('-1')
  })

  it('returns a dash for null values', () => {
    expect(formatCurrency(null)).toBe('—')
  })
})

describe('formatNumber', () => {
  it('groups digits', () => {
    expect(formatNumber(1234567)).toBe('1,234,567')
  })
})

describe('initials', () => {
  it('uses the first letters of the first two words', () => {
    expect(initials('Ada Lovelace')).toBe('AL')
    expect(initials('  grace   brewster  hopper ')).toBe('GB')
  })

  it('handles a single name', () => {
    expect(initials('andi')).toBe('A')
  })
})

describe('timeAgo', () => {
  it('returns a dash without a date', () => {
    expect(timeAgo(null)).toBe('—')
  })

  it('describes very recent timestamps', () => {
    expect(timeAgo(new Date().toISOString())).toBe('just now')
  })

  it('describes hours and days', () => {
    expect(timeAgo(new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString())).toBe('3 hours ago')
    expect(timeAgo(new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString())).toBe('2 days ago')
  })
})

describe('toCsv', () => {
  it('returns an empty string without rows', () => {
    expect(toCsv([])).toBe('')
  })

  it('writes a header row and escapes quotes', () => {
    const csv = toCsv([
      { name: 'Ada "The Countess"', role: 'admin' },
      { name: 'Grace', role: 'user' },
    ])
    const [header, first, second] = csv.split('\n')
    expect(header).toBe('name,role')
    expect(first).toBe('"Ada ""The Countess""","admin"')
    expect(second).toBe('"Grace","user"')
  })
})
