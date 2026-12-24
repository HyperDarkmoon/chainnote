import { describe, expect, it } from 'vitest'
import { formatBytes, formatDateTime, formatShortDate, pluralize, relativeTime } from './format'

const NOW = new Date(2026, 11, 24, 12, 0, 0).getTime()

describe('format helpers', () => {
  it('formats bytes', () => {
    expect(formatBytes(0)).toBe('0 B')
    expect(formatBytes(999)).toBe('999 B')
    expect(formatBytes(1024)).toBe('1.0 KB')
    expect(formatBytes(8000)).toBe('7.8 KB')
  })

  it('pluralizes', () => {
    expect(pluralize(1, 'turn')).toBe('1 turn')
    expect(pluralize(0, 'turn')).toBe('0 turns')
    expect(pluralize(3, 'reply', 'replies')).toBe('3 replies')
  })

  it('formats relative time', () => {
    expect(relativeTime(NOW - 10_000, NOW)).toBe('just now')
    expect(relativeTime(NOW + 30_000, NOW)).toBe('just now')
    expect(relativeTime(NOW - 5 * 60_000, NOW)).toBe('5m ago')
    expect(relativeTime(NOW - 2 * 3_600_000, NOW)).toBe('2h ago')
    expect(relativeTime(NOW - 26 * 3_600_000, NOW)).toBe('yesterday')
    expect(relativeTime(NOW - 3 * 86_400_000, NOW)).toBe('3d ago')
    expect(relativeTime(NOW - 10 * 86_400_000, NOW)).toBe('1w ago')
    expect(relativeTime(NOW - 40 * 86_400_000, NOW)).toBe(formatShortDate(NOW - 40 * 86_400_000))
    expect(relativeTime(0, NOW)).toBe('unknown time')
    expect(relativeTime(Number.NaN, NOW)).toBe('unknown time')
  })

  it('formats absolute dates', () => {
    expect(formatShortDate(new Date(2026, 11, 24, 9, 30).getTime())).toBe('24 Dec 2026')
    expect(formatDateTime(new Date(2026, 11, 24, 9, 30).getTime())).toContain('24 Dec 2026')
  })
})
