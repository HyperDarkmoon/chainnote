import * as LZStringNS from 'lz-string'
import type { Thread } from '../types'
import { fromCompact, toCompact } from './thread'

// lz-string ships as CommonJS; depending on the bundler `import *` may expose the
// functions directly or under `.default`. Support both so Node test runners and
// Vite builds behave identically.
type LZApi = {
  compressToEncodedURIComponent: (input: string) => string
  decompressFromEncodedURIComponent: (input: string) => string | null
}
const LZ: LZApi =
  ((LZStringNS as unknown as { default?: LZApi }).default ?? (LZStringNS as unknown as LZApi))

/** Hash prefix for a thread snapshot. Everything after `#` stays in the browser. */
export const SHARE_PREFIX = '#/t/'

/** Links above this size are refused: chat apps start cutting them and decoding gets slow. */
export const MAX_URL_LENGTH = 8000

/** Above this size we warn that some apps truncate links. */
export const WARN_URL_LENGTH = 2600

/** Above this size the link no longer fits a comfortably scannable QR code. */
export const QR_URL_LIMIT = 800

// A valid snapshot is capped at MAX_URL_LENGTH (8 KB), so anything far above that
// is garbage/abuse. Keeping these bounds low also limits LZ decompression work.
const MAX_ENCODED = 12_000
const MAX_RAW = 200_000

/** Encode a thread into a URL-safe compressed string. */
export function encodeThread(thread: Thread): string {
  return LZ.compressToEncodedURIComponent(JSON.stringify(toCompact(thread)))
}

/** Decode an untrusted payload back into a sanitised thread. Returns null when invalid. */
export function decodeThread(encoded: string, fallbackTs = Date.now()): Thread | null {
  try {
    if (!encoded || encoded.length > MAX_ENCODED) return null
    const raw = LZ.decompressFromEncodedURIComponent(encoded)
    if (!raw || raw.length > MAX_RAW) return null
    return fromCompact(JSON.parse(raw) as unknown, fallbackTs)
  } catch {
    return null
  }
}

/** Build the full snapshot URL for a thread. */
export function buildThreadUrl(thread: Thread, origin: string, pathname: string): string {
  return `${origin}${pathname}${SHARE_PREFIX}${encodeThread(thread)}`
}

/** Current page origin + path, without hash or query. */
export function currentBase(): { origin: string; pathname: string } {
  return { origin: window.location.origin, pathname: window.location.pathname }
}

/** Current snapshot URL (uses the payload already in the address bar). */
export function currentSnapshotUrl(): string {
  return `${window.location.origin}${window.location.pathname}${window.location.hash}`
}

/** Link size as a fraction of the hard limit, clamped to 0..1. */
export function linkPressure(urlLength: number): number {
  return Math.min(1, Math.max(0, urlLength / MAX_URL_LENGTH))
}
