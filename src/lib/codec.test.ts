import { describe, expect, it } from 'vitest'
import * as LZString from 'lz-string'
import {
  buildThreadUrl, decodeThread, encodeThread, linkPressure, MAX_URL_LENGTH, QR_URL_LIMIT,
  SHARE_PREFIX, WARN_URL_LENGTH,
} from './codec'
import { appendMessage, createThread, MAX_TEXT } from './thread'
import { makeDemoThread } from './demo'

const T0 = 1_800_000_000_000

describe('thread codec', () => {
  it('round-trips a thread through the URL-safe payload', () => {
    const demo = makeDemoThread(T0)
    const encoded = encodeThread(demo)
    expect(encoded).not.toMatch(/[#/?&=]/)
    expect(encoded.length).toBeLessThan(1500)
    const decoded = decodeThread(encoded, T0)
    expect(decoded).not.toBeNull()
    expect(decoded!.messages.map((m) => [m.author, m.text, m.ts])).toEqual(
      demo.messages.map((m) => [m.author, m.text, m.ts]),
    )
  })

  it('builds a share URL under the /t/ prefix', () => {
    const thread = createThread('Maya', 'Hello', T0)
    const url = buildThreadUrl(thread, 'https://chainnote.test', '/')
    expect(url.startsWith(`https://chainnote.test/${SHARE_PREFIX}`)).toBe(true)
    const payload = url.split(SHARE_PREFIX)[1]
    expect(decodeThread(payload, T0)!.messages[0].author).toBe('Maya')
  })

  it('handles unicode and long messages', () => {
    const thread = createThread('الأميرة', 'مرحبا 👋 — 你好世界\n\nSecond line', T0)
    const decoded = decodeThread(encodeThread(thread), T0)!
    expect(decoded.messages[0].author).toBe('الأميرة')
    expect(decoded.messages[0].text).toBe('مرحبا 👋 — 你好世界\n\nSecond line')
  })

  it('rejects garbage and oversized payloads without throwing', () => {
    expect(decodeThread('', T0)).toBeNull()
    expect(decodeThread('not-a-valid-payload', T0)).toBeNull()
    expect(decodeThread('a'.repeat(100_000), T0)).toBeNull()
    expect(decodeThread('a'.repeat(12_001), T0)).toBeNull()
    expect(decodeThread(encodedRaw({ v: 2, m: [['A', 'B', T0]] }), T0)).toBeNull()
    expect(decodeThread(encodedRaw({ v: 1, m: [] }), T0)).toBeNull()
    expect(decodeThread(encodedRaw({ v: 1, m: [['A', '', T0]] }), T0)).toBeNull()
    expect(decodeThread(encodedRaw({ hello: 'world' }), T0)).toBeNull()
  })

  it('sanitises tampered payloads', () => {
    const raw = {
      v: 1,
      m: [
        ['', 'no author', T0],
        ['M'.repeat(200), 'T'.repeat(5000), 'bad'],
      ],
      extra: 'ignored',
    }
    const decoded = decodeThread(encodedRaw(raw), T0)!
    expect(decoded.messages).toHaveLength(2)
    expect(decoded.messages[0].author).toBe('Anonymous')
    expect(decoded.messages[1].text).toHaveLength(MAX_TEXT)
    expect(decoded.messages[1].author).toHaveLength(32)
    expect(decoded.messages[1].ts).toBe(T0)
    expect(Object.keys(decoded)).toEqual(['v', 'messages'])
  })

  it('keeps normal threads well under every threshold', () => {
    let thread = createThread('Maya', 'Short opener', T0)
    for (let i = 1; i < 8; i++) thread = appendMessage(thread, `P${i}`, `A short reply number ${i}.`, T0 + i * 1000)
    const url = buildThreadUrl(thread, 'https://chainnote.test', '/')
    expect(url.length).toBeLessThan(QR_URL_LIMIT)
    expect(url.length).toBeLessThan(WARN_URL_LENGTH)
  })

  it('detects when long messages push a thread over the 8 KB limit', () => {
    let seed = 123456789
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed
    }
    const sentence = (words: number) => {
      const out: string[] = []
      for (let i = 0; i < words; i++) out.push(rand().toString(36))
      return out.join(' ')
    }
    let thread = createThread('Maya', sentence(160), T0)
    for (let i = 1; i < 24; i++) {
      thread = appendMessage(thread, `Person ${i}`, sentence(160), T0 + i * 60_000)
    }
    const url = buildThreadUrl(thread, 'https://chainnote.vercel.app', '/')
    expect(url.length).toBeGreaterThan(MAX_URL_LENGTH)
  })

  it('clamps link pressure to 0..1', () => {
    expect(linkPressure(0)).toBe(0)
    expect(linkPressure(MAX_URL_LENGTH / 2)).toBeCloseTo(0.5, 5)
    expect(linkPressure(MAX_URL_LENGTH)).toBe(1)
    expect(linkPressure(MAX_URL_LENGTH * 3)).toBe(1)
  })
})

function encodedRaw(raw: unknown): string {
  return LZString.compressToEncodedURIComponent(JSON.stringify(raw))
}
