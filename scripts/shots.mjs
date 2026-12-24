import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173'
mkdirSync('shots', { recursive: true })

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await context.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(`console: ${m.text()}`)
})

await page.goto(BASE, { waitUntil: 'networkidle' })
await page.waitForTimeout(500)
await page.screenshot({ path: 'shots/landing.png' })
await page.screenshot({ path: 'shots/landing-full.png', fullPage: true })

await page.getByRole('button', { name: 'Open a live thread' }).first().click()
await page.waitForURL(/#\/t\//)
await page.waitForSelector('.note-card')
await page.waitForTimeout(700)
await page.screenshot({ path: 'shots/thread.png' })
await page.screenshot({ path: 'shots/thread-full.png', fullPage: true })
const demoUrl = page.url()

// reply and capture the share panel
await page.getByLabel('Your name').fill('Alex')
await page.getByLabel('Your message').fill('Just booked my flight! Adding pastel de nata to the must-do list 🥐')
await page.getByRole('button', { name: /Add my turn/ }).click()
await page.waitForTimeout(900)
await page.screenshot({ path: 'shots/thread-replied.png', fullPage: true })
const repliedUrl = page.url()
console.log('demo url length', demoUrl.length, 'replied url length', repliedUrl.length)

// share panel closeup screenshot
await page.locator('.share-panel').scrollIntoViewIfNeeded()
await page.waitForTimeout(350)
await page.screenshot({ path: 'shots/share-panel.png' })

// broken link
const broken = await context.newPage()
await broken.goto(`${BASE}/#/t/this-is-not-valid`)
await broken.waitForTimeout(400)
await broken.screenshot({ path: 'shots/broken.png' })

// mobile
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const mp = await mobile.newPage()
await mp.goto(BASE, { waitUntil: 'networkidle' })
await mp.waitForTimeout(500)
await mp.screenshot({ path: 'shots/mobile-landing.png' })
await mp.screenshot({ path: 'shots/mobile-landing-full.png', fullPage: true })
await mp.goto(demoUrl, { waitUntil: 'networkidle' })
await mp.waitForTimeout(600)
await mp.screenshot({ path: 'shots/mobile-thread.png' })
await mp.screenshot({ path: 'shots/mobile-thread-full.png', fullPage: true })
const overflow = await mp.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }))
console.log('mobile thread overflow', JSON.stringify(overflow))

console.log('errors:', errors.length ? errors : 'none')
await browser.close()
