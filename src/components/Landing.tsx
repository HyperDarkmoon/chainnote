import { useRef, useState, type FormEvent } from 'react'
import { encodeThread } from '../lib/codec'
import { createThread, ThreadError, MAX_TEXT, MAX_NAME } from '../lib/thread'
import { loadName, markFresh, saveName } from '../lib/storage'
import { Logo, LogoMark } from './Logo'
import { Avatar } from './Avatar'
import {
  Alert, ArrowDown, ArrowRight, Check, Clock, Copy, LinkIcon, Qr, Share, Shield, Spark, Users, WifiOff,
} from './Icons'

const PROMPTS: { label: string; text: string }[] = [
  { label: 'Weekend plan', text: 'Weekend in ____, (dates). Add your must-do and whether Friday night works — then pass the link on.' },
  { label: 'Shift hand-off', text: "Hand-off notes for (date): what's done, what's blocked, what's next. Add your update and pass the link to the next person." },
  { label: 'Chain story', text: 'Once upon a time, in a town where every door was painted blue, someone left a note on the wrong doorstep. Continue the story in one paragraph, then pass the link on.' },
  { label: 'Book club pick', text: 'Next book club pick: add one suggestion with a one-line pitch, then pass the link on. We will pick the title with the most mentions.' },
  { label: 'Quick sign-off', text: "Quick sign-off: reply with 'OK' (plus any condition) if you're happy with this plan. Pass the link to the next person who needs to approve." },
]

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function nameError(err: unknown): string {
  if (err instanceof ThreadError) {
    if (err.code === 'name-required') return 'Add your name so people know who started the chain.'
    if (err.code === 'text-required') return 'Write a first message to start the chain.'
  }
  return 'Could not create the thread. Try again.'
}

export function Landing({ onDemo }: { onDemo: () => void }) {
  const [name, setName] = useState(() => loadName())
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const textRef = useRef<HTMLTextAreaElement>(null)

  const applyPrompt = (prompt: string) => {
    setText(prompt)
    setError(null)
    const el = textRef.current
    if (el) {
      el.focus()
      requestAnimationFrame(() => el.setSelectionRange(0, el.value.length))
    }
  }

  const startThread = (e: FormEvent) => {
    e.preventDefault()
    try {
      const thread = createThread(name, text, Date.now())
      saveName(name)
      setError(null)
      markFresh()
      window.location.hash = `/t/${encodeThread(thread)}`
    } catch (err) {
      setError(nameError(err))
    }
  }

  return (
    <div className="landing">
      <header className="site-nav">
        <div className="site-nav__inner">
          <button type="button" className="site-nav__brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Chainnote">
            <Logo />
          </button>
          <nav className="site-nav__links" aria-label="Sections">
            <button type="button" onClick={() => scrollTo('how')}>How it works</button>
            <button type="button" onClick={() => scrollTo('why')}>Why a link?</button>
            <button type="button" onClick={() => scrollTo('limits')}>Honest limits</button>
            <button type="button" onClick={() => scrollTo('faq')}>FAQ</button>
          </nav>
          <div className="site-nav__actions">
            <button type="button" className="btn btn--ghost btn--sm site-nav__demo" onClick={onDemo}>Live thread</button>
            <button type="button" className="btn btn--primary btn--sm" onClick={() => scrollTo('start')}>Start a thread</button>
          </div>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="hero">
          <div className="hero__bg" aria-hidden="true">
            <div className="hero__blob hero__blob--one" />
            <div className="hero__blob hero__blob--two" />
            <div className="hero__grid" />
          </div>
          <div className="container hero__inner">
            <div className="hero__copy">
              <div className="badge">
                <span className="badge__dot" />
                No server · No account · The thread is the link
              </div>
              <h1 className="hero__title">
                Pass the link.
                <span>Keep the <mark>thread.</mark></span>
              </h1>
              <p className="hero__sub">
                Chainnote is a talking stick for small groups. One person writes, sends a link, the next replies — and the
                whole conversation is compressed into the URL itself. No database. Nothing stored on a server.
              </p>
              <div className="hero__cta">
                <button type="button" className="btn btn--primary btn--lg" onClick={() => scrollTo('start')}>
                  Start a chain
                  <ArrowDown size={19} />
                </button>
                <button type="button" className="btn btn--ghost btn--lg" onClick={onDemo}>
                  Open a live thread
                </button>
              </div>
              <ul className="hero__points">
                <li><Check size={15} /> One turn at a time</li>
                <li><Check size={15} /> Old links stay frozen</li>
                <li><Check size={15} /> Works offline</li>
              </ul>
            </div>

            <div className="hero__art" aria-hidden="true">
              <div className="art-card art-card--one">
                <div className="art-card__head">
                  <Avatar name="Maya" size="sm" />
                  <strong>Maya</strong>
                  <span>Turn 1</span>
                </div>
                <p>Weekend in Lisbon, 12–15 March? Add your must-do and whether Friday night works…</p>
              </div>

              <div className="art-link">
                <span className="art-link__line" />
                <span className="art-link__pill"><LinkIcon size={14} /> pass the link</span>
                <span className="art-link__line" />
              </div>

              <div className="art-card art-card--two">
                <div className="art-card__head">
                  <Avatar name="Jonas" size="sm" />
                  <strong>Jonas</strong>
                  <span>Turn 2</span>
                </div>
                <p>In! Friday night works. I will book the apartment once we are four.</p>
                <span className="art-card__cursor" />
              </div>

              <div className="art-receipt">
                <div className="art-receipt__top">
                  <span className="art-receipt__icon"><LogoMark size={26} /></span>
                  <div>
                    <strong>This link is the whole thread</strong>
                    <span>1.4 KB · room for ~20 more turns</span>
                  </div>
                </div>
                <div className="art-receipt__url">
                  <span>chainnote/#/t/</span>N4IgLgngDgpiBcIA…
                </div>
                <div className="art-receipt__bar"><span /></div>
                <div className="art-receipt__tags">
                  <span><Copy size={12} /> Copy</span>
                  <span><Qr size={12} /> QR</span>
                  <span><Share size={12} /> Send</span>
                </div>
              </div>

              <div className="art-stamp">
                <Spark size={14} /> zero sign-ups
              </div>
            </div>
          </div>
        </section>

        <div className="usecase-strip">
          <div className="container usecase-strip__inner">
            <span className="usecase-strip__label">Use it for</span>
            {['Trip planning', 'Shift hand-offs', 'Chain stories', 'Book club picks', 'Group cards', 'Quick sign-offs', 'Relay interviews', 'Class exit tickets'].map((u) => (
              <span className="usecase-chip" key={u}>{u}</span>
            ))}
          </div>
        </div>

        {/* START */}
        <section className="section start-section" id="start">
          <div className="container start-grid">
            <div className="start-copy">
              <span className="kicker">Start here</span>
              <h2 className="section__title">Start the chain.</h2>
              <p className="section__lead">
                Write the first turn. You will get a link with your message compressed into it — send it to anyone,
                anywhere. They read it, add their turn, and get the next link to send back.
              </p>
              <ul className="check-list">
                <li><Check size={16} /> No sign-up for you or for them</li>
                <li><Check size={16} /> Opens in any chat app, email, or QR scan</li>
                <li><Check size={16} /> Every reply creates the next snapshot link</li>
                <li><Check size={16} /> Old links keep the older version untouched</li>
              </ul>
              <div className="start-copy__note">
                <strong>Why bother?</strong> Because it is the smallest possible group thread: no room to create, no
                invite to accept, no server quietly keeping a copy.
              </div>
            </div>

            <form className="start-card" onSubmit={startThread} noValidate>
              <div className="start-card__head">
                <span className="tag tag--orange">New chain</span>
                <span className="start-card__step">Turn 1</span>
              </div>
              <label className="field">
                <span className="field__label">Your name</span>
                <input
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Maya"
                  maxLength={MAX_NAME}
                  autoComplete="off"
                  aria-label="Your name"
                />
              </label>
              <label className="field">
                <span className="field__label">First message</span>
                <textarea
                  ref={textRef}
                  className="input input--area start-card__textarea"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="What do you want to pass around?"
                  rows={5}
                  maxLength={MAX_TEXT}
                  aria-label="First message"
                />
              </label>
              <div className="start-card__prompts">
                <span>Need a prompt? Try:</span>
                <div className="prompt-chips">
                  {PROMPTS.map((p) => (
                    <button type="button" className="prompt-chip" key={p.label} onClick={() => applyPrompt(p.text)}>
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
              {error && (
                <p className="form-error" role="alert">
                  <Alert size={17} /> {error}
                </p>
              )}
              <div className="start-card__foot">
                <button type="submit" className="btn btn--primary btn--lg start-card__submit">
                  Create link &amp; start
                  <ArrowRight size={19} />
                </button>
                <span className="start-card__privacy">
                  <Shield size={14} /> Nothing is uploaded. Only your name is remembered, in this browser.
                </span>
              </div>
            </form>
          </div>
        </section>

        {/* HOW */}
        <section className="section section--ink" id="how">
          <div className="container">
            <div className="section__head section__head--light">
              <span className="kicker kicker--lime">How it works</span>
              <h2 className="section__title">Three turns to understand it.</h2>
              <p className="section__sub">If you have ever forwarded an email thread, you already know how to use this.</p>
            </div>
            <ol className="steps">
              <li className="step">
                <span className="step__num">01</span>
                <h3>Write the opener</h3>
                <p>Type the first message. Chainnote packs it into a link — that link is the whole thread so far.</p>
                <span className="step__icon"><LinkIcon size={20} /></span>
              </li>
              <li className="step">
                <span className="step__num">02</span>
                <h3>Send it anywhere</h3>
                <p>WhatsApp, Slack, email, a QR code on a whiteboard. Whoever opens it sees every turn — nothing to install.</p>
                <span className="step__icon"><Share size={20} /></span>
              </li>
              <li className="step">
                <span className="step__num">03</span>
                <h3>They add a turn. Pass it on.</h3>
                <p>Their reply creates a new link with the turn inside. Forward <em>that</em> link back — older links stay frozen.</p>
                <span className="step__icon"><Users size={20} /></span>
              </li>
            </ol>
            <div className="how__cta">
              <button type="button" className="btn btn--lime btn--lg" onClick={onDemo}>
                Watch it work on a live thread
                <ArrowRight size={19} />
              </button>
            </div>
          </div>
        </section>

        {/* WHY */}
        <section className="section" id="why">
          <div className="container">
            <div className="section__head">
              <span className="kicker">Why a link?</span>
              <h2 className="section__title">Group threads, without the group chat.</h2>
              <p className="section__sub">
                No room to create, no app to install, no inbox to check. Just a link that carries the conversation and
                travels wherever you send it.
              </p>
            </div>
            <div className="bento">
              <article className="bento-card bento-card--big bento-card--lime">
                <span className="bento-card__icon"><Shield size={22} /></span>
                <h3>No server. No database.</h3>
                <p>
                  The whole conversation lives after the <code>#</code> in the URL. Browsers never send that part to a
                  server — Chainnote decodes it right here, in your browser.
                </p>
                <div className="bento-code" aria-hidden="true">
                  <span>https://chainnote.vercel.app/</span><b>#/t/N4IgLgngDgpi…</b>
                </div>
              </article>
              <article className="bento-card bento-card--butter">
                <span className="bento-card__icon"><Clock size={21} /></span>
                <h3>Immutable snapshots</h3>
                <p>Every link is a moment in time. Replying moves the chain forward; the link you shared earlier stays exactly as it was.</p>
              </article>
              <article className="bento-card bento-card--lilac">
                <span className="bento-card__icon"><WifiOff size={21} /></span>
                <h3>Works offline</h3>
                <p>It is an installable PWA with no backend. Load it once, then read and write turns without a connection.</p>
              </article>
              <article className="bento-card bento-card--sky">
                <span className="bento-card__icon"><Qr size={21} /></span>
                <h3>A size meter</h3>
                <p>Watch the link grow with each turn. See the room you have left before a chat app starts cutting it.</p>
              </article>
              <article className="bento-card bento-card--pink">
                <span className="bento-card__icon"><Share size={21} /></span>
                <h3>Share how you like</h3>
                <p>Copy, WhatsApp, email, native share, QR code, or a plain-text transcript you can paste anywhere.</p>
              </article>
              <article className="bento-card bento-card--big bento-card--orange">
                <span className="bento-card__icon"><Spark size={22} /></span>
                <h3>A talking stick, not a feed.</h3>
                <p>
                  One turn at a time. You hear from everyone in order, including the quiet people. No notifications, no
                  reactions, no read receipts — just the next person's words.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* LIMITS */}
        <section className="section limits-section" id="limits">
          <div className="container limits-grid">
            <div className="limits-copy">
              <span className="kicker">Honest limits</span>
              <h2 className="section__title">What Chainnote is not.</h2>
              <p className="section__lead">
                Every tool has edges. Here are ours, before you find them at turn 40. We would rather tell you upfront.
              </p>
              <button type="button" className="btn btn--ghost btn--lg" onClick={onDemo}>
                See a real thread first
                <ArrowRight size={18} />
              </button>
            </div>
            <div className="limits-card">
              <div className="limits-card__pin" aria-hidden="true" />
              <ul>
                <li>
                  <strong>It is a relay, not live chat.</strong>
                  <span>One turn at a time, in order. Two people replying from the same link make two branches — combine them by pasting the other turn into yours.</span>
                </li>
                <li>
                  <strong>Links get long.</strong>
                  <span>Hard stop at 8 KB — roughly 15–50 turns depending on message length. Longer messages eat room faster.</span>
                </li>
                <li>
                  <strong>Not encrypted.</strong>
                  <span>Compressed, not secret. Anyone who has the link can read it and add a turn, so don't pass passwords or sensitive data.</span>
                </li>
                <li>
                  <strong>No notifications.</strong>
                  <span>Nobody gets pinged when a turn is added. The link is the notification — you pass it along yourself.</span>
                </li>
                <li>
                  <strong>No editing or deleting turns.</strong>
                  <span>A turn is a message, not a signature. Anyone can craft their own link, so treat the names as labels.</span>
                </li>
              </ul>
              <div className="limits-card__foot">That is the whole fine print. The rest is yours.</div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="section section--tint" id="faq">
          <div className="container container--narrow">
            <div className="section__head">
              <span className="kicker">FAQ</span>
              <h2 className="section__title">Questions people ask.</h2>
            </div>
            <div className="faq-list">
              <details className="faq-item" open>
                <summary><span>Is this really serverless?</span><span className="faq-item__plus" aria-hidden="true">+</span></summary>
                <p>
                  The app is a static page. Your thread never appears in a request: it lives after the <code>#</code> in the
                  link, which browsers never send to the server. It is compressed into the URL and decoded locally by
                  your browser. The host only serves the HTML, JavaScript and styles.
                </p>
              </details>
              <details className="faq-item">
                <summary><span>Do people need an account or an extension?</span><span className="faq-item__plus" aria-hidden="true">+</span></summary>
                <p>
                  No. Anyone with the link opens it in a modern browser, reads every turn, types a reply, and gets a new
                  link to send back. No install, no sign-up, no cookies.
                </p>
              </details>
              <details className="faq-item">
                <summary><span>How many turns fit in a link?</span><span className="faq-item__plus" aria-hidden="true">+</span></summary>
                <p>
                  The hard limit is an 8 KB link, roughly 15–50 short turns depending on how long each message is. The
                  composer shows a live size meter before you add your turn and stops you before the limit. 80 turns max.
                </p>
              </details>
              <details className="faq-item">
                <summary><span>What happens if two people reply to the same link?</span><span className="faq-item__plus" aria-hidden="true">+</span></summary>
                <p>
                  Each reply creates its own new link, so you get two branches. That is the “talking stick” trade-off: pass
                  the latest link around one person at a time, or paste one branch's new turn into the other thread.
                </p>
              </details>
              <details className="faq-item">
                <summary><span>Why does the link preview look generic?</span><span className="faq-item__plus" aria-hidden="true">+</span></summary>
                <p>
                  Because the server never sees your thread, it cannot build a custom title or preview image for the
                  link. That is the price of storing nothing — and it means no one at the host can read your chain either.
                </p>
              </details>
              <details className="faq-item">
                <summary><span>Is my thread private?</span><span className="faq-item__plus" aria-hidden="true">+</span></summary>
                <p>
                  Your thread is not saved by Chainnote — the only thing kept across visits is the display name you last
                  typed, in your browser. But the link is encoded, not encrypted: anyone who sees it can read the thread
                  and add a turn, and the chat app or email you send it through will see the link too. Don't put secrets
                  in it.
                </p>
              </details>
              <details className="faq-item">
                <summary><span>Does it work on my phone? Offline?</span><span className="faq-item__plus" aria-hidden="true">+</span></summary>
                <p>
                  Yes. The interface is mobile-first and installable as a PWA. Once the page has loaded it works without a
                  connection — handy for planes, trains and terrible signal.
                </p>
              </details>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="cta-band">
          <div className="container cta-band__inner">
            <div>
              <span className="tag tag--ink">Your move</span>
              <h2>Got something<br />to pass around?</h2>
              <p>Start a thread in ten seconds. Then pass it on.</p>
            </div>
            <div className="cta-band__actions">
              <button type="button" className="btn btn--lime btn--lg" onClick={() => scrollTo('start')}>
                Start a chain
                <ArrowRight size={19} />
              </button>
              <button type="button" className="btn btn--outline-light btn--lg" onClick={onDemo}>
                Open a live thread
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <div className="site-footer__brand">
            <Logo />
            <p>One turn at a time. One link at a time.</p>
          </div>
          <div className="site-footer__meta">
            <span>No server · No account · No analytics</span>
            <span>© 2026 Chainnote</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Landing
