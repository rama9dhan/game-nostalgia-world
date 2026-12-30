import { chromium } from 'playwright-core'
import { existsSync, readFileSync } from 'node:fs'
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
// Feed the test browser local audio bytes without a network request. On this
// machine a download manager can otherwise capture even loopback MP3 URLs.
const gameOrigin = new URL(url).origin
if (['localhost','127.0.0.1','[::1]'].includes(new URL(url).hostname)) {
  const audio = new Map()
  for (const name of ['pletokan-bgm','kampung-0','kampung-1','kampung-2']) {
    const source = new URL('../public/audio/' + name + '.mp3', import.meta.url)
    if (existsSync(source)) audio.set('/audio/' + name, readFileSync(source).toString('base64'))
  }
  await page.exposeBinding('readTestTrack', ({frame}, key) => {
    if (new URL(frame.url()).origin !== gameOrigin) throw Error('Unexpected test origin')
    return audio.get(key)
  })
  await page.addInitScript(origin => {
    if (location.origin !== origin) return
    const nativeFetch = window.fetch.bind(window)
    window.fetch = async (input, options) => {
      const asset = new URL(input instanceof Request ? input.url : input, location.href)
      if (asset.origin !== origin || !asset.pathname.startsWith('/audio/')) return nativeFetch(input, options)
      const signal = options?.signal || input?.signal
      signal?.throwIfAborted()
      const data = await window.readTestTrack(asset.pathname.replace(/\.mp3$/, ''))
      signal?.throwIfAborted()
      if (!data) throw Error('Missing local test track: ' + asset.pathname)
      const bytes = Uint8Array.from(atob(data), ch => ch.charCodeAt(0))
      return new Response(bytes, {headers:{'Content-Type':'audio/mpeg','Content-Length':String(bytes.length)}})
    }
  }, gameOrigin)
}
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
  // The only intentional external browsing context is the portfolio iframe.
  if(r.frame()!==page.mainFrame()&&r.frame().parentFrame()===page.mainFrame()&&(r.url().startsWith('https://rama9dhan.vercel.app/')||r.frame().url().startsWith('https://rama9dhan.vercel.app/')))return
  if (r.url().includes('/api/') || (/^https?:/.test(r.url()) && !r.url().startsWith(url)))
    record('Network', r.url())
})
page.setDefaultTimeout(72000)
export const wait = (t) => page.waitForTimeout(t)
await page.goto(url + '?stats')
