import type { Thread } from '../types'
import { createThread, appendMessage } from './thread'

/** A small, relatable example thread. Timestamps are relative to `now` so it always looks fresh. */
export function makeDemoThread(now = Date.now()): Thread {
  let thread = createThread(
    'Maya',
    'Weekend in Lisbon, 12–15 March? Drop your must-do and whether Friday night arrival works. Add your turn, then pass the link on.',
    now - 26 * 60 * 60 * 1000,
  )
  thread = appendMessage(
    thread,
    'Jonas',
    'In! Friday night works for me. Must-do: Pastéis de Belém and a day trip to Sintra. I can book the apartment once we are four.',
    now - 21 * 60 * 60 * 1000,
  )
  thread = appendMessage(
    thread,
    'Priya',
    'Count me in 🙌 Friday late (around 22:00) is fine. One rule: no laptops after lunch. Pass it on to Sam?',
    now - 3 * 60 * 60 * 1000,
  )
  thread = appendMessage(
    thread,
    'Sam',
    'Sam here — late Friday works too. I will take care of the airport transfer list. Who is adding the pastel de nata count?',
    now - 14 * 60 * 1000,
  )
  return thread
}
