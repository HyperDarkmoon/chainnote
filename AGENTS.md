# AGENTS.md — working on Chainnote

Chainnote is a **serverless, URL-native group thread**. One person writes, sends a link, the next replies — the whole conversation is compressed into the URL fragment (`#/t/<payload>`). No backend, no accounts, no database. Live at **https://chainnote.vercel.app**.

This file is the contract for anyone (human or AI) contributing.

## Commands

```bash
npm install
npm run dev                       # Vite dev server
npm run build                     # tsc -b && vite build (+ PWA service worker)
npm run preview                   # serve dist/ on http://127.0.0.1:4173
npm test                          # Vitest unit tests (27)
npx playwright test               # Playwright E2E tests (7)
npm run lint                      # oxlint
node scripts/live-check.mjs       # production smoke test + docs screenshots
node scripts/og.mjs               # regenerate public/og.png + PWA icons
vercel deploy --prod --yes        # deploy (project linked as chainnote)
```

Run `npm run build`, `npm test`, `npx playwright test` and `node scripts/live-check.mjs` after behavioural changes. Deploy before the live check so docs/screenshots refresh from production.

## Non-negotiable invariants

1. **The thread lives only in the URL fragment, client-side.** Never send message data, names or payloads to a server or put them in the query string or path. No backend, no analytics, no trackers, no remote fonts/scripts, no cookies. `localStorage` stores only the last display name; `sessionStorage` stores only a transient "fresh link" flag.
2. **Privacy copy must stay exact.** The fragment is never sent to the server, but the link is **compressed, not encrypted** — anyone with the link can read and add a turn; the chat app carrying the link sees it; generic link previews are a consequence of the server not seeing the thread. Never claim end-to-end encryption or "private" without these caveats.
3. **Immutable snapshots, append-only.** A reply never mutates the current link's content. `appendMessage()` returns a new thread; the UI updates the hash to the new payload and the old URL continues to decode to the old snapshot. Never add editing/deleting of existing turns.
4. **Sanitise all untrusted input.** Every payload is attacker-controlled. `fromCompact()` must whitelist fields and clamp: name ≤ 32 chars (controls stripped, whitespace collapsed), text ≤ 1000 chars (paragraphs preserved, max 3 consecutive newlines), ≤ 80 turns, timestamps clamped to 2000-01-01 … now (future stamps fall back to now). `decodeThread()` rejects encoded strings > 12 000 chars and raw JSON > 200 000 chars (a valid link is capped at 8 000 chars; low bounds also limit LZ decompression work). React escapes text; only `http(s)://` substrings become links, with `target="_blank" rel="noopener noreferrer"`.
5. **Size guardrails.** `MAX_URL_LENGTH = 8000` (hard block), `WARN_URL_LENGTH = 2600` (chat-app warning), `QR_URL_LIMIT = 800` (higher-density QR codes become unreliable). The composer computes the projected next URL and disables submission when it would exceed the hard limit; `SharePanel` never renders a QR above the limit and renders it at 480 px natural / 200 CSS px with generous margins. Do not bypass these to "just let it work".
6. **Relay semantics, not live chat.** One turn at a time, linear by design. Two replies from the same link create two branches; do not silently merge or reorder turns. The UI must be explicit that a reply produces a new link to pass on.
7. **No dark patterns or fake urgency.** No invented testimonials, user counts, "encrypted" badges, or "your data is safe" claims. Honest limits stay on the landing page.
8. **Offline & static.** PWA precache includes all assets; `npm run build` must not add runtime network calls. The offline E2E test must keep passing.
9. **Accessibility basics.** Icon-only buttons carry `aria-label` (e.g., mobile "New thread"), form fields are labelled, the displayed link input is read-only and labelled, errors use `role="alert"`, focus styles use the orange outline, colour is never the only carrier of meaning (size meter also has text). Keep tap targets ≥ 36px.
10. **Mobile-first.** No horizontal overflow at 390×844 on landing, thread, composer or share panel. The landing header keeps only logo + primary CTA on small screens.

## Gotchas

- **`lz-string` CJS interop:** `src/lib/codec.ts` resolves the module as `.default ?? namespace` so Vite, Vitest and Playwright's TS loader all work. Do not "simplify" this back to direct namespace access — Playwright's Node runner will break.
- **Hash routing:** routes are `#/` (landing), `#/t/<payload>`, anything else → landing; `/t/` with a bad payload → broken-link screen. Use `window.location.hash = ...` to navigate; `hashchange` drives `App`.
- **Sticky appbar:** full-page screenshots may show it mid-page; that is a capture artefact.
- **`markFresh()` / `peekFresh()` / `clearFresh()`:** sessionStorage flag that tells the next `ThreadView` mount to show the "New link ready" share panel and scroll to it. `ThreadView` peeks during initial state and clears in a `useEffect` after commit, so React StrictMode's double-invoked initializers cannot swallow it. Do not clear it before the new view mounts.
- **Demo timestamps:** `makeDemoThread(now)` builds a fresh-looking demo relative to `Date.now()`; keep it deterministic when passed a fixed `now`.
- **UTF-8 & emoji:** tests cover Arabic, Chinese, emoji and paragraphs; keep `cleanText` from stripping newlines or variation selectors.

## Design system

Playful neo-brutalist editorial: cream paper (`--paper #f3ecdf`), near-black ink (`#191715`), orange (`#ff5a36`), lime (`#c9f268`), pastel accents (butter, lilac, sky, peach, pink). Thick 2px ink borders, hard offset shadows (`--shadow-sm`, `--shadow-lg`), rounded 14–26px, pill tags. Display font **Bricolage Grotesque Variable**, body **DM Sans Variable**, both self-hosted via `@fontsource-variable`. Buttons: `.btn` with `--primary` (orange), `--ghost`, `--ink`, `--lime`, `--outline-light`, sizes `--sm`, `--lg`. Inputs: `.input`, `.field`. Note cards: `.note-card` with six pastel tone modifiers. Breakpoints: 1060 / 940 / 760 / 600 / 380 px.

## Repository map

```
src/App.tsx                  routing, broken link, demo launcher
src/components/              Landing, ThreadView, SharePanel, Avatar, Logo, Icons
src/lib/codec.ts             URL codec + limits
src/lib/thread.ts            cleaning, sanitising, create/append, participants, transcript, hash
src/lib/format.ts            relative time, bytes, dates
src/lib/storage.ts           name + fresh flag
src/lib/clipboard.ts         copy helper
src/lib/demo.ts              demo thread
src/index.css                all styling
tests/e2e.spec.ts            Playwright flows
scripts/og.mjs + og.html     social card + icons
scripts/live-check.mjs       production smoke test + screenshots
docs/research/landscape.md   alternatives & why this is different
marketing/launch-kit.md      launch copy & traction plan
```

## Agent orchestration

- **Research subagents** returned market scans and novelty checks; findings were distilled into `docs/research/landscape.md` (no files edited by them).
- **Review subagent** (read-only) audits codec/sanitising, append-only guarantees, a11y and privacy wording before release. Parent triages and fixes.
- **QA subagent** runs `npm test`, `npm run build`, `npx playwright test` and the live smoke check, reporting failures with reproduction steps. It cannot edit.
- **Parent** implements, deploys, runs `scripts/live-check.mjs` against production and refreshes docs/screenshots. Avoid concurrent edits to the same files; research/copy can run in parallel with implementation.

## Definition of done

- [ ] `npm run build` passes (TypeScript + Vite + PWA).
- [ ] `npm test` passes; codec/sanitising/limit changes have unit tests.
- [ ] `npx playwright test` passes; new flows covered.
- [ ] No payload data leaves the fragment; privacy copy in landing/FAQ/README/marketing still accurate.
- [ ] Mobile 390px has no horizontal overflow; long-link and oversized states verified.
- [ ] `vercel deploy --prod --yes` + `node scripts/live-check.mjs` green; screenshots refreshed.
- [ ] README / AGENTS / launch kit updated when limits, URLs or positioning change.
