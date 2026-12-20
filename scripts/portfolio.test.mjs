import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { runInNewContext, Script } from 'node:vm'
import { projects, routes, page, readOutput, output } from './output.mjs'
import { locales, localize } from '../src/i18n/index.ts'
import { translated } from '../src/routes.ts'
import { origin, skillSets, techIcons } from '../src/content/site.ts'

const root = new URL('https://preview.invalid/')
const pages = new Map(routes.map((route) => [route.path, page(route)]))

test('the production origin and robots sitemap use the www host directly', () => {
  assert.equal(origin, 'https://www.thwinhtoonaing.me')
  assert.equal(
    readOutput('robots.txt'),
    'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n',
  )
})

test('all public pages have one title, H1 and valid structured data', () => {
  assert.equal(pages.size, locales.length * (projects.length + 2))
  for (const [path, { head, body }] of pages) {
    assert.equal(body.match(/<h1\b/g)?.length, 1, path)
    assert.equal(head.match(/<title>/g)?.length, 1, path)
    assert.match(head, /name="description"/)
    const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
    assert.equal(new Set(ids).size, ids.length, path)
    const blocks = [...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    assert.equal(blocks.length, 1, path)
    const data = JSON.parse(blocks[0][1])
    assert.equal(data['@context'], 'https://schema.org', path)
    assert.ok(data['@type'], path)
    const targets = data.itemListElement ?? [data]
    for (const { url } of targets) assert.equal(new URL(url).origin, origin, path)
    assert.ok(head.includes('property="og:image" content="' + origin + '/share.jpg"'), path)
    for (const m of body.matchAll(/<img [^>]+>/g)) assert.match(m[0], /\balt="/)
  }
})
for (const portable of [false, true])
  test((portable ? 'offline' : 'web') + ' links, icons, gallery, anchors and CV resolve', () => {
    for (const route of routes) {
      const { head, body } = page(route, portable)
      const here = new URL(
        (route.path ? route.path + '/' : '') + (portable ? 'index.html' : ''),
        root,
      )
      for (const m of (head + body).matchAll(/\s(?:href|src)="([^"]+)"/g)) {
        const url = new URL(m[1], here)
        if (url.origin !== root.origin) continue
        const path = url.pathname
          .slice(1)
          .replace(/index\.html$/, '')
          .replace(/\/$/, '')
        // This endpoint is supplied by Vercel, outside the local static output.
        if (path === '_vercel/insights/script.js') {
          assert.equal(portable, false)
          assert.equal(m[0].trim(), 'src="/_vercel/insights/script.js"')
          continue
        }
        if (!pages.has(path)) {
          assert.ok(
            existsSync(
              join(['interactions.js', 'portfolio.css'].includes(path) ? output : 'public', path),
            ),
            route.path + ' → ' + path,
          )
        } else if (url.hash) {
          assert.ok(
            pages.get(path).body.includes('id="' + url.hash.slice(1) + '"'),
            route.path + ' → ' + url,
          )
        }
      }
    }
  })
test('language fallbacks point at English and stay out of the sitemap', () => {
  for (const r of routes) {
    const { head, body } = pages.get(r.path)
    const inMap = readOutput('sitemap.xml').includes(
      '<loc>' + origin + '/' + (r.path ? r.path + '/' : '') + '</loc>',
    )
    assert.equal(inMap, translated(r))
    if (!translated(r)) {
      assert.ok(head.includes('noindex,follow'))
      assert.ok(head.includes('rel="canonical" href="' + origin + '/' + r.slug + '/"'))
      assert.match(body, /data-story="en" lang="en" dir="ltr">/)
    } else assert.ok(head.includes('hreflang="x-default"'))
  }
})
test('published alternates are reciprocal, use production URLs and match the sitemap', () => {
  const published = new Map()
  for (const [path, { head }] of pages) {
    const url = origin + '/' + (path ? path + '/' : '')
    assert.doesNotMatch(head, /localhost|127\.0\.0\.1|\.vercel\.app/i)
    const links = [...head.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)]
    if (head.includes('noindex,follow')) {
      assert.equal(links.length, 0)
      continue
    }
    assert.ok(head.includes('rel="canonical" href="' + url + '"'), path)
    assert.ok(
      links.some(([, , target]) => target === url),
      path,
    )
    assert.equal(
      links.find(([, lang]) => lang === 'x-default')?.[2],
      links.find(([, lang]) => lang === 'en')?.[2],
      path,
    )
    published.set(url, links)
  }
  const entries = [...readOutput('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)]
  assert.deepEqual(entries.map(([, url]) => url).sort(), [...published.keys()].sort())
  for (const [url, links] of published) {
    for (const [, , target] of links) {
      assert.ok(
        published.get(target)?.some(([, , back]) => back === url),
        url + ' → ' + target,
      )
    }
  }
})

test('theme follows OS, respects manual override and handles blocked storage', () => {
  const js = pages.get('').head.match(/<script data-theme-init>([\s\S]*?)<\/script>/)[1]
  for (const [saved, pref, want] of [
    ['system', true, 'dark'],
    ['dark', false, 'dark'],
    ['light', true, 'light'],
    ['bad', false, 'light'],
    [null, true, 'dark'],
  ]) {
    const dataset = {}
    let tint = '#bfbcfc'
    runInNewContext(js, {
      document: {
        documentElement: { dataset },
        querySelector(selector) {
          assert.equal(selector, 'meta[name="theme-color"]')
          return { setAttribute: (_, value) => (tint = value) }
        },
      },
      localStorage: {
        getItem() {
          if (saved === null) throw Error()
          return saved
        },
      },
      matchMedia: () => ({ matches: pref }),
    })
    assert.equal(dataset.theme, want)
    assert.equal(tint, want === 'dark' ? '#141432' : '#bfbcfc')
  }
})
test('all case studies have labeled paths and complete step descriptions', () => {
  for (const p of projects)
    for (const story of Object.values(p.stories)) {
      assert.ok(story.flows.length)
      for (const [name, steps] of story.flows) {
        assert.ok(name && steps.length >= 3)
        for (const [label, desc] of steps) assert.ok(label && desc.length >= 5)
      }
    }
  new Script(readOutput('interactions.js'))
})

test('project neighbors wrap and preserve the selected interface language', () => {
  for (const route of routes.filter((r) => r.slug.startsWith('projects/'))) {
    const index = projects.findIndex((p) => route.slug === 'projects/' + p.slug)
    const { body } = pages.get(route.path)
    for (const [rel, step] of [
      ['prev', -1],
      ['next', 1],
    ]) {
      const target = projects[(index + step + projects.length) % projects.length]
      const prefix = route.locale === 'en' ? '' : route.locale + '/'
      assert.ok(body.includes(`rel="${rel}" href="/${prefix}projects/${target.slug}/"`), route.path)
    }
  }
})

test('cards defer embeds, detail pages provide previews and both retain fallbacks', () => {
  const media = projects.flatMap((p) => p.media ?? [])
  for (const route of routes.filter((r) => !r.slug || r.slug === 'projects')) {
    const { body } = pages.get(route.path)
    assert.doesNotMatch(body, /<iframe[^>]* src=/)
    for (const project of projects) {
      const detail = pages.get(
        (route.locale === 'en' ? '' : route.locale + '/') + 'projects/' + project.slug,
      ).body
      for (const item of project.media ?? []) {
        if (item.type === 'gallery') {
          for (const markup of [body, detail]) {
            // Keep the initial caption spaced like the client-rendered caption.
            assert.match(markup, /<\/bdi>\s+·\s+/, route.path)
            for (const [file, name] of item.shots) {
              assert.ok(markup.includes('src="/assets/' + file + '.webp"'))
              assert.ok(markup.includes('aria-label="' + localize(name, route.locale) + '"'))
            }
          }
        } else {
          assert.ok(body.includes('loading="lazy" data-src="' + item.embed + '"'))
          assert.ok(detail.includes('loading="lazy" src="' + item.embed + '"'))
          for (const markup of [body, detail]) assert.ok(markup.includes('href="' + item.url + '"'))
        }
      }
    }
  }
  const combined = readOutput('media-fixture/index.html')
  assert.equal(combined.match(/<dialog /g)?.length, media.length)
})

test('all current stack labels have local icons and the hero keeps its steam', () => {
  for (const tag of [
    ...skillSets.flatMap((group) => group.items),
    ...projects.flatMap((p) => p.tags),
  ]) {
    assert.ok(existsSync(join('public/assets/tech', techIcons[tag] + '.svg')), tag)
  }
  const home = pages.get('').body
  assert.match(home, /class="steam"/)
  assert.doesNotMatch(home, /class="(wave|pause)"/)
})

test('movie booking is discoverable with localized counts, source metadata and an interactive example', () => {
  const metadata = (head) =>
    JSON.parse(head.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
  for (const locale of locales) {
    const base = locale === 'en' ? '' : locale + '/'
    const path = base + 'projects/movie-ticket'
    const listing = pages.get(base + 'projects')
    const list = metadata(listing.head)
    assert.equal(list.numberOfItems, projects.length)
    assert.equal(list.itemListElement.length, projects.length)
    assert.ok(list.itemListElement.some((item) => item.url === origin + '/' + path + '/'))
    for (const { body } of [pages.get(base.slice(0, -1)), listing]) {
      assert.ok(body.includes('href="/' + path + '/"'))
    }
    const { head, body } = pages.get(path)
    const data = metadata(head)
    assert.equal(data.codeRepository, 'https://github.com/ThwinHtooNaing/movie_ticket')
    assert.equal(data.programmingLanguage, 'JavaScript')
    assert.match(body, /class="architecture"/)
    assert.match(body, /class="seatExample"/)
    assert.match(body, /No payment gateway processes a charge/)
    assert.doesNotMatch(body, /<iframe/)
  }
})

test('primary navigation keeps the locale and separates the archive from featured projects', () => {
  for (const route of routes) {
    const { body } = pages.get(route.path)
    const root = route.locale === 'en' ? '/' : '/' + route.locale + '/'
    const header = body.match(/<header[\s\S]*?<\/header>/)[0]
    const links = [...header.matchAll(/<a href="([^"]+)" data-nav="([^"]+)"/g)].map(
      ([, href, key]) => [key, href],
    )
    const expected = [
      ['home', root],
      ['projects', root + 'projects/'],
      ['about', root + '#about'],
      ['contact', '#contact'],
    ]
    assert.deepEqual(links, [...expected, ...expected], route.path)
    assert.ok(header.includes('class="brand" href="' + root + '"'))
    assert.equal((body.match(/href="#projects"/g) || []).length, route.slug ? 0 : 1)
    assert.doesNotMatch(body, /<(?:section|article) [^>]*class="wrap (?:listing|study)"><a /)
  }
})

test('every locale has the same static avatar icons and the ICO embeds the tab PNGs', () => {
  const notFound = { head: readOutput('404.html').split('</head>')[0] }
  for (const { head } of [...pages.values(), notFound]) {
    assert.doesNotMatch(head, /mark\.svg/)
    const searchIcons = head.match(/<link\b[^>]*href="\/favicon-96x96\.png"[^>]*>/g)
    assert.equal(searchIcons?.length, 1)
    assert.match(searchIcons[0], /rel="icon"/)
    assert.match(searchIcons[0], /type="image\/png"/)
    assert.match(searchIcons[0], /sizes="96x96"/)
    assert.doesNotMatch(searchIcons[0], /data-avatar/)
    assert.match(head, /rel="icon"[^>]*href="\/favicon\.ico"/)
    assert.match(head, /rel="apple-touch-icon"[^>]*href="\/favicon-180x180\.png"/)
    for (const size of [16, 32, 48])
      assert.ok(head.includes('href="/favicon-' + size + 'x' + size + '.png"'))
  }
  for (const [i, size] of [16, 32, 48, 96, 180].entries()) {
    const base = 'public/favicon-' + size + 'x' + size
    const png = readFileSync(base + '.png')
    assert.equal(png.readUInt32BE(16), size)
    assert.equal(png.readUInt32BE(20), size)
    assert.equal(png[25], 6) // RGBA
    if (size === 96 || size === 180) continue
    for (const suffix of ['', '-half', '-closed']) {
      const ico = readFileSync('public/favicon' + suffix + '.ico')
      assert.deepEqual([...ico.subarray(0, 6)], [0, 0, 1, 0, 3, 0])
      const entry = 6 + i * 16,
        offset = ico.readUInt32LE(entry + 12)
      assert.equal(ico[entry], size)
      assert.deepEqual(
        ico.subarray(offset, offset + ico.readUInt32LE(entry + 8)),
        readFileSync(base + suffix + '.png'),
      )
    }
  }
})

test('favicon blinks only during loading and restores the open eyes on completion or cancellation', () => {
  const js = pages.get('').head.match(/<script>\s*([\s\S]*?data-avatar[\s\S]*?)<\/script>/)[1]
  const window = new EventTarget(),
    document = new EventTarget(),
    motion = new EventTarget()
  const open = '../favicon-16x16.png'
  const link = (href) => ({
    href,
    getAttribute() {
      return this.href
    },
    setAttribute(_, value) {
      this.href = value
    },
  })
  const icon = link(open),
    ico = link('../favicon.ico')
  document.querySelectorAll = (selector) => {
    assert.equal(selector, 'link[data-avatar]')
    return [icon, ico]
  }
  window.navigation = new EventTarget()
  window.matchMedia = () => motion
  motion.matches = true
  let next
  runInNewContext(js, {
    window,
    document,
    matchMedia: window.matchMedia,
    location: root,
    URL,
    setTimeout(fn) {
      next = fn
    },
    clearTimeout() {
      next = undefined
    },
  })
  next()
  assert.equal(icon.href, '../favicon-16x16-half.png')
  next()
  assert.equal(icon.href, '../favicon-16x16-closed.png')
  assert.equal(ico.href, '../favicon-closed.ico')
  window.dispatchEvent(new Event('load'))
  assert.equal(icon.href, open)
  assert.equal(ico.href, '../favicon.ico')
  assert.equal(next, undefined)

  const navigate = (sameDocument = false) => {
    const controller = new AbortController()
    const destination = { url: new URL('ja/', root).href, sameDocument }
    window.navigation.dispatchEvent(
      Object.assign(new Event('navigate'), { destination, signal: controller.signal }),
    )
    return controller
  }
  navigate(true)
  assert.equal(next, undefined)
  const pending = navigate()
  next()
  pending.abort()
  assert.equal(icon.href, open)
  assert.equal(next, undefined)
  navigate()
  next()
  motion.matches = false
  motion.dispatchEvent(new Event('change'))
  assert.equal(icon.href, open)
  navigate()
  assert.equal(next, undefined)
})
