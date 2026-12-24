import { useEffect, useMemo, useState } from 'react'
import QRCode from 'qrcode'
import type { Thread } from '../types'
import { QR_URL_LIMIT, WARN_URL_LENGTH } from '../lib/codec'
import { formatBytes } from '../lib/format'
import { copyText } from '../lib/clipboard'
import { threadToText } from '../lib/thread'
import { formatDateTime } from '../lib/format'
import { Check, Copy, Download, LinkIcon, Mail, Qr, Share, WhatsApp } from './Icons'

export function SharePanel({
  thread,
  url,
  fresh,
}: {
  thread: Thread
  url: string
  fresh?: boolean
}) {
  const [copied, setCopied] = useState<'link' | 'text' | null>(null)
  const [qr, setQr] = useState('')
  const [qrFailed, setQrFailed] = useState(false)
  const canQr = url.length <= QR_URL_LIMIT
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'
  const tooLongForChat = url.length > WARN_URL_LENGTH
  const turns = thread.messages.length

  const shareTitle = `Chainnote · ${turns} ${turns === 1 ? 'turn' : 'turns'}`
  const whatsappUrl = useMemo(
    () => `https://wa.me/?text=${encodeURIComponent(`Add your turn to our chainnote:\n${url}`)}`,
    [url],
  )
  const mailUrl = useMemo(
    () => `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(`Add your turn to our chainnote:\n\n${url}`)}`,
    [url, shareTitle],
  )

  useEffect(() => {
    let alive = true
    if (!canQr) return
    QRCode.toDataURL(url, {
      margin: 2,
      width: 480,
      errorCorrectionLevel: 'L',
      color: { dark: '#191715', light: '#fffdf8' },
    })
      .then((data) => {
        if (alive) setQr(data)
      })
      .catch(() => {
        if (alive) setQrFailed(true)
      })
    return () => {
      alive = false
    }
  }, [url, canQr])

  const flash = (kind: 'link' | 'text') => {
    setCopied(kind)
    window.setTimeout(() => setCopied((c) => (c === kind ? null : c)), 2400)
  }

  const copyLink = async () => {
    const ok = await copyText(url)
    if (ok) flash('link')
  }

  const copyTranscript = async () => {
    const ok = await copyText(threadToText(thread, url, formatDateTime))
    if (ok) flash('text')
  }

  const nativeShare = async () => {
    try {
      await navigator.share({ title: shareTitle, text: 'Add your turn to our chainnote:', url })
    } catch {
      /* user cancelled */
    }
  }

  const downloadTranscript = () => {
    const blob = new Blob([threadToText(thread, url, formatDateTime)], { type: 'text/plain;charset=utf-8' })
    const objectUrl = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = objectUrl
    a.download = `chainnote-${turns}-${turns === 1 ? 'turn' : 'turns'}.txt`
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
  }

  return (
    <section className={`share-panel ${fresh ? 'share-panel--fresh' : ''}`} aria-labelledby="share-title">
      <div className="share-panel__head">
        <span className="tag tag--orange">{fresh ? 'New link ready' : 'Share this snapshot'}</span>
        <h2 id="share-title">{fresh ? 'Pass it on.' : 'Pass this link along.'}</h2>
        <p>
          {fresh
            ? 'Send this new link so the next person sees the latest turn. Links you shared earlier still show the older snapshot.'
            : 'This link is the whole thread so far. Whoever opens it can read every turn and add their own.'}
        </p>
      </div>

      <div className="share-link-row">
        <span className="share-link-row__icon" aria-hidden="true"><LinkIcon size={18} /></span>
        <input
          className="input share-link-input"
          type="text"
          readOnly
          value={url}
          aria-label="Shareable link"
          data-testid="share-url"
          onFocus={(e) => e.currentTarget.select()}
        />
        <button type="button" className="btn btn--primary" onClick={copyLink}>
          {copied === 'link' ? <Check size={18} /> : <Copy size={18} />}
          {copied === 'link' ? 'Copied!' : 'Copy link'}
        </button>
      </div>

      {tooLongForChat && (
        <p className="share-panel__warn">
          <strong>Long link ({formatBytes(url.length)}).</strong> Some chat apps cut links past ~2.5 KB. Copy it as text or
          plan to start a fresh thread soon.
        </p>
      )}

      <div className="share-panel__grid">
        <div className="share-qr">
          {canQr && qr && !qrFailed ? (
            <img src={qr} alt="QR code for this chainnote link" width={200} height={200} data-testid="share-qr" />
          ) : (
            <div className="share-qr__empty" aria-hidden="true">
              <Qr size={30} />
            </div>
          )}
          <span>
            {canQr
              ? 'Scan to open on another device'
              : `Link is ${formatBytes(url.length)} — too long for a QR code`}
          </span>
        </div>

        <div className="share-actions">
          <a className="share-action share-action--wa" href={whatsappUrl} target="_blank" rel="noreferrer">
            <WhatsApp size={19} />
            WhatsApp
          </a>
          <a className="share-action" href={mailUrl}>
            <Mail size={19} />
            Email
          </a>
          {canNativeShare && (
            <button type="button" className="share-action" onClick={nativeShare}>
              <Share size={19} />
              Share…
            </button>
          )}
          <button type="button" className="share-action" onClick={copyTranscript}>
            {copied === 'text' ? <Check size={19} /> : <Copy size={19} />}
            {copied === 'text' ? 'Transcript copied!' : 'Copy as text'}
          </button>
          <button type="button" className="share-action" onClick={downloadTranscript}>
            <Download size={19} />
            Download .txt
          </button>
        </div>
      </div>

      <p className="share-panel__note">
        Anyone with this link can read the thread and add a turn. The link is compressed, not encrypted — don't pass
        secrets. Nothing is stored on a server: the thread lives after the <code>#</code> in the URL.
      </p>
    </section>
  )
}

export default SharePanel
