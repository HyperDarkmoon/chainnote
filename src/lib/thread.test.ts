import { describe, expect, it } from 'vitest'
import {
  appendMessage, cleanName, cleanText, createThread, fromCompact, hashString, initials,
  MAX_MESSAGES, MAX_NAME, MAX_TEXT, participants, sanitizeTs, ThreadError, threadToText, toCompact,
} from './thread'
import { makeDemoThread } from './demo'

const T0 = 1_800_000_000_000

describe('cleaning', () => {
  it('normalises names', () => {
    expect(cleanName('  Maya   Lindqvist \n ')).toBe('Maya Lindqvist')
    expect(cleanName('a\u0000b\u0007c')).toBe('abc')
    expect(cleanName('x'.repeat(80))).toHaveLength(MAX_NAME)
    expect(cleanName(42)).toBe('')
    expect(cleanName(null)).toBe('')
  })

  it('normalises text while keeping paragraphs', () => {
    expect(cleanText('  line 1\r\nline 2\rline 3  ')).toBe('line 1\nline 2\nline 3')
    expect(cleanText('a\n\n\n\n\n\nb')).toBe('a\n\n\nb')
    expect(cleanText('a\u0001b')).toBe('ab')
    expect(cleanText('y'.repeat(2000))).toHaveLength(MAX_TEXT)
    expect(cleanText(undefined)).toBe('')
  })
})

describe('createThread / appendMessage', () => {
  it('creates a one-turn thread with a deterministic id', () => {
    const thread = createThread('  Maya ', '  Hello there  ', T0)
    expect(thread.v).toBe(1)
    expect(thread.messages).toHaveLength(1)
    expect(thread.messages[0]).toMatchObject({ author: 'Maya', text: 'Hello there', ts: T0 })
    expect(thread.messages[0].id).toBe(`m0-${T0.toString(36)}`)
  })

  it('rejects empty or missing name and text', () => {
    expect(() => createThread('', 'hello', T0)).toThrow(ThreadError)
    expect(() => createThread('Maya', '   ', T0)).toThrow(ThreadError)
    try {
      createThread('Maya', '', T0)
    } catch (err) {
      expect((err as ThreadError).code).toBe('text-required')
    }
  })

  it('appends without mutating the previous snapshot', () => {
    const first = createThread('Maya', 'Turn one', T0)
    const second = appendMessage(first, 'Jonas', 'Turn two', T0 + 1000)
    expect(first.messages).toHaveLength(1)
    expect(second.messages).toHaveLength(2)
    expect(second.messages[1]).toMatchObject({ author: 'Jonas', text: 'Turn two', ts: T0 + 1000 })
    expect(second.messages[1].id).toBe(`m1-${(T0 + 1000).toString(36)}`)
  })

  it('caps the number of turns at 80', () => {
    let thread = createThread('Maya', 'start', T0)
    for (let i = 1; i < MAX_MESSAGES; i++) {
      thread = appendMessage(thread, `P${i}`, `turn ${i}`, T0 + i)
    }
    expect(thread.messages).toHaveLength(MAX_MESSAGES)
    expect(() => appendMessage(thread, 'Late', 'one more', T0 + 999)).toThrow(ThreadError)
  })
})

describe('compact wire format', () => {
  it('round-trips unicode, emoji and paragraph breaks', () => {
    const thread = appendMessage(
      createThread('Maya', 'Café ☕️ — 你好\n\nSecond paragraph', T0),
      'Jonas',
      'In! 🎉\nLine two',
      T0 + 5000,
    )
    const compact = toCompact(thread)
    expect(compact).toEqual({
      v: 1,
      m: [
        ['Maya', 'Café ☕️ — 你好\n\nSecond paragraph', T0],
        ['Jonas', 'In! 🎉\nLine two', T0 + 5000],
      ],
    })
    const restored = fromCompact(JSON.parse(JSON.stringify(compact)), T0)
    expect(restored).not.toBeNull()
    expect(restored!.messages.map((m) => [m.author, m.text, m.ts])).toEqual(compact.m)
  })

  it('rejects malformed payloads', () => {
    expect(fromCompact(null, T0)).toBeNull()
    expect(fromCompact({ v: 2, m: [] }, T0)).toBeNull()
    expect(fromCompact({ v: 1, m: 'nope' }, T0)).toBeNull()
    expect(fromCompact({ v: 1, m: [] }, T0)).toBeNull()
    expect(fromCompact({ v: 1, m: [[1, '', T0], 'bad', ['Maya', '   ', T0]] }, T0)).toBeNull()
  })

  it('sanitises crafted entries', () => {
    const raw = {
      v: 1,
      m: [
        ['', 'anonymous turn', T0],
        ['A'.repeat(100), 'B'.repeat(3000), T0 + 10],
        ['Maya', '', T0],
        'garbage',
        ['Jonas', 'ok', 'not-a-time'],
        ['Priya', 'future', T0 + 10 * 365 * 24 * 3600 * 1000],
      ],
    }
    const thread = fromCompact(raw, T0)!
    expect(thread.messages).toHaveLength(4)
    expect(thread.messages[0].author).toBe('Anonymous')
    expect(thread.messages[1].author).toHaveLength(MAX_NAME)
    expect(thread.messages[1].text).toHaveLength(MAX_TEXT)
    expect(thread.messages[2].ts).toBe(T0)
    expect(thread.messages[3].ts).toBe(T0 + 366 * 24 * 60 * 60 * 1000)
  })

  it('caps incoming messages at 80', () => {
    const m = Array.from({ length: 120 }, (_, i) => [`P${i}`, `turn ${i}`, T0 + i])
    const thread = fromCompact({ v: 1, m }, T0)!
    expect(thread.messages).toHaveLength(MAX_MESSAGES)
  })
})

describe('sanitizeTs', () => {
  it('rejects old, invalid and far-future stamps', () => {
    expect(sanitizeTs(0, T0)).toBe(T0)
    expect(sanitizeTs('abc', T0)).toBe(T0)
    expect(sanitizeTs(Number.POSITIVE_INFINITY, T0)).toBe(T0)
    expect(sanitizeTs(T0 + 1, T0)).toBe(T0 + 1)
    expect(sanitizeTs(T0 + 999 * 24 * 3600 * 1000, T0)).toBe(T0 + 366 * 24 * 3600 * 1000)
  })
})

describe('participants and helpers', () => {
  it('counts turns in order of first appearance', () => {
    const demo = makeDemoThread(T0)
    expect(participants(demo)).toEqual([
      { author: 'Maya', turns: 1 },
      { author: 'Jonas', turns: 1 },
      { author: 'Priya', turns: 1 },
      { author: 'Sam', turns: 1 },
    ])
    const repeated = appendMessage(demo, 'Maya', 'One more thing', T0 + 1000)
    expect(participants(repeated)[0]).toEqual({ author: 'Maya', turns: 2 })
  })

  it('builds a readable transcript', () => {
    const thread = appendMessage(createThread('Maya', 'Hi', T0), 'Jonas', 'Hello', T0 + 1000)
    const text = threadToText(thread, 'https://example.test/#/t/abc', (ts) => `T${ts}`)
    expect(text).toContain('Chainnote — 2 turns')
    expect(text).toContain('[1] Maya · T' + T0)
    expect(text).toContain('Hello')
    expect(text).toContain('Add your turn here:\nhttps://example.test/#/t/abc')
  })

  it('hashes names deterministically and builds initials', () => {
    expect(hashString('Maya')).toBe(hashString('Maya'))
    expect(hashString('Maya')).not.toBe(hashString('Jonas'))
    expect(initials('Maya')).toBe('M')
    expect(initials('Maya Lindqvist')).toBe('ML')
    expect(initials('  ')).toBe('?')
  })

  it('demo thread is valid and has four turns', () => {
    const demo = makeDemoThread(T0)
    expect(demo.messages).toHaveLength(4)
    expect(demo.messages.map((m) => m.author)).toEqual(['Maya', 'Jonas', 'Priya', 'Sam'])
    const restored = fromCompact(toCompact(demo), T0)!
    expect(restored.messages).toHaveLength(4)
  })
})
