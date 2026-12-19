import { chromium } from 'playwright-core'
export const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
})
export const url = process.env.URL || 'http://127.0.0.1:4173/'
export const page = await browser.newPage({ viewport: { width: 1080, height: 720 } })
export const errors = []
function record(...args) {
  errors.push(args.join(' '))
  console.log(...args)
}
page.on('pageerror', (e) => record('Error', e.stack?.slice(0, 230)))
page.on('console', (m) => {
  if (m.type() === 'error') record(m.text().slice(0, 180), m.location().url)
})
page.on('response', (r) => {
  if (r.status() >= 400) record(r.status(), r.url())
})
page.on('request', (r) => {
  if (r.url().includes('/api/') || (/^https?:/.test(r.url()) && !r.url().startsWith(url)))
    record('Network', r.url())
})
page.setDefaultTimeout(14500)
export const wait = (t) => page.waitForTimeout(t)
await page.goto(url + '?stats')
