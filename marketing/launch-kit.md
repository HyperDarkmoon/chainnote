# Chainnote — launch kit & traction plan

**Live URL:** https://chainnote.vercel.app
**Repo:** https://github.com/HyperDarkmoon/chainnote
**One-liner:** A group thread that lives in the URL. One turn at a time. No server, no account, no database — pass the link on.
**Tagline:** Pass the link. Keep the thread.

> **Before posting:** be upfront that this is a **relay** (one turn at a time), links are **compressed, not encrypted**, anyone with the link can read/add a turn, and links are capped at 8 KB. Do not claim encryption, privacy from link recipients, or that it replaces a group chat. Ask subreddit/community moderators before self-promoting. Never invent usage numbers or testimonials.

## Why it can spread

- **Every use is a share:** to get a reply, you must send a link; the recipient lands in the product. Each reply is another link sent back.
- **Show, don’t tell:** a demo thread is one click from the landing page and works without install or signup.
- **HN / Product Hunt / “Internet is beautiful” bait:** it’s a genuinely odd, easy-to-grasp mechanic (“the whole chat is in the URL”).
- **Screenshot-friendly:** bold lime/orange note cards and a live size meter; “Look, 4 turns in 656 characters.”

## Channel links (UTM for Vercel server logs)

| Channel | Link |
| --- | --- |
| Hacker News | `https://chainnote.vercel.app/?utm_source=hn&utm_medium=social` |
| Product Hunt | `https://chainnote.vercel.app/?utm_source=producthunt&utm_medium=launch` |
| X / Twitter | `https://chainnote.vercel.app/?utm_source=x&utm_medium=social` |
| LinkedIn | `https://chainnote.vercel.app/?utm_source=linkedin&utm_medium=social` |
| Reddit | `https://chainnote.vercel.app/?utm_source=reddit&utm_medium=social` |
| Mastodon / Bluesky | `https://chainnote.vercel.app/?utm_source=mastodon&utm_medium=social` |
| Teachers / classrooms | `https://chainnote.vercel.app/?utm_source=education&utm_medium=community` |
| Direct demo thread | `https://chainnote.vercel.app/#/t/…` (open “Open a live thread” and copy the address bar) |

Chainnote has no analytics script. Vercel’s request logs (path + query string; the fragment is never sent) are enough to compare channels.

---

## 1. Hacker News — Show HN

**Title:** Show HN: Chainnote – a group thread that lives entirely in the URL

**Body:**

> I built Chainnote, a small experiment: a multi-turn conversation where the whole thread is compressed into the URL fragment (after the #). No backend, no database, no accounts.
>
> How it works: you write the first turn; Chainnote encodes it with LZ-string into a link. Whoever opens the link sees the thread, adds a turn, and gets a new, longer link containing the whole thread plus their reply. They send that new link back. Old links stay frozen as snapshots of the thread at that moment. It’s a relay/talking-stick rather than live chat.
>
> Because the data is in the fragment, the server never sees it — it only serves the static React app. The trade-off is length: 8 KB hard cap (roughly 15–50 short turns), a warning past 2.6 KB, QR only up to ~2.2 KB, plus 80 turns max. The UI shows a live size meter before you add your turn and blocks it if it won’t fit. Links are compressed, not encrypted; anyone with the link can read and add a turn.
>
> Everything is client-side: React 19 + Vite + TypeScript, lz-string, qrcode, and a PWA service worker so it works offline. Tests: Vitest for codec/sanitising/limits, Playwright for the full flow including fresh browser contexts, oversized threads, mobile fit and offline loading.
>
> Live demo (one click): https://chainnote.vercel.app/?utm_source=hn&utm_medium=social
> Source: https://github.com/HyperDarkmoon/chainnote
>
> Curious what HN thinks: is a URL-native relay useful for anything you do (trip planning, shift hand-offs, chain stories, classroom exit tickets), or is it just a neat hack? What would make it genuinely useful without adding a backend?

**Timing:** post on a weekday morning US time; reply to every comment; don’t cross-post the same day.

---

## 2. Product Hunt

**Name:** Chainnote
**Tagline (≤ 60):** A group thread that lives in the URL. Pass it on.
**Description (≤ 260):** No server, no account. Write a turn, send a link, the next person replies and gets a new link containing the whole thread. Immutable snapshots, live size meter, QR/WhatsApp/email share, offline PWA. Compressed, not encrypted — perfect for small relays, not secrets.

**First comment (maker):**

> Hey Product Hunt 👋
>
> Chainnote started with a stupid question: if a URL can carry a whole image or app, why not a conversation?
>
> Every link is the full thread, compressed after the `#` in the URL. The server serves one static page and never sees your turns. You write the opener → send the link → the next person reads it, adds their turn, and gets a new link to pass back. Old links stay frozen as snapshots.
>
> It’s a talking stick, not live chat: one turn at a time. That’s the trade-off that makes zero infrastructure possible.
>
> Honest limits: links max out at 8 KB (roughly 15–50 turns); the composer has a live size meter and blocks turns that won’t fit. QR stops working past ~2.2 KB (copy still works). It’s compressed, not encrypted, so don’t put secrets in it. No notifications — the link is the notification.
>
> Built with React + Vite + lz-string, tested with Vitest + Playwright, installable as an offline PWA. Free and MIT licensed.
>
> I’d love feedback on: the “relay” idea (would you use it for a trip, a hand-off, a classroom?), link-length UX, and what would make it a keeper. 🙏

**Topics:** Productivity, Privacy, Open Source, Developer Tools, Communication

---

## 3. X / Twitter thread

**1/4**
What if a group chat lived entirely in the URL?
I built Chainnote: write a turn → you get a link → the next person replies → they get a new link with the whole thread inside. No server, no account, no database. https://chainnote.vercel.app/?utm_source=x&utm_medium=social

**2/4**
The whole thread sits after the `#` in the URL (compressed). Browsers never send that part to a server, so the static page decodes it locally. Old links stay frozen as snapshots — every reply is a new link you pass along. Like a talking stick / email thread, not live chat.

**3/4**
The fun part: watching the URL grow.
A 4-turn thread ≈ 650 characters. The composer shows a live size meter and blocks your turn before the link passes 8 KB (~15–50 turns). QR works up to ~2.2 KB, then copy still works. Warning past 2.6 KB for chat apps that cut links.

**4/4**
Honest limits: it’s a relay (one turn at a time; two replies = two branches), compressed not encrypted (don’t send secrets), no notifications. Offline PWA, MIT licensed, no analytics.
Try the live thread 👇
https://chainnote.vercel.app/?utm_source=x&utm_medium=social

---

## 4. LinkedIn

> Most “simple” coordination tools need a room, an account, or a server.
>
> I built **Chainnote** to see how far a link can go on its own: a multi-turn thread compressed into the URL.
>
> 1. Write the first turn — you get a link.
> 2. Send it in WhatsApp, Slack, email, or a QR code.
> 3. They add their turn and get a new link containing the whole thread; pass that back.
>
> Each link is an immutable snapshot. There is no database and no account; the data lives after the `#` in the URL, which browsers never send to the server. It’s a static page, so it also works offline as a PWA.
>
> It’s deliberately a relay, not live chat. Limits are on the landing page: 8 KB max (a live size meter stops you before the edge), 80 turns max, compressed not encrypted, no notifications. Use it for trip planning notes, shift hand-offs, chain stories, book club picks, or quick sign-offs — not for secrets.
>
> Free, open source (MIT), and live at https://chainnote.vercel.app/?utm_source=linkedin&utm_medium=social — curious what use case you’d try it for.

---

## 5. Reddit

**r/InternetIsBeautiful / r/SideProject / r/webdev (read each sub’s self-promo rules first):**

**Title:** A group conversation that lives entirely in the URL — no server, no account

**Body:**

> I built Chainnote: a small, serverless relay thread.
>
> You write the opener, and it compresses the thread into the URL fragment. Send the link to someone; they read it, add their turn, and get a new link with their reply inside to pass back. Earlier links stay frozen as snapshots.
>
> Why the fragment? Browsers never send anything after the `#` to the server, so the host only serves a static app. It’s an offline-capable PWA too.
>
> What makes it interesting (and limited): links grow with each turn. There’s a live size meter, a warning past 2.6 KB, QR up to ~2.2 KB, and a hard stop at 8 KB (roughly 15–50 short turns). It’s a talking-stick relay, not live chat, and it’s compressed rather than encrypted — anyone with the link can read and add to it.
>
> Live demo (one click): https://chainnote.vercel.app/?utm_source=reddit&utm_medium=social
> Source (MIT): https://github.com/HyperDarkmoon/chainnote
>
> Would love to hear whether this is “neat hack” or something you’d actually use — and for what.

---

## 6. Communities & use-case seeding

- **Small-web / privacy / local-first circles** (Mastodon, Bluesky, Hacker News, privacy newsletters): angle is “no database, no accounts, the fragment trick done as a product with real URL-length UX”.
- **Teachers & study groups:** “class exit ticket” / “pass-the-note revision chain” — try in teacher Facebook groups/Discords and university Discord servers (ask permission).
- **Remote teams / async work:** “shift hand-off” and “quick sign-off” prompts — share in remote-work Slacks, Indie Hackers, LinkedIn.
- **Creative writing / book clubs:** “chain story” and “book club pick” prompts — writing communities, NaNoWriMo-style groups, book clubs.
- **Student & dev communities:** a “chain story” competition where each turn has to be ≤ 200 chars so the link fits.

## 7. Content/SEO ideas

- “What fits in a URL? We built a group chat in 8 KB.”
- “How browsers keep the URL fragment private (and why that is not encryption)”
- “Data in the URL: when to use it, when not to”
- A “chain story” showcase page built from a real (public, shared on purpose) thread URL.

## 8. 7-day launch checklist

- [ ] Open a demo thread, post the link (not just the homepage) on X with the thread copy above.
- [ ] Post the Show HN (weekday morning US time); answer every question honestly, especially the “just use a Google Doc/WhatsApp” ones.
- [ ] Post on Product Hunt (Tue/Wed 12:01 am PT) with the maker comment ready.
- [ ] Submit to r/SideProject and r/InternetIsBeautiful (follow rules; use the Reddit copy).
- [ ] Ask teachers in 2–3 communities to try it for a class exit ticket; get feedback.
- [ ] Write one short “how the URL fragment works” blog/README-style post and link the repo.
- [ ] End of week: check Vercel request logs by `utm_source`, list the top 3 confusing things from replies, ship the best fix.

## 9. Metrics to watch honestly

| Signal | Why | Where |
| --- | --- | --- |
| Click-through by `utm_source` | Which channel cares | Vercel request logs |
| Demo → “Create link & start” conversion | Does the concept land? | Qualitative replies + request pattern (hash never visible to server) |
| Number of turns in threads people share publicly | Is the relay used beyond turn 1? | Ask testers / shared links posted publicly |
| Replies/comments quality | Interest vs drive-by | HN/PH/Reddit threads |
| GitHub stars/forks/issues | Open-source pull | GitHub |

Do not claim numbers you cannot verify. No fake testimonials, no vote buying, no unsolicited DMs.

---

### Status of this kit

- Code, tests, production deployment and social card are done and verified (`scripts/live-check.mjs`).
- **Posting to social platforms was not done from this environment** — it needs the owner’s HN/Product Hunt/Reddit/X accounts. Copy above is ready to paste; UTM links are wired; the repo is public.
