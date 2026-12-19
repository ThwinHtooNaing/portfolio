import { chromium } from 'playwright-core'
import { existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { routes } from './output.mjs'
import { dictionary, href, locales } from '../src/i18n/index.ts'
import { tabTitle } from '../src/content/site.ts'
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
    // Simulate a host serving the shared 404 document at the requested URL.
    if (u.pathname.endsWith('/__test-404__/')) return r.fulfill({ path: resolve(dir, '404.html') })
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
    await click('button[data-mode=' + m + ']')
    await page.waitForSelector('html[data-mode=' + m + ']')
    assert.equal(
      await page.locator('button[data-mode=' + m + ']').getAttribute('aria-pressed'),
      'true',
    )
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
  await visible('[data-shot="2"]:focus')
  await page.keyboard.press('ArrowRight')
  await visible('dialog[open] [data-shot="3"][aria-pressed=true]')
  assert.match(await page.locator('dialog[open] .galleryControls strong').innerText(), /^4 \/ 10/)
  await click('dialog[open] .full')
  await page.waitForSelector('.expandedGallery,.gallery:fullscreen')
  await click('dialog[open] .full')
  await page.waitForSelector('.expandedGallery,.gallery:fullscreen', { state: 'detached' })
  await click('dialog[open] .full')
  await page.waitForSelector('.expandedGallery,.gallery:fullscreen')
  await page.keyboard.press('Escape')
  await page.waitForSelector('.expandedGallery,.gallery:fullscreen', { state: 'detached' })
  await visible('dialog.preview[open] .full')
  await page.keyboard.press('Escape')
  await page.waitForSelector('dialog[open]', { state: 'hidden' })
  await visible('#clinic .launch:focus')
  for (const id of ['khine', 'translator']) {
    await click('#' + id + ' .launch')
    await page.waitForSelector('dialog[open] iframe[src]')
    const preview = page.locator('dialog[open]')
    const detail = await page.locator('#' + id + ' .cardCopy a').getAttribute('href')
    assert.equal(
      await preview.locator('a[href$="#case-study"]').getAttribute('href'),
      detail + '#case-study',
    )
    await page.keyboard.press('Escape')
    await page.waitForSelector('dialog iframe[src]', { state: 'detached' })
  }
  await click('#translator .launch')
  await click('dialog[open] a[href$="#case-study"]')
  await page.waitForURL('**/projects/thai-english-translator/#case-study')
  await visible('#case-study:focus')
  await go('/th/projects/unispace/')
  await visible('.notice')
  await visible('[data-story=en]')
  await click('[data-article=ja]')
  await visible('[data-story=ja]')
  assert.equal(await page.locator('.notice').isVisible(), false)
  assert.equal(await page.locator('html').getAttribute('lang'), 'th')
  await click('[data-article=en]')
  await visible('.notice')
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
  const selectedFlow = page.locator('[data-flow="1"][aria-pressed=true]:visible')
  assert.equal(
    await page.locator('.diagram:visible ol').first().getAttribute('aria-label'),
    (await selectedFlow.innerText()).trim(),
  )
  await click('.nextProject')
  await page.waitForURL('**/ja/projects/unispace/')
  const enlarged = await page.addStyleTag({ content: 'html { font-size: 200% !important }' })
  await visible('.mobile summary')
  await click('.mobile summary')
  await visible('.mobile [data-nav=projects]')
  await page.keyboard.press('Escape')
  await visible('.mobile summary:focus')
  await enlarged.evaluate((style) => style.remove())
  await visible('.navlinks [data-nav=projects]')
  await page.setViewportSize({ width: 375, height: 812 })
  await page.setViewportSize({ width: 320, height: 720 })
  await click('.mobile summary')
  assert.equal(await page.locator('.mobile .popup').evaluate((menu) => menu.offsetWidth), 280)
  await visible('.mobile .popup')
  await page.keyboard.press('Escape')
  await page.waitForSelector('.mobile .popup', { state: 'hidden' })
  await visible('.mobile summary:focus')
  await click('.mobile summary')
  await click('.mobile [data-nav=home]')
  await page.waitForURL('**/ja/')
  await page.setViewportSize({ width: 320, height: 256 })
  await go('/projects/movie-ticket/')
  const nextStep = page.locator('[data-next]').first()
  await nextStep.evaluate((button) => {
    button.focus()
    button.scrollIntoView({ block: 'end' })
  })
  await page.keyboard.press('Enter')
  await visible('.seatExample')
  await visible('[data-next]:focus')
  assert.ok(
    await nextStep.evaluate((button) => {
      const box = button.getBoundingClientRect()
      return box.top >= document.querySelector('header').offsetHeight && box.bottom <= innerHeight
    }),
  )
  await page.emulateMedia({ forcedColors: 'active' })
  const selectedNumber = page.locator('[data-step][aria-pressed=true]:visible span').first()
  assert.equal(
    await selectedNumber.evaluate((el) => getComputedStyle(el).textDecorationLine),
    'underline',
  )
  await page.emulateMedia({ forcedColors: 'none' })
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
  await click('summary.theme')
  const pause = page.locator('.sceneMotion input')
  await pause.check()
  await page.keyboard.press('Escape')
  const steamState = () =>
    page
      .locator('.steam path')
      .first()
      .evaluate((el) => getComputedStyle(el).animationPlayState)
  assert.equal(await steamState(), 'paused')
  await click('summary.theme')
  await pause.uncheck()
  await page.keyboard.press('Escape')
  assert.equal(await steamState(), 'running')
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
  for (const locale of locales) {
    await go(href(locale) + '__test-404__/')
    const { notFound } = dictionary(locale).errors
    assert.equal(await page.locator('html').getAttribute('lang'), locale)
    assert.equal(await page.title(), tabTitle(notFound))
    assert.equal(await page.locator('h1').innerText(), notFound)
    assert.equal(await page.locator('main a').getAttribute('href'), href(locale))
  }
  await go('/')
  await page.keyboard.press('Tab')
  await visible('.skip:focus-visible')
  await page.keyboard.press('Enter')
  await page.waitForURL('**/#main')
  await visible('#main:focus')
  await page.keyboard.press('Tab')
  await visible('.hero .primary:focus-visible')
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
  await click('#khine .launch')
  await click('dialog[open] a[href$="#case-study"]')
  await page.waitForURL('**/offline/ja/projects/khine-myanmar/index.html#case-study')
  await visible('#case-study .notice')
  assert.deepEqual(errors, [])
  console.log('Offline navigation and theme passed. No page errors or console warnings.')

  const noScript = await browser.newPage({ javaScriptEnabled: false })
  await noScript.route('**/*', (route) => {
    if (route.request().url().startsWith('file:')) return route.continue()
    return route.fulfill({ body: '' })
  })
  for (const { project, path, locale } of routes) {
    if (!project) continue
    await noScript.goto(pathToFileURL(resolve('offline', path, 'index.html')).href)
    for (const media of project.media ?? []) {
      if (media.type !== 'gallery') continue
      assert.equal(
        await noScript.locator('.gallery noscript a:visible').count(),
        media.shots.length,
      )
      assert.equal(await noScript.locator('.gallery button:visible').count(), 0)
    }
    const text = await noScript.locator('.story:visible .flow').innerText()
    const story = project.stories[locale] ?? project.stories.en
    for (const [name, steps] of story.flows) {
      assert.ok(text.includes(name), name)
      for (const [, description] of steps) assert.ok(text.includes(description), description)
    }
  }
  console.log('All project pages have readable walkthroughs offline with JavaScript disabled.')
} finally {
  await browser.close()
}
