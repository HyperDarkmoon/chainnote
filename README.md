# Chainnote — a conversation that travels as a link

**Pass the link. Keep the thread.** Chainnote is a talking stick for small groups: one person writes, sends a link, the next replies — and the whole conversation is compressed into the URL itself. No server. No account. No database.

- 🌍 **Live app:** https://chainnote.vercel.app
- 🧵 **Try a live thread:** https://chainnote.vercel.app → *Open a live thread*
- 🔓 **MIT licensed, static site, zero backend**
- 📦 **Repo:** https://github.com/HyperDarkmoon/chainnote

![Chainnote social card](public/og.png)

## The idea

Small-group coordination usually ends up in another group chat, another account, another server keeping a copy. Chainnote asks: *what if the thread itself was the link?*

1. Write the opener. Chainnote compresses it into a link that carries the whole thread.
2. Send the link anywhere — WhatsApp, Slack, email, SMS, a QR code.
3. Whoever opens it reads every turn and adds theirs. That reply produces a **new link** with the turn inside; pass that one on.

Every link is an immutable snapshot. The data lives after the `#` in the URL (the fragment), which browsers never send to the server. It is decoded locally in the browser, so the host only serves the static app. There is nothing to sign up for, nothing to install for recipients, and no database that can leak.

It is a **relay**, not live chat: one turn at a time, like passing a talking stick around a circle.

## What it does

- **Start a thread** with a name and first message (or one of five prompts: weekend plan, shift hand-off, chain story, book club pick, quick sign-off).
- **Thread view** with pastel note cards, deterministic avatars, turn numbers, relative timestamps, linkified URLs and a coloured people list.
- **Reply composer** with your name remembered locally, `Ctrl/⌘ + Enter` to submit, a 1 000-character counter and a **live size meter** showing the projected link size before you add your turn.
- **Share panel** with the new link, copy button, QR code (when it fits), WhatsApp, email, native share, copy-as-text and `.txt` download.
- **Immutable snapshots:** replying from a link never changes that link; earlier snapshots stay exactly as they were, so branches are explicit.
- **Honest guardrails:** warning past 2.6 KB (chat apps may cut links), hard stop at 8 KB, QR only up to 800 characters, 80 turns maximum.
- **Broken-link page** for truncated or altered links, with a path back to the demo or a new thread.
- **Installable PWA** with offline support (including client-side decoding and replying while offline).
- **No accounts, no cookies, no analytics, no remote fonts.** The only persisted value is your last display name in `localStorage` (plus a transient `sessionStorage` flag so a freshly created link shows its share panel once).

| Landing | Thread with share panel |
| --- | --- |
| ![Landing](docs/screenshots/landing.png) | ![Thread](docs/screenshots/thread-replied.png) |

| Shared thread | Broken link |
| --- | --- |
| ![Thread](docs/screenshots/thread.png) | ![Broken link](docs/screenshots/broken.png) |

<p align="center">
  <img src="docs/screenshots/mobile-landing.png" width="270" alt="Chainnote mobile landing" />
  <img src="docs/screenshots/mobile-thread.png" width="270" alt="Chainnote mobile thread" />
</p>

## Honest limits

Chainnote is deliberately small. These are the edges, up front:

- **Relay, not live chat.** One turn at a time, in order. Two people replying from the same link create two branches; combine them by pasting one turn into the other thread.
- **Links grow.** Hard stop at 8 KB — roughly 15–50 short turns depending on message length. The composer shows the room left and blocks a turn that would exceed the limit.
- **Not encrypted.** Compression is not encryption. Anyone with the link can read the thread and add a turn. Don't put passwords or sensitive data in it.
- **No notifications.** Nobody is pinged when a turn is added; the link is the notification.
- **No editing or deleting turns.** Each snapshot is immutable. Names are labels, not identity — anyone can craft their own link.
- **Generic link previews.** Because the server never sees the thread, it cannot build a custom preview card for a specific link.
- **No merge UI (yet).** Branches are a natural consequence of passing links; merging is manual.

More detail in the FAQ section of the live app.

## Tech stack

- **React 19** + **TypeScript** + **Vite 8**
- **URL codec:** `lz-string` (`compressToEncodedURIComponent`) over a compact `{ v: 1, m: [[author, text, ts], …] }` payload
- **QR codes:** `qrcode` (client-side data URL)
- **PWA:** `vite-plugin-pwa` (Workbox precache, auto-update, manifest + PNG icons)
- **Fonts:** self-hosted variable fonts via `@fontsource-variable` (Bricolage Grotesque, DM Sans)
- **Tests:** Vitest (unit) + Playwright (E2E)
- **Hosting:** Vercel, static output only — no functions, no environment variables, no database

## Quick start

```bash
npm install
npm run dev          # Vite dev server
npm run build        # type-check + production build + PWA → dist/
npm run preview      # serve dist/ on http://127.0.0.1:4173
```

### Tests & checks

```bash
npm test                    # 27 Vitest unit tests (codec, cleaning, limits, format)
npx playwright test         # 7 Playwright E2E tests (flows, limits, mobile, offline)
npm run lint                # oxlint
node scripts/live-check.mjs # smoke test against https://chainnote.vercel.app (or BASE_URL=…)
```

The Playwright suite covers: landing + live demo, starting a thread with validation, copying the link and transcript, downloading the `.txt`, replying (including `Ctrl+Enter`), verifying that old links stay frozen and new links carry all turns across fresh browser contexts, broken links, oversized-thread blocking, long-link warnings, mobile layout with no horizontal overflow, and offline loading/replying via the service worker.

### Deploy

```bash
vercel link --yes --project chainnote
vercel deploy --prod --yes
```

### Regenerate social assets

```bash
node scripts/og.mjs   # writes public/og.png, icon-192.png, icon-512.png, apple-touch-icon.png
```

## How the URL format works

```
https://chainnote.vercel.app/#/t/N4IgLgngDgpiBcIA…
└────────── server sees this ──────────┘└─ never sent to the server ─┘
```

1. A thread is normalised to a compact tuple array: `{ v: 1, m: [["Maya","Hello",1766500000000], …] }`.
2. `encodeThread()` compresses the JSON with LZ-string into a URL-safe string; `buildThreadUrl()` places it after `#/t/`.
3. On load, `decodeThread()` decompresses, checks the payload size limits, parses JSON and rebuilds the thread through `fromCompact()`, which whitelists fields and clamps everything.
4. A reply calls `appendMessage()` on a copy of the thread, re-encodes it, and updates the address bar to the new snapshot. The old URL is never touched.
5. If the new URL would exceed 8 000 characters, the turn is refused with an explanation and the snapshot stays as it was.

Typical sizes: a 1-turn opener URL is ~400–600 characters; the 4-turn demo is ~650 characters; the 8 KB cap lands around 15–50 turns.

### Sanitising untrusted input

Links are user-controlled input. `src/lib/thread.ts` enforces: max 32-character names (control characters stripped, whitespace collapsed), max 1 000-character messages (paragraphs preserved, 3 consecutive newlines max), max 80 turns, timestamps clamped between 2000-01-01 and the current time (future timestamps fall back to now). `decodeThread()` rejects payloads over 12 000 encoded / 200 000 raw characters and ignores malformed entries. React escapes all text; linkified URLs only become anchors for `http(s)://` strings.

## Architecture

```
src/
  App.tsx                 Hash router (#/, #/t/<payload>), broken-link page, demo launcher
  types.ts                Thread, Message, CompactPayload
  lib/
    codec.ts              LZ-string encode/decode, URL helpers, size limits & pressure
    thread.ts             Cleaning, sanitising, create/append, participants, transcript, avatars
    format.ts             Relative time, dates, bytes, pluralisation
    storage.ts            localStorage display name + sessionStorage "fresh link" flag
    clipboard.ts          navigator.clipboard with legacy fallback
    demo.ts               Relatable 4-turn demo thread
  components/
    Landing.tsx           Marketing page + start form + prompt chips
    ThreadView.tsx        Thread header, note cards, composer + live size meter
    SharePanel.tsx        Link, QR, WhatsApp, email, native share, transcript, download
    Avatar.tsx            Deterministic colours + initials from name hash
    Logo.tsx, Icons.tsx
  index.css               Design tokens, landing, thread, share panel, PWA-safe styles
tests/e2e.spec.ts         Playwright end-to-end suite
scripts/                  OG/icons generator, production smoke test, screenshots
docs/research/            Landscape notes (what exists, what Chainnote does differently)
marketing/launch-kit.md   Ready-to-post launch copy and traction plan
```

## Why it is different

“Message in a URL” demos exist, and chat apps obviously store threads on servers. Chainnote’s twist is a **multi-turn, append-only conversation that travels as a series of immutable URL snapshots**, with no backend at all: each reply produces the next link, and the link itself is the entire state. Adjacent tools and alternatives are reviewed in [`docs/research/landscape.md`](docs/research/landscape.md).

## Contributing

Read [`AGENTS.md`](AGENTS.md) for invariants, commands and the definition of done. Launch copy lives in [`marketing/launch-kit.md`](marketing/launch-kit.md).

## License

[MIT](LICENSE)
