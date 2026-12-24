export interface Message {
  /** Stable id derived from the position and timestamp */
  id: string
  author: string
  text: string
  /** Unix epoch milliseconds */
  ts: number
}

export interface Thread {
  v: 1
  messages: Message[]
}

/** Compact wire shape stored in the URL: [author, text, timestamp][] */
export interface CompactPayload {
  v: 1
  m: [string, string, number][]
}
