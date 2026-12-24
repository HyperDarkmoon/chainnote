import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const BASE = process.env.BASE_URL || 'https://chainnote.vercel.app'
const OUT = 'docs/screenshots'
mkdirSync(OUT, { recursive: true })
const assert = (cond, msg) => {
  if (!cond) throw new Error(`ASSERT FAILED: ${msg}`)
  console.log(`ok - ${msg}`)
}

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
await context.grantPermissions(['clipboard-read', 'clipboard-write'])
const page = await context.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(`console: ${m.text()}`)
})

await page.goto(BASE, { waitUntil: 'networkidle' })
await page.waitForTimeout(500)
assert((await page.title()).includes('Chainnote'), 'landing title')
assert(await page.locator('.hero__title').isVisible(), 'hero visible')
await page.screenshot({ path: `${OUT}/landing.png` })

// Demo thread
await page.getByRole('button', { name: 'Open a live thread' }).first().click()
await page.waitForURL(/#\/t\//)
await page.waitForSelector('.note-card')
assert((await page.locator('.note-card').count()) === 4, 'demo has 4 turns')
const demoUrl = page.url()
assert(demoUrl.startsWith(`${BASE}/#/t/`), 'demo URL on production host')
await page.waitForTimeout(600)
await page.screenshot({ path: `${OUT}/thread.png` })

// Reply in the demo and capture the share panel
await page.getByLabel('Your name').fill('Alex')
await page.getByLabel('Your message').fill('Just booked my flight! Adding pastel de nata to the must-do list 🥐')
await page.getByRole('button', { name: /Add my turn/ }).click()
await page.waitForSelector('.share-panel')
await page.waitForTimeout(800)
const repliedUrl = page.url()
assert(repliedUrl !== demoUrl, 'reply creates a new snapshot URL')
assert((await page.locator('.note-card').count()) === 5, 'replied thread has 5 turns')
assert((await page.getByTestId('share-url').inputValue()) === repliedUrl, 'share panel shows new URL')
assert(repliedUrl.startsWith(`${BASE}/#/t/`), 'replied URL on production host')
const qrVisible = await page.getByTestId('share-qr').isVisible().catch(() => false)
assert(qrVisible, 'QR code rendered for the short thread')
await page.locator('.share-wrap').scrollIntoViewIfNeeded()
await page.waitForTimeout(400)
await page.screenshot({ path: `${OUT}/thread-replied.png` })
await page.screenshot({ path: `${OUT}/share-panel.png` })

// Copy link works on production
await page.locator('.share-panel').getByRole('button', { name: 'Copy link' }).click()
await page.waitForTimeout(250)
const copied = await page.evaluate(() => navigator.clipboard.readText())
assert(copied === repliedUrl, 'copy link puts the snapshot URL on the clipboard')

// Fresh guest sees all 5 turns; the older link still shows 4
const guest = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const gp = await guest.newPage()
await gp.goto(repliedUrl, { waitUntil: 'networkidle' })
await gp.waitForSelector('.note-card')
assert((await gp.locator('.note-card').count()) === 5, 'guest opening new link sees 5 turns')
assert((await gp.locator('.thread-intro__meta').innerText()).includes('Alex'), 'guest sees the new author')
await gp.goto(demoUrl, { waitUntil: 'networkidle' })
await gp.waitForSelector('.note-card')
assert((await gp.locator('.note-card').count()) === 4, 'old link still shows 4 turns (frozen snapshot)')
await guest.close()

// Broken link
const brokenCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const bp = await brokenCtx.newPage()
await bp.goto(`${BASE}/#/t/this-is-not-valid`, { waitUntil: 'networkidle' })
assert((await bp.locator('.broken-card h1').innerText()) === 'This link got cut off.', 'broken link screen shown')
await bp.waitForTimeout(300)
await bp.screenshot({ path: `${OUT}/broken.png` })
await brokenCtx.close()

// Mobile
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const mp = await mobile.newPage()
await mp.goto(BASE, { waitUntil: 'networkidle' })
await mp.waitForTimeout(500)
await mp.screenshot({ path: `${OUT}/mobile-landing.png` })
const lOverflow = await mp.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }))
assert(lOverflow.sw <= lOverflow.iw + 1, 'mobile landing has no horizontal overflow')
await mp.goto(demoUrl, { waitUntil: 'networkidle' })
await mp.waitForSelector('.note-card')
await mp.waitForTimeout(500)
await mp.screenshot({ path: `${OUT}/mobile-thread.png` })
const tOverflow = await mp.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }))
assert(tOverflow.sw <= tOverflow.iw + 1, 'mobile thread has no horizontal overflow')
await mobile.close()

// Offline PWA
const offline = await browser.newContext()
const op = await offline.newPage()
await op.goto(BASE, { waitUntil: 'networkidle' })
await op.evaluate(async () => {
  await navigator.serviceWorker.ready
})
await op.reload({ waitUntil: 'networkidle' })
await op.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
await offline.setOffline(true)
await op.reload()
assert(await op.locator('.hero__title').isVisible(), 'landing loads offline from service worker cache')
await op.getByRole('button', { name: 'Open a live thread' }).first().click()
await op.waitForSelector('.note-card')
assert((await op.locator('.note-card').count()) === 4, 'demo thread decodes offline')
await offline.setOffline(false)
await offline.close()

assert(errors.length === 0, `no console/page errors (${errors.join(' | ')})`)
await browser.close()
console.log('LIVE CHECK PASSED')
