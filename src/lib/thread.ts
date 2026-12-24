import type { CompactPayload, Message, Thread } from '../types'

export const MAX_NAME = 32
export const MAX_TEXT = 1000
export const MAX_MESSAGES = 80
export const MIN_TS = 946_684_800_000 // 2000-01-01T00:00:00Z

// Control characters are intentionally stripped when normalising user input.
// oxlint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g

/** Normalise a display name: strip control characters, collapse whitespace, trim, cap length. */
export function cleanName(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  return raw.replace(CONTROL_CHARS, '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME)
}

/** Normalise message text: keep paragraphs, strip control characters, trim, cap length. */
export function cleanText(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(CONTROL_CHARS, '')
    .replace(/\n{4,}/g, '\n\n\n')
    .trim()
    .slice(0, MAX_TEXT)
}

export function sanitizeTs(raw: unknown, fallback: number): number {
  const n = typeof raw === 'number' ? raw : Number(raw)
  if (!Number.isFinite(n) || n < MIN_TS) return fallback
  const max = fallback + 366 * 24 * 60 * 60 * 1000
  return Math.floor(Math.min(n, max))
}

function messageId(index: number, ts: number): string {
  return `m${index}-${ts.toString(36)}`
}

export class ThreadError extends Error {
  code: 'name-required' | 'text-required' | 'thread-full' | 'too-long'
  constructor(code: ThreadError['code']) {
    super(code)
    this.code = code
  }
}

export function createThread(author: string, text: string, ts = Date.now()): Thread {
  const name = cleanName(author)
  const body = cleanText(text)
  if (!name) throw new ThreadError('name-required')
  if (!body) throw new ThreadError('text-required')
  const stamp = Math.max(Math.floor(ts), MIN_TS)
  return { v: 1, messages: [{ id: messageId(0, stamp), author: name, text: body, ts: stamp }] }
}

export function appendMessage(thread: Thread, author: string, text: string, ts = Date.now()): Thread {
  const name = cleanName(author)
  const body = cleanText(text)
  if (!name) throw new ThreadError('name-required')
  if (!body) throw new ThreadError('text-required')
  if (thread.messages.length >= MAX_MESSAGES) throw new ThreadError('thread-full')
  const stamp = Math.max(Math.floor(ts), MIN_TS)
  const next: Message = {
    id: messageId(thread.messages.length, stamp),
    author: name,
    text: body,
    ts: stamp,
  }
  return { v: 1, messages: [...thread.messages, next] }
}

export function toCompact(thread: Thread): CompactPayload {
  return {
    v: 1,
    m: thread.messages.map((msg) => [msg.author, msg.text, msg.ts]),
  }
}

/** Validate and rebuild a thread from untrusted compact JSON. Returns null when invalid or empty. */
export function fromCompact(raw: unknown, fallbackTs = Date.now()): Thread | null {
  if (!raw || typeof raw !== 'object') return null
  const obj = raw as { v?: unknown; m?: unknown }
  if (obj.v !== 1 || !Array.isArray(obj.m)) return null
  const messages: Message[] = []
  for (const item of obj.m.slice(0, MAX_MESSAGES)) {
    if (!Array.isArray(item)) continue
    const author = cleanName(item[0]) || 'Anonymous'
    const text = cleanText(item[1])
    if (!text) continue
    const ts = sanitizeTs(item[2], fallbackTs)
    messages.push({ id: messageId(messages.length, ts), author, text, ts })
  }
  if (messages.length === 0) return null
  return { v: 1, messages }
}

export interface Participant {
  author: string
  turns: number
}

/** Authors in order of first appearance, with their number of turns. */
export function participants(thread: Thread): Participant[] {
  const order: Participant[] = []
  const index = new Map<string, Participant>()
  for (const msg of thread.messages) {
    const existing = index.get(msg.author)
    if (existing) {
      existing.turns += 1
    } else {
      const entry = { author: msg.author, turns: 1 }
      index.set(msg.author, entry)
      order.push(entry)
    }
  }
  return order
}

/** Human-readable transcript, optionally followed by the link to add a turn. */
export function threadToText(thread: Thread, url?: string, formatDate?: (ts: number) => string): string {
  const lines: string[] = []
  lines.push(`Chainnote — ${thread.messages.length} ${thread.messages.length === 1 ? 'turn' : 'turns'}`)
  lines.push('')
  thread.messages.forEach((msg, i) => {
    const when = formatDate ? formatDate(msg.ts) : new Date(msg.ts).toISOString()
    lines.push(`[${i + 1}] ${msg.author} · ${when}`)
    lines.push(msg.text)
    lines.push('')
  })
  if (url) {
    lines.push('—')
    lines.push('Add your turn here:')
    lines.push(url)
  }
  return lines.join('\n')
}

/** Deterministic 32-bit hash for avatars and colours. */
export function hashString(input: string): number {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function initials(author: string): string {
  const words = author.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  const first = [...words[0]][0] ?? '?'
  const second = words.length > 1 ? ([...words[words.length - 1]][0] ?? '') : ''
  return (first + second).toUpperCase()
}
