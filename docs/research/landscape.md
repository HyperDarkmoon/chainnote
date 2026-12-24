# Landscape notes — what exists, and where Chainnote sits

Research done in December 2026 while choosing what to build. The browser-extension / productivity space is extremely crowded; many “new” ideas turned out to already have several polished products. These notes record what was checked, what was rejected, and what remains distinctive about Chainnote.

## Categories checked and rejected as too saturated

| Idea | What already exists (examples) |
| --- | --- |
| Tunisian invoice generator (previous project) | FactiPro, Finco, Fatoora.tn, Facterni, Yalla Souk, Facture Tunisie, plus global tools |
| Browsing “Wrapped” / history recap | Browser Wrapped, Chrome History Wrapped, Browser Recap, History Wrap, Ctrl Wrapped, TabStyr |
| Any-element Picture-in-Picture | Picture-in-Picture Anything, PIPElement, anyPiP, PiP Lens, Pop-Upz, PiP Anything, Tab Widgets PiP |
| Clean clipboard / hidden prompt injection | AcePaste, Hidden Text Detector, Prompt Defender, NoAtMark, InjectGuard, foxshield, Markless-GPT |
| PII redaction before AI with re-hydration | Naosuu, Rescriber, PasteGuard, Caviard, Scrub for AI, PiiBlocker, SecurePaste, Redact Before AI |
| Dark-pattern detectors | PatternSleuth, ChoiceSentry, ShadeGuard, DarkGuard AI, Dark Radar, DarkLens, Coldstamp |
| Page-change since last visit / monitoring | Since, What Changed, Zikit, Distill, DiffSpot, WebSentinel, SiteDelta |
| Authoring changelogs for form fields | ChangePreview, InputStash, ChronoDOM, Form History Control |
| Misc automated reading / cloze quizzes | Onhand, TakaQuiz, Blanx, ReadToRecall, PupilBot, DIGIT, Skimr |
| SQL over web tables | sqanything, datajoi, Quarb, Table Insight, Easy Table, DBMate-style tools |
| Fill-in placeholders in code snippets | Fillr, Variable Fill, Starlight codeblocks |
| Fair meeting rotation across time zones | TimeFair, HourBridge, Timemoz, Parallel, ClockAlign, TymKeep, Fairhour |
| Cross-tab content search / command palette | CtrlFind, Deep Tab Search, Omni Search, Vokto, Single Dispatch, TabCmdr, Lumko, Searchery |
| Website reminders / intent notes | Remember Why, RevisitThis.link, ReminderLens, Mind the Tab, Leafovers, Intent Reminder |
| Sticky notes for the web / first-sentence skim / rereading | Many (Leafovers, Mind the Tab, Readima, Liminal Reader, Bionic Reading, WordDrip…) |
| AI citation verification / AI chat archival | RefAnchor, AI FactScan, Serenity/Sereno, SourceCheck, ChatShelf, LLMnesia, AI Chat Vault, ChatEngram, Stash, Be Mimos… |
| Clipboard diff between last two copies | Paste Diff (Flavio Scopes), DiffBoard, many diff checkers |

**Takeaway:** almost any single-purpose utility has been built several times, often recently and with AI-assisted production. A new entry that is only a variation in the same category risks being a clone.

## What exists for “data in the URL”

- **Single-message-in-a-URL pages** are a well-known demo (base64/RLE text in the fragment; Tinfoil’s AI chat snapshot uses the fragment so the server never sees it; various “URL fragments” articles). These encode **one static message or a single exported conversation**, not a thread you keep extending.
- **Live chat / relay / ephemeral chat** (GhostLink, Open WebUI sharing, URLZ Chat, etc.) needs a server or relay and usually accounts or room IDs.
- **Threadsnapp, Replai** turn pasted conversations or chat screenshots into a hosted, readable link — again a server stores the result.
- **URL-based share precautions:** articles about “messages without touching a server” examine single-message base64url fragments and explicitly note that fragments are never sent to the server, while base64 is encoding, not encryption. Chainnote adopts that honest framing: **compressed, not encrypted; anyone with the link can read it.**

## Chainnote’s twist

Chainnote is a **multi-turn, append-only conversation made of immutable URL snapshots**:

1. Every reply produces a **new link** that contains the whole thread so far.
2. Old links stay frozen and valid — each is a snapshot of a moment in the chain.
3. It is a **relay / talking stick** (one turn at a time), not concurrent live chat. That removes the need for a server or merge logic while creating a new social rhythm (like passing a baton or forwarding an email thread).
4. The mechanics are surfaced: a **live size meter** before you add a turn, chat-app warnings, QR limits, hard cap, and a broken-link recovery page. Most “data-in-URL” demos ignore URL length constraints; Chainnote treats them as a first-class product constraint.
5. It works **offline** because it is a static PWA.

## Known adjacent friction (be honest in the launch)

- The thread assumes a **linear conversation**: passing the link around one person at a time. Two people replying to the same link branch; merging is manual.
- **Links grow** and chat apps may truncate long URLs. The 8 KB hard cap allows roughly 15–50 short turns depending on message length.
- **No custom link previews** because the server never sees thread data.
- **No notifications** — the link itself is the hand-off.
- **Not encrypted** — anyone with the link can read and add a turn.

These are stated on the landing page, in the FAQ, in the README and in `AGENTS.md` so they cannot be accidentally optimised away.
