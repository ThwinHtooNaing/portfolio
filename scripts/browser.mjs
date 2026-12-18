import { chromium } from 'playwright-core'
import { existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const dir = 'dist'
const output = '.astro/browser-shots'
mkdirSync(output, { recursive: true })
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  headless: true,
})
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', colorScheme: 'light' })
  page.setDefaultTimeout(3500)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) errors.push(m.text())
  })
  // Never submit analytics or make the test depend on an external streaming service.
  await page.route('**/*', (r) => {
    const u = new URL(r.request().url())
    if (u.protocol === 'file:') return r.continue()
    if (u.origin !== 'http://localhost' || u.pathname.startsWith('/_vercel'))
      return r.fulfill({ body: '', contentType: 'text/javascript' })
    const path = resolve(dir, '.' + u.pathname + (u.pathname.endsWith('/') ? 'index.html' : ''))
    if (!existsSync(path)) {
      errors.push(path)
      return r.fulfill({ status: 404 })
    }
    return r.fulfill({ path })
  })
  const go = async (path) => {
    await page.goto('http://localhost' + path)
    await page.evaluate(() => document.fonts.ready)
  }
  const click = (selector) => page.locator(selector).first().click()
  const visible = async (s) => assert.ok(await page.locator(s).first().isVisible(), s)
  const theme = async (m) => {
    await click('summary.theme')
    await click('[data-mode=' + m + ']')
    await page.waitForSelector('html[data-mode=' + m + ']')
  }
  for (const [width, height, path, mode] of [
    [1440, 900, '/', 'light'],
    [1440, 900, '/', 'dark'],
    [390, 844, '/', 'dark'],
    [390, 844, '/th/', 'light'],
    [820, 1000, '/ja/', 'dark'],
    [1280, 900, '/ja/projects/', 'light'],
    [390, 844, '/projects/city-star/', 'dark'],
    [1280, 900, '/th/projects/movie-ticket/', 'light'],
    [1280, 900, '/ja/projects/unispace/', 'dark'],
  ]) {
    await page.setViewportSize({ width, height })
    await go(path)
    await theme(mode)
    await page.mouse.move(0, 0)
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(
        [...document.images]
          .filter((i) => i.offsetWidth)
          .map((i) => {
            i.loading = 'eager'
            return i.decode()
          }),
      )
    })
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
    )
    await page.screenshot({
      path: output + '/' + width + path.replaceAll('/', '-') + mode + '.png',
      fullPage: true,
      animations: 'disabled',
    })
  }
  console.log('9 screenshots')
  await go('/')
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark')
  await theme('system')
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.waitForSelector('html[data-theme=dark]')
  await page.emulateMedia({ colorScheme: 'light' })
  await page.waitForSelector('html[data-theme=light]')
  await click('.hero .primary')
  await page.waitForSelector('header.scrolled')
  await click('.navlinks [data-nav=about]')
  await page.waitForURL('**/#about')
  await click('.navlinks [data-nav=contact]')
  await page.waitForURL('**/#contact')
  await click('.brand')
  await page.waitForSelector('header:not(.scrolled)')
  await click('.navlinks [data-nav=projects]')
  await page.waitForURL('**/projects/')
  await click('#clinic .launch')
  await visible('dialog[open]')
  await click('dialog[open] [data-shot="2"]')
  await page.keyboard.press('ArrowRight')
  await visible('dialog[open] [data-shot="3"][aria-pressed=true]')
  await click('dialog[open] .full')
  await page.waitForSelector('.expandedGallery,.gallery:fullscreen')
  await click('dialog[open] .full')
  await page.keyboard.press('Escape')
  await page.waitForSelector('dialog[open]', { state: 'hidden' })
  for (const id of ['khine', 'translator']) {
    await click('#' + id + ' .launch')
    await page.waitForSelector('dialog[open] iframe[src]')
    await page.keyboard.press('Escape')
    await page.waitForSelector('dialog iframe[src]', { state: 'detached' })
  }
  await go('/th/projects/unispace/')
  await visible('.notice')
  await visible('[data-story=en]')
  await click('[data-article=ja]')
  await visible('[data-story=ja]')
  await click('summary:has(.globe)')
  await click('a[data-lang=ja]')
  await page.waitForURL('**/ja/projects/unispace/')
  assert.equal(await page.evaluate(() => localStorage.getItem('portfolio-language')), 'ja')
  await click('[rel=prev].prevProject')
  await page.waitForURL('**/ja/projects/movie-ticket/')
  await click('[data-next]')
  await visible('.seatExample')
  await click('.seatExample label:first-of-type')
  assert.equal(await page.locator('.seatExample input').first().isChecked(), true)
  await click('[data-flow="1"]')
  await visible('.diagram:not([hidden])')
  await click('.nextProject')
  await page.waitForURL('**/ja/projects/unispace/')
  await page.setViewportSize({ width: 375, height: 812 })
  await page.setViewportSize({ width: 320, height: 720 })
  await click('.mobile summary')
  assert.equal(await page.locator('.mobile .popup').evaluate((menu) => menu.offsetWidth), 280)
  await visible('.mobile .popup')
  await page.keyboard.press('Escape')
  await page.waitForSelector('.mobile .popup', { state: 'hidden' })
  await click('.mobile summary')
  await click('.mobile [data-nav=home]')
  await page.waitForURL('**/ja/')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1366, height: 800 })
  await go('/')
  await page.mouse.move(710, 345)
  await page.waitForSelector('.hero[style*="--tilt"]')
  assert.equal(
    await page
      .locator('.steam path')
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
    'steam',
  )
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(
    await page
      .locator('.steam path')
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
    'none',
  )
  await go('/404.html')
  await visible('main h1')
  await go('/')
  await page.keyboard.press('Tab')
  await visible('.skip:focus-visible')
  await page.keyboard.press('Enter')
  await page.waitForURL('**/#main')
  await go('/projects/city-star/')
  await page.evaluate(() =>
    Object.defineProperty(document, 'fullscreenEnabled', { value: false, configurable: true }),
  )
  await click('.full')
  await visible('.expandedGallery[open]')
  await page.keyboard.press('Escape')
  await page.waitForSelector('.expandedGallery', { state: 'detached' })
  await visible('.full:focus')
  console.log('Navigation, preferences, keyboard, previews, diagrams and motion passed')
  await page.goto(pathToFileURL(resolve('offline/ja/projects/index.html')).href)
  await click('.mobile summary:visible, .navlinks [data-nav=home]:visible')
  await page.waitForURL('**/offline/ja/index.html')
  await theme('dark')
  assert.deepEqual(errors, [])
  console.log('Offline navigation and theme passed. No page errors or console warnings.')
} finally {
  await browser.close()
}
