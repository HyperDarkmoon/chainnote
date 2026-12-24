import { expect, test, type BrowserContext, type Page } from '@playwright/test'
import { appendMessage, createThread, MAX_MESSAGES } from '../src/lib/thread'
import { buildThreadUrl, MAX_URL_LENGTH } from '../src/lib/codec'

const BASE = 'http://127.0.0.1:4173'

async function desktopContext(browser: import('@playwright/test').Browser): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const page = await context.newPage()
  return { context, page }
}

async function openDemo(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Open a live thread' }).first().click()
  await expect(page).toHaveURL(/#\/t\//)
  await expect(page.locator('.note-card')).toHaveCount(4)
}

function seededSentence(seedStart: number, words: number): string {
  let seed = seedStart >>> 0
  const out: string[] = []
  for (let i = 0; i < words; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0
    out.push(seed.toString(36))
  }
  return out.join(' ')
}

test('landing page and live demo thread', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/Chainnote/)
  await expect(page.locator('.hero__title')).toContainText('Pass the link.')
  await expect(page.locator('.hero__title')).toContainText('Keep the thread.')
  await expect(page.getByLabel('Your name')).toBeVisible()
  await expect(page.getByLabel('First message')).toBeVisible()
  await expect(page.locator('.limits-card li')).toHaveCount(5)
  await expect(page.locator('.faq-item')).toHaveCount(7)

  await openDemo(page)
  await expect(page).toHaveTitle(/Chainnote · 4 turns/)
  const cards = page.locator('.note-card')
  await expect(cards.nth(0)).toContainText('Maya')
  await expect(cards.nth(0)).toContainText('started the chain')
  await expect(cards.nth(1)).toContainText('Jonas')
  await expect(cards.nth(3)).toContainText('Sam')
  await expect(cards.nth(3)).toContainText('pastel de nata')
  await expect(page.locator('.thread-intro h1')).toContainText('Maya started a chain.')
  await expect(page.locator('.appbar__pill')).toContainText('4 turns')
  // Demo should not show the "new link ready" share panel
  await expect(page.locator('.share-panel')).toHaveCount(0)

  // Prompt chips fill the opener
  await page.getByRole('button', { name: 'New thread' }).click()
  await expect(page.locator('.hero__title')).toBeVisible()
  await page.getByRole('button', { name: 'Chain story' }).click()
  await expect(page.getByLabel('First message')).toHaveValue(/Once upon a time/)
})

test('start a thread, copy the link, reply, and keep old snapshots frozen', async ({ browser }) => {
  const { context, page } = await desktopContext(browser)
  await page.goto('/')

  // Validation
  await page.getByRole('button', { name: /Create link & start/ }).click()
  await expect(page.locator('.form-error')).toContainText('Add your name')
  await page.getByLabel('Your name').fill('Maya')
  await page.getByRole('button', { name: /Create link & start/ }).click()
  await expect(page.locator('.form-error')).toContainText('Write a first message')
  await expect(page).not.toHaveURL(/#\/t\//)

  // Create
  await page.getByLabel('First message').fill('Weekend in Lisbon, 12–15 March? Add your must-do and pass it on.')
  await page.getByRole('button', { name: /Create link & start/ }).click()
  await expect(page).toHaveURL(/#\/t\//)
  await expect(page.locator('.note-card')).toHaveCount(1)
  await expect(page.locator('.note-card').first()).toContainText('Maya')
  await expect(page.locator('.note-card').first()).toContainText('Weekend in Lisbon')
  const firstUrl = page.url()
  expect(firstUrl.startsWith(`${BASE}/#/t/`)).toBe(true)
  expect(firstUrl.length).toBeLessThan(1500)

  // Fresh link panel with QR
  const share = page.locator('.share-panel')
  await expect(share).toBeVisible()
  await expect(share).toContainText('New link ready')
  await expect(share).toContainText('Pass it on.')
  await expect(page.getByTestId('share-url')).toHaveValue(firstUrl)
  await expect(page.getByTestId('share-qr')).toBeVisible()
  const waHref = await share.locator('.share-action--wa').getAttribute('href')
  expect(waHref).toContain('https://wa.me/?text=')
  expect(decodeURIComponent(waHref!)).toContain(firstUrl)
  await expect(share.locator('a[href^="mailto:"]')).toHaveCount(1)

  // Copy link
  await share.getByRole('button', { name: 'Copy link' }).click()
  await expect(share.getByRole('button', { name: 'Copied!' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(firstUrl)

  // Copy transcript and download .txt
  await share.getByRole('button', { name: 'Copy as text' }).click()
  await expect(share.getByRole('button', { name: 'Transcript copied!' })).toBeVisible()
  const transcript = await page.evaluate(() => navigator.clipboard.readText())
  expect(transcript).toContain('Chainnote — 1 turn')
  expect(transcript).toContain('[1] Maya')
  expect(transcript).toContain('Add your turn here:')
  expect(transcript).toContain(firstUrl)
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    share.getByRole('button', { name: 'Download .txt' }).click(),
  ])
  expect(download.suggestedFilename()).toBe('chainnote-1-turn.txt')

  // Reply as Jonas (name is prefilled from localStorage as Maya)
  await expect(page.getByLabel('Your name')).toHaveValue('Maya')
  await page.getByLabel('Your name').fill('Jonas')
  await page.getByRole('button', { name: /Add my turn/ }).click()
  await expect(page.locator('.composer-form__error')).toContainText('Write a message')
  await page.getByLabel('Your message').fill('In! Friday night works. I will book the apartment once we are four.')
  await page.getByRole('button', { name: /Add my turn/ }).click()
  await expect(page.locator('.note-card')).toHaveCount(2)
  await expect(page.locator('.note-card').nth(1)).toContainText('Jonas')
  await expect(page.locator('.note-card').nth(1)).toContainText('I will book the apartment')
  await expect(page).toHaveURL(/#\/t\//)
  const secondUrl = page.url()
  expect(secondUrl).not.toBe(firstUrl)
  expect(secondUrl.length).toBeGreaterThan(firstUrl.length)
  await expect(page.locator('.share-panel')).toContainText('New link ready')
  await expect(page.getByTestId('share-url')).toHaveValue(secondUrl)
  await expect(page.getByLabel('Your message')).toHaveValue('')

  // Header shows updated snapshot info, and copies the new link
  await expect(page.locator('.appbar__pill')).toContainText('2 turns')
  await page.locator('.appbar__actions').getByRole('button', { name: /Copy link/ }).click()
  await expect(page.locator('.appbar__actions').getByRole('button', { name: 'Copied!' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(secondUrl)
  await context.close()

  // Fresh guest: the first link is still a one-turn snapshot
  const guest1 = await desktopContext(browser)
  await guest1.page.goto(firstUrl)
  await expect(guest1.page.locator('.note-card')).toHaveCount(1)
  await expect(guest1.page.locator('.note-card').first()).toContainText('Weekend in Lisbon')
  await expect(guest1.page.locator('.share-panel')).toHaveCount(0)
  await guest1.context.close()

  // Another fresh guest: the second link has both turns and can add a third
  const guest2 = await desktopContext(browser)
  const gp = guest2.page
  await gp.goto(secondUrl)
  await expect(gp.locator('.note-card')).toHaveCount(2)
  await expect(gp.locator('.note-card').nth(1)).toContainText('Jonas')
  await gp.getByLabel('Your name').fill('Priya')
  await gp.getByLabel('Your message').fill('Count me in! No laptops after lunch.')
  await gp.getByLabel('Your message').press('Control+Enter')
  await expect(gp.locator('.note-card')).toHaveCount(3)
  await expect(gp.locator('.note-card').nth(2)).toContainText('Priya')
  const thirdUrl = gp.url()
  expect(thirdUrl).not.toBe(secondUrl)
  expect(thirdUrl.length).toBeGreaterThan(secondUrl.length)
  await guest2.context.close()

  // Third snapshot opens in a clean context with all three turns
  const guest3 = await desktopContext(browser)
  await guest3.page.goto(thirdUrl)
  await expect(guest3.page.locator('.note-card')).toHaveCount(3)
  await expect(guest3.page.locator('.thread-intro__meta')).toContainText('Maya, Jonas, Priya')
  await guest3.context.close()
})

test('broken links are explained, and the demo still opens', async ({ page }) => {
  await page.goto('/#/t/this-is-definitely-not-a-valid-payload')
  await expect(page.locator('.broken-card h1')).toHaveText('This link got cut off.')
  await page.getByRole('button', { name: /Open the live demo/ }).click()
  await expect(page.locator('.note-card')).toHaveCount(4)

  await page.goto('/#/t/')
  await expect(page.locator('.broken-card h1')).toHaveText('This link got cut off.')
  await page.getByRole('button', { name: /Start a new thread/ }).click()
  await expect(page.locator('.hero__title')).toContainText('Pass the link.')
})

test('oversized threads are blocked before the link gets too long', async ({ page }) => {
  const now = Date.now()
  let thread = createThread('Maya', seededSentence(101, 180), now - 3_600_000)
  let i = 0
  while (i < MAX_MESSAGES - 1) {
    const candidate = appendMessage(thread, `Person ${i + 1}`, seededSentence(1000 + i * 37, 190), now - (MAX_MESSAGES - i) * 60_000)
    if (buildThreadUrl(candidate, BASE, '/').length > 7750) break
    thread = candidate
    i++
  }
  const url = buildThreadUrl(thread, BASE, '/')
  expect(url.length).toBeLessThanOrEqual(MAX_URL_LENGTH)
  expect(url.length).toBeGreaterThan(6000)

  await page.goto(url)
  await expect(page.locator('.note-card')).toHaveCount(thread.messages.length)
  await page.getByLabel('Your name').fill('Latecomer')
  await page.getByLabel('Your message').fill(seededSentence(99999, 80))
  await expect(page.locator('.sizemeter__hint')).toContainText('Too long for a link')
  await expect(page.getByRole('button', { name: /Add my turn/ })).toBeDisabled()
  // The snapshot URL and message list did not change
  expect(page.url()).toBe(url)
  await expect(page.locator('.note-card')).toHaveCount(thread.messages.length)
})

test('long but valid threads show the long-link warning and still work', async ({ page }) => {
  // A thread whose link is between the warning threshold and the hard limit
  let thread = createThread('Maya', 'Short opener', Date.now() - 600_000)
  let i = 0
  while (i < 40) {
    const candidate = appendMessage(thread, `P${i}`, seededSentence(5000 + i * 13, 70), Date.now() - 500_000 + i * 1000)
    thread = candidate
    if (buildThreadUrl(candidate, BASE, '/').length > 2700) break
    i++
  }
  const url = buildThreadUrl(thread, BASE, '/')
  expect(url.length).toBeGreaterThan(2600)
  expect(url.length).toBeLessThan(6000)

  await page.goto(url)
  await expect(page.locator('.note-card')).toHaveCount(thread.messages.length)
  await page.getByLabel('Your name').fill('Reader')
  await page.getByLabel('Your message').fill('A short reply that still fits.')
  await expect(page.locator('.sizemeter__hint')).toContainText('Getting long')
  await expect(page.getByTestId('share-qr')).toHaveCount(0)
  // The link still under the hard limit is accepted
  const expectedLen = buildThreadUrl(appendMessage(thread, 'Reader', 'A short reply that still fits.', Date.now()), BASE, '/').length
  test.skip(expectedLen > MAX_URL_LENGTH, 'seeded thread too large for this assertion')
  await page.getByRole('button', { name: /Add my turn/ }).click()
  await expect(page.locator('.note-card')).toHaveCount(thread.messages.length + 1)
  await expect(page.locator('.share-panel__warn')).toContainText('Long link')
  await expect(page.locator('.share-qr')).toContainText('too long for a QR code')
})

test('mobile: landing, thread, composer and share panel fit without horizontal overflow', async ({ browser }) => {
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  })
  const page = await mobile.newPage()

  // A crafted 32-char unbroken author name must wrap inside the chip, not overflow the page
  const longAuthor = 'A'.repeat(32)
  const longThread = createThread(longAuthor, 'A very long unbroken display name should wrap on a narrow screen.', Date.now())
  await page.goto(buildThreadUrl(longThread, BASE, '/'))
  await expect(page.locator('.thread-intro__name')).toHaveText(longAuthor)
  const longNameOverflow = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }))
  expect(longNameOverflow.sw).toBeLessThanOrEqual(longNameOverflow.iw + 1)

  await page.goto('/')
  await expect(page.locator('.hero__title')).toContainText('Pass the link.')
  const landingOverflow = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }))
  expect(landingOverflow.sw).toBeLessThanOrEqual(landingOverflow.iw + 1)

  // Start a thread from the mobile form
  await page.locator('#start').scrollIntoViewIfNeeded()
  await page.getByLabel('Your name').fill('Maya')
  await page.getByLabel('First message').fill('Mobile thread opener. Reply below and pass it on!')
  await page.getByRole('button', { name: /Create link & start/ }).click()
  await expect(page.locator('.note-card')).toHaveCount(1)
  await expect(page.locator('.share-panel')).toBeVisible()
  const threadOverflow = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }))
  expect(threadOverflow.sw).toBeLessThanOrEqual(threadOverflow.iw + 1)

  // Reply on mobile
  await page.getByLabel('Your name').fill('Jonas')
  await page.getByLabel('Your message').fill('Replying from a phone.')
  await page.getByRole('button', { name: /Add my turn/ }).click()
  await expect(page.locator('.note-card')).toHaveCount(2)
  const replyOverflow = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }))
  expect(replyOverflow.sw).toBeLessThanOrEqual(replyOverflow.iw + 1)
  await mobile.close()
})

test('works offline after the service worker caches the app', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('.hero__title')).toContainText('Pass the link.')
  // Client-side routing + decoding still work with no connection
  await page.getByRole('button', { name: 'Open a live thread' }).first().click()
  await expect(page.locator('.note-card')).toHaveCount(4)
  await context.setOffline(false)
})
