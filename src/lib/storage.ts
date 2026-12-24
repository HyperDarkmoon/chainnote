const NAME_KEY = 'chainnote.v1.name'
const FRESH_KEY = 'chainnote.v1.fresh'

function safeGet(storage: 'local' | 'session', key: string): string | null {
  try {
    return (storage === 'local' ? localStorage : sessionStorage).getItem(key)
  } catch {
    return null
  }
}

function safeSet(storage: 'local' | 'session', key: string, value: string): void {
  try {
    (storage === 'local' ? localStorage : sessionStorage).setItem(key, value)
  } catch {
    /* storage unavailable: the app still works in memory */
  }
}

function safeRemove(storage: 'local' | 'session', key: string): void {
  try {
    (storage === 'local' ? localStorage : sessionStorage).removeItem(key)
  } catch {
    /* ignore */
  }
}

/** The only thing Chainnote keeps between visits: the display name you last typed. */
export function loadName(): string {
  return safeGet('local', NAME_KEY) ?? ''
}

export function saveName(name: string): void {
  if (name.trim()) safeSet('local', NAME_KEY, name.trim())
}

/** Marks the next thread view as "just created/replied", so it shows the share panel. */
export function markFresh(): void {
  safeSet('session', FRESH_KEY, '1')
}

/** Read the flag without clearing it (safe to call during render / StrictMode double-invokes). */
export function peekFresh(): boolean {
  return safeGet('session', FRESH_KEY) === '1'
}

/** Clear the flag once the fresh thread view has committed. */
export function clearFresh(): void {
  safeRemove('session', FRESH_KEY)
}
