import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'
const candidates = [
  process.env.CHROMIUM_PATH,
  process.env.ProgramFiles + '/Google/Chrome/Application/chrome.exe',
  process.env['ProgramFiles(x86)'] + '/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/chromium',
  '/usr/bin/google-chrome',
]
export const browser = await chromium.launch({
  headless: true,
  executablePath: candidates.find(file => file && existsSync(file)),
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
  if (m.type() === 'error') record(m.text().slice(0, 1250), m.location().url)
})
page.on('response', (r) => {
  if (r.status() >= 400) record(r.status(), r.url())
})
page.on('request', (r) => {
  if (r.url().includes('/api/') || (/^https?:/.test(r.url()) && !r.url().startsWith(url)))
    record('Network', r.url())
})
page.setDefaultTimeout(72000)
export const wait = (t) => page.waitForTimeout(t)
await page.goto(url + '?stats')
