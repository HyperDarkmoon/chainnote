import { useEffect, useState } from 'react'
import type { Thread } from './types'
import { decodeThread, encodeThread } from './lib/codec'
import { makeDemoThread } from './lib/demo'
import { Landing } from './components/Landing'
import { ThreadView } from './components/ThreadView'
import { Logo } from './components/Logo'
import { ArrowRight, LinkIcon, Spark } from './components/Icons'

type Route =
  | { name: 'landing' }
  | { name: 'thread'; payload: string; thread: Thread }
  | { name: 'broken'; payload: string }

function parseHash(hash: string): Route {
  const h = hash.replace(/^#/, '')
  if (h.startsWith('/t/')) {
    const payload = h.slice(3)
    const thread = decodeThread(payload)
    return thread ? { name: 'thread', payload, thread } : { name: 'broken', payload }
  }
  return { name: 'landing' }
}

function goHome() {
  window.location.hash = ''
}

function BrokenLink({ onDemo }: { onDemo: () => void }) {
  return (
    <div className="broken-page">
      <header className="broken-page__nav">
        <button type="button" className="appbar__brand" onClick={goHome} aria-label="Chainnote home">
          <Logo />
        </button>
      </header>
      <main className="broken-card">
        <span className="broken-card__art" aria-hidden="true">
          <LinkIcon size={34} />
        </span>
        <span className="tag tag--orange">Broken link</span>
        <h1>This link got cut off.</h1>
        <p>
          The thread data in this link is incomplete or was altered — long links sometimes get trimmed by chat apps. Ask
          the sender to resend the whole link, or start a fresh chain of your own.
        </p>
        <div className="broken-card__actions">
          <button type="button" className="btn btn--primary btn--lg" onClick={goHome}>
            Start a new thread
            <ArrowRight size={18} />
          </button>
          <button type="button" className="btn btn--ghost btn--lg" onClick={onDemo}>
            <Spark size={17} />
            Open the live demo
          </button>
        </div>
        <span className="broken-card__note">Tip: copy the whole link from the start of <code>https://</code> to the end.</span>
      </main>
    </div>
  )
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash))

  useEffect(() => {
    const onHash = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
    if (route.name === 'thread') {
      const n = route.thread.messages.length
      document.title = `Chainnote · ${n} ${n === 1 ? 'turn' : 'turns'}`
    } else {
      document.title = 'Chainnote — a conversation that travels as a link'
    }
  }, [route])

  const openDemo = () => {
    const demo = makeDemoThread(Date.now())
    window.location.hash = `/t/${encodeThread(demo)}`
  }

  return (
    <div className="app">
      {route.name === 'landing' && <Landing onDemo={openDemo} />}
      {route.name === 'thread' && <ThreadView key={route.payload} thread={route.thread} payload={route.payload} />}
      {route.name === 'broken' && <BrokenLink onDemo={openDemo} />}
    </div>
  )
}
