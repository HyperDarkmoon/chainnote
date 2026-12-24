import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import type { Thread } from '../types'
import { MAX_URL_LENGTH, WARN_URL_LENGTH, encodeThread } from '../lib/codec'
import { formatBytes, formatDateTime, pluralize, relativeTime } from '../lib/format'
import { appendMessage, cleanName, cleanText, participants, ThreadError } from '../lib/thread'
import { copyText } from '../lib/clipboard'
import { clearFresh, loadName, markFresh, peekFresh, saveName } from '../lib/storage'
import { Avatar } from './Avatar'
import { Logo } from './Logo'
import { SharePanel } from './SharePanel'
import {
  Alert, ArrowRight, Check, Clock, Copy, LinkIcon, Refresh, Spark, Users,
} from './Icons'

const CARD_TONES = ['lime', 'butter', 'lilac', 'sky', 'peach', 'pink'] as const

function goHome() {
  window.location.hash = ''
}

function renderText(text: string): ReactNode {
  const parts = text.split(/(https?:\/\/[^\s<]+)/g)
  return parts.map((part, i) => {
    if (!/^https?:\/\//.test(part)) return part
    // Keep trailing punctuation outside the link where possible
    const match = /^(.*?)([.,;:!?]+)?$/.exec(part)
    const href = match?.[1] ?? part
    const tail = match?.[2] ?? ''
    return (
      <span key={i}>
        <a href={href} target="_blank" rel="noopener noreferrer">{href}</a>
        {tail}
      </span>
    )
  })
}

function errorMessage(err: unknown): string {
  if (err instanceof ThreadError) {
    switch (err.code) {
      case 'name-required':
        return 'Add your name first so people know whose turn this is.'
      case 'text-required':
        return 'Write a message before adding your turn.'
      case 'thread-full':
        return 'This thread has reached its 80-turn limit. Start a new thread and paste a short summary.'
      default:
        break
    }
  }
  return 'Something went wrong. Try again.'
}

export function ThreadView({ thread, payload }: { thread: Thread; payload: string }) {
  const [fresh] = useState(() => peekFresh())
  const showShare = fresh
  const [name, setName] = useState(() => loadName())
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [copiedHeader, setCopiedHeader] = useState(false)
  const [now] = useState(() => Date.now())
  const shareRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const url = `${window.location.origin}${window.location.pathname}#/t/${payload}`
  const turns = thread.messages.length
  const people = useMemo(() => participants(thread), [thread])
  const isFull = turns >= 80

  const projected = useMemo(() => {
    if (isFull) return url.length
    try {
      const sample = appendMessage(
        thread,
        cleanName(name) || 'You',
        cleanText(text) || '…',
        now,
      )
      return `${window.location.origin}${window.location.pathname}#/t/${encodeThread(sample)}`.length
    } catch {
      return url.length
    }
  }, [thread, name, text, url, now, isFull])

  const tooLong = projected > MAX_URL_LENGTH
  const pressure = Math.min(1, projected / MAX_URL_LENGTH)
  const meterTone = tooLong || pressure > 0.85 ? 'hot' : projected > WARN_URL_LENGTH ? 'warn' : 'ok'

  useEffect(() => {
    if (!fresh) return
    // The render committed: now it is safe to clear the transient flag.
    clearFresh()
    const id = window.setTimeout(() => {
      shareRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 90)
    return () => window.clearTimeout(id)
  }, [fresh])

  const copySnapshot = async () => {
    const ok = await copyText(url)
    if (!ok) return
    setCopiedHeader(true)
    window.setTimeout(() => setCopiedHeader(false), 2200)
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (isFull) {
      setError('This thread has reached its 80-turn limit. Start a new thread and paste a short summary.')
      return
    }
    try {
      const next = appendMessage(thread, name, text, Date.now())
      const encoded = encodeThread(next)
      const nextUrl = `${window.location.origin}${window.location.pathname}#/t/${encoded}`
      if (nextUrl.length > MAX_URL_LENGTH) {
        setError(
          `This thread is full for a link: your turn would make it ${formatBytes(nextUrl.length)} (limit ${formatBytes(MAX_URL_LENGTH)}). Shorten your message or start a new thread with a short summary.`,
        )
        return
      }
      saveName(name)
      setError(null)
      markFresh()
      window.location.hash = `/t/${encoded}`
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="thread-page">
      <header className="appbar">
        <div className="appbar__inner">
          <button type="button" className="appbar__brand" onClick={goHome} aria-label="Chainnote home">
            <Logo />
          </button>
          <div className="appbar__meta">
            <span className="appbar__pill"><LinkIcon size={15} /> {pluralize(turns, 'turn')} · {formatBytes(url.length)}</span>
          </div>
          <div className="appbar__actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={copySnapshot}>
              {copiedHeader ? <Check size={16} /> : <Copy size={16} />}
              <span>{copiedHeader ? 'Copied!' : 'Copy link'}</span>
            </button>
            <button type="button" className="btn btn--ink btn--sm" onClick={goHome} aria-label="New thread">
              <Refresh size={15} />
              <span className="hide-xs">New thread</span>
            </button>
          </div>
        </div>
      </header>

      <main className="thread-main">
        <section className="thread-intro">
          <span className="eyebrow"><Spark size={14} /> A chainnote snapshot</span>
          <h1>
            <span className="thread-intro__name">{thread.messages[0].author}</span> started a chain.
          </h1>
          <div className="thread-intro__meta">
            <div className="avatar-stack" aria-hidden="true">
              {people.slice(0, 5).map((p) => (
                <Avatar key={p.author} name={p.author} size="sm" />
              ))}
            </div>
            <span className="thread-intro__people">
              <Users size={15} /> {people.map((p) => p.author).join(', ')}
            </span>
            <span className="dot-sep" />
            <span><Clock size={15} /> Started {relativeTime(thread.messages[0].ts, now)}</span>
            {turns > 1 && (
              <>
                <span className="dot-sep" />
                <span>Last turn {relativeTime(thread.messages[turns - 1].ts, now)}</span>
              </>
            )}
          </div>
        </section>

        <ol className="note-list" aria-label="Conversation turns">
          {thread.messages.map((msg, index) => (
            <li
              key={msg.id}
              className={`note-card note-card--${CARD_TONES[index % CARD_TONES.length]}`}
              style={{ animationDelay: `${Math.min(index, 6) * 45}ms` }}
            >
              <div className="note-card__head">
                <Avatar name={msg.author} />
                <div className="note-card__who">
                  <strong>{msg.author}</strong>
                  <span>
                    {index === 0 ? 'Turn 1 · started the chain' : `Turn ${index + 1}`}
                  </span>
                </div>
                <div className="note-card__right">
                  <time dateTime={new Date(msg.ts).toISOString()} title={formatDateTime(msg.ts)}>
                    {relativeTime(msg.ts, now)}
                  </time>
                  <span className="turn-chip">{String(index + 1).padStart(2, '0')}</span>
                </div>
              </div>
              <p className="note-card__text">{renderText(msg.text)}</p>
            </li>
          ))}
        </ol>

        <section className="composer-card" aria-labelledby="composer-title">
          <div className="composer-card__head">
            <div>
              <span className="tag tag--lime">Your turn</span>
              <h2 id="composer-title">Add to the chain.</h2>
            </div>
            <span className="composer-card__hint">Ctrl / ⌘ + Enter</span>
          </div>
          <p className="composer-card__sub">
            Write your reply. Adding it creates a <strong>new link</strong> with your turn inside — send that link back
            so everyone sees it.
          </p>

          <form ref={formRef} className="composer-form" onSubmit={onSubmit} noValidate>
            <label className="field field--dark">
              <span className="field__label">Your name</span>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sam"
                maxLength={32}
                autoComplete="off"
                aria-label="Your name"
              />
            </label>
            <label className="field field--dark">
              <span className="field__label">Your message</span>
              <textarea
                className="input input--area"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Add your must-do, your update, your next paragraph…"
                rows={4}
                maxLength={1000}
                aria-label="Your message"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault()
                    formRef.current?.requestSubmit()
                  }
                }}
              />
            </label>

            {error && (
              <p className="composer-form__error" role="alert">
                <Alert size={17} /> {error}
              </p>
            )}

            <div className="composer-form__row">
              <div className="sizemeter">
                <div className="sizemeter__labels">
                  <span>Link after your turn</span>
                  <strong className={`sizemeter__value sizemeter__value--${meterTone}`}>
                    {formatBytes(projected)} <span>/ {formatBytes(MAX_URL_LENGTH)}</span>
                  </strong>
                </div>
                <div className={`sizemeter__track sizemeter__track--${meterTone}`}>
                  <span style={{ width: `${Math.max(3, pressure * 100)}%` }} />
                </div>
                <span className="sizemeter__hint">
                  {tooLong
                    ? 'Too long for a link — shorten your turn or start a new thread.'
                    : projected > WARN_URL_LENGTH
                      ? 'Getting long: some chat apps cut links past ~2.5 KB.'
                      : `${text.length}/1000 characters · ${1000 - text.length} left`}
                </span>
              </div>
              <button
                type="submit"
                className="btn btn--primary btn--lg composer-form__submit"
                disabled={isFull || tooLong}
              >
                Add my turn
                <ArrowRight size={19} />
              </button>
            </div>
          </form>

          {isFull && (
            <p className="composer-form__error" role="alert">
              <Alert size={17} /> This thread is full (80 turns). Start a new link and paste a short summary.
            </p>
          )}
        </section>

        {showShare && (
          <div ref={shareRef} className="share-wrap">
            <SharePanel thread={thread} url={url} fresh />
          </div>
        )}

        <footer className="thread-foot">
          <span><LinkIcon size={15} /> Decoded in your browser from the link. No account, no server storage.</span>
          <button type="button" className="link-btn" onClick={goHome}>Start your own chain →</button>
        </footer>
      </main>
    </div>
  )
}

export default ThreadView
