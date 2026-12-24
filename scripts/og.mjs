import { chromium } from '@playwright/test'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const out = resolve(here, '..', 'public')

const browser = await chromium.launch()

// 1200×630 social card
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
await page.goto(pathToFileURL(resolve(here, 'og.html')).href)
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(300)
await page.screenshot({ path: resolve(out, 'og.png') })
await page.close()

// PWA icons rendered from the brand mark
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="512" height="512">
  <rect width="40" height="40" rx="11" fill="#191715"/>
  <rect x="6.5" y="15" width="15" height="10" rx="5" stroke="#C9F268" stroke-width="3.4" transform="rotate(-32 14 20)"/>
  <rect x="18.5" y="15" width="15" height="10" rx="5" stroke="#FF5A36" stroke-width="3.4" transform="rotate(-32 26 20)"/>
</svg>`

for (const size of [512, 192, 180]) {
  const p = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 })
  await p.setContent(`<html><body style="margin:0;background:transparent"><div style="width:${size}px;height:${size}px;overflow:hidden">${iconSvg.replace('width="512" height="512"', `width="${size}" height="${size}"`)}</div></body></html>`)
  await p.screenshot({ path: resolve(out, size === 180 ? 'apple-touch-icon.png' : `icon-${size}.png`), omitBackground: true })
  await p.close()
}

await browser.close()
console.log('OG image and icons written to public/')
