import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { dictionary, href, localize, resolveLocale, locales } from '../src/i18n/index.ts'
import { formatNumber, formatDate, plural } from '../src/i18n/format.ts'
import {
  orderProjects,
  neighbors,
  featuredProjects,
  validateMedia,
} from '../src/content/catalog.ts'
import { metadata, sitemap } from '../src/seo.ts'
import { html, installed, projects, readOutput, routes } from './output.mjs'
import { routesFor } from '../src/routes.ts'
import { origin } from '../src/content/site.ts'

test('unsupported languages, partial translations and formatting', () => {
  for (const unknown of ['not-registered', 'constructor', 'toString', '', undefined]) {
    assert.equal(resolveLocale(unknown), 'en')
    assert.equal(dictionary(unknown).home, 'Home')
    assert.equal(href(unknown, 'projects'), '/projects/')
  }
  assert.equal(localize({ en: 'Study' }, 'th'), 'Study')
  assert.equal(href('ja', 'projects/unispace'), '/ja/projects/unispace/')
  assert.equal(href('th'), '/th/')
  assert.equal(formatNumber('en', 1200), '1,200')
  assert.match(formatDate('ja', new Date('2020-01-02T00:00:00Z')), /2020/)
  assert.equal(plural('en', 1, { one: 'one', other: 'many' }), 'one')
  assert.match(dictionary('ja').headings.problem, /課題/)
  assert.match(dictionary('th').headings.problem, /โจทย์/)
})
test('project identity, ordering, featured selection and wraparound are independent', () => {
  const [a, b, c] = projects
  const reordered = orderProjects([
    { ...a, order: 3, featured: false },
    { ...b, order: 1, featured: true },
    { ...c, order: 2, featured: false },
  ])
  assert.deepEqual(
    reordered.map((p) => p.id),
    [b.id, c.id, a.id],
  )
  assert.deepEqual(
    featuredProjects(reordered).map((p) => p.id),
    [b.id],
  )
  assert.equal(neighbors(reordered, b.id).prev.cover, a.cover)
  assert.equal(neighbors(reordered, a.id).next.id, b.id)
  for (const key of ['id', 'anchor', 'slug'])
    assert.throws(() => orderProjects([a, { ...b, [key]: a[key] }]), /Duplicate/)
  assert.throws(() => neighbors(reordered, 'unknown'), /Unknown project/)
})
test('invalid or missing media and optional project fields', async () => {
  const { id, slug, order, featured, anchor, category, name, tags, summaries, stories } =
    projects[0]
  const minimal = {
    id,
    slug,
    order,
    featured,
    anchor,
    category,
    name,
    tags,
    summaries,
    stories: { en: stories.en },
  }
  validateMedia(minimal, () => false)
  assert.throws(
    () =>
      validateMedia(
        { ...minimal, media: [{ type: 'gallery', shots: [['absent', { en: 'Missing' }]] }] },
        () => false,
      ),
    /absent.webp/,
  )
  if (installed) {
    const { projectSchema } = await import('../src/content/schema.ts')
    assert.deepEqual(projectSchema.parse(minimal), minimal)
    for (const invalid of [
      { stories: {} },
      { summaries: { ja: 'No English' } },
      { slug: '../bad' },
      { media: [{ type: 'gallery', shots: [] }] },
      { repository: 'javascript:alert(1)' },
      { repository: 'http://example.org/project' },
      { repository: 'https://user@example.org/project' },
      { articles: [{ title: 'Example', url: 'not a URL' }] },
      { media: [{ type: 'app', url: 'https://example.com' }] },
    ]) {
      assert.equal(projectSchema.safeParse({ ...minimal, ...invalid }).success, false)
    }
  }
})
test(
  'localized fields accept registered subsets and reject misspelled locales',
  { skip: !installed },
  async () => {
    const { projectSchema } = await import('../src/content/schema.ts')
    const [project] = projects
    const category = { en: 'Category', ja: '分類' }
    assert.deepEqual(projectSchema.parse({ ...project, category }).category, category)
    const typo = { en: 'English', jp: '日本語' }
    for (const patch of [
      { category: typo },
      { summaries: typo },
      { stories: { en: project.stories.en, jp: project.stories.en } },
      { seo: { description: typo } },
      { media: [{ type: 'gallery', shots: [['dashboard', typo]] }] },
    ]) {
      const result = projectSchema.safeParse({ ...project, ...patch })
      assert.equal(result.success, false, Object.keys(patch)[0])
      assert.match(result.error.message, /jp/)
    }
  },
)
test(
  'media destinations are restricted to the approved providers',
  { skip: !installed },
  async () => {
    const { projectSchema } = await import('../src/content/schema.ts')
    const media = projects.flatMap((project) => project.media ?? [])
    const video = media.find((item) => item.type === 'youtube')
    const app = media.find((item) => item.type === 'app')
    const accepts = (item) => projectSchema.safeParse({ ...projects[0], media: [item] }).success
    assert.ok(accepts(video))
    assert.ok(accepts(app))
    for (const item of [
      { ...video, embed: video.embed.replace('https:', 'http:') },
      { ...video, embed: video.embed.replace('.com/', '.com.example.org/') },
      { ...video, embed: video.embed.replace('/embed/', '/watch/') },
      { ...video, embed: app.embed },
      { ...video, url: 'https://example.org/' },
      { ...app, embed: 'https://other.streamlit.app/?embed=true' },
      { ...app, url: 'https://other.streamlit.app/' },
    ]) {
      assert.equal(accepts(item), false)
    }
  },
)
test(
  'Astro SVG optimization applies child, attribute and negation selectors',
  { skip: !installed },
  () => {
    // Exercise the SVG toolchain covered by the scoped security overrides.
    const fromAstro = createRequire(import.meta.resolve('astro'))
    const { optimize } = fromAstro('svgo')
    const svg = `<svg xmlns="http://www.w3.org/2000/svg">
    <style>g > .hit {fill:blue} circle[data-v="1"] {stroke:red} path:not(.hit) {fill:orange}</style>
    <g><circle class="hit" data-v="1" r="30"/><path d="M0 0L1 1"/></g>
  </svg>`
    const { data } = optimize(svg, { plugins: ['inlineStyles'] })
    assert.match(data, /<circle[^>]*style="[^"]*fill:blue/)
    assert.match(data, /<circle[^>]*style="[^"]*stroke:red/)
    assert.match(data, /<path[^>]*style="[^"]*fill:orange/)
  },
)
test('localized text stays inside the JSON-LD data block', () => {
  const route = routes.find((item) => item.project && item.locale === 'ja')
  const description = '説明 </script> & <text>'
  const project = { ...route.project, seo: { description: { en: 'Summary', ja: description } } }
  const { structuredData } = metadata({ ...route, project }, projects)
  assert.doesNotMatch(structuredData, /</)
  assert.equal(JSON.parse(structuredData).description, description)
})
test('structured metadata, localized alternates, offline assets and analytics', () => {
  assert.equal(readOutput('sitemap.xml'), sitemap(projects))
  assert.match(readOutput('404.html'), /name="robots" content="noindex"/)
  for (const route of routes) {
    const meta = metadata(route, projects)
    const source = html(route)
    const portable = html(route, true)
    assert.ok(source.includes('href="' + meta.canonical + '"'))
    assert.ok(source.includes('content="' + meta.shareAlt + '"'))
    assert.equal(source.match(/hreflang=/g)?.length ?? 0, meta.alternates.length)
    for (const lang of locales) {
      const available = !route.project || Boolean(route.project.stories[lang])
      assert.equal(
        meta.alternates.some((link) => link.lang === lang),
        available && meta.alternates.length > 0,
      )
    }
    assert.equal(source.includes('src="/_vercel/insights/script.js"'), true)
    assert.doesNotMatch(portable, /_vercel|@font-face|(?:href|src)="\//)
    const base = new URL((route.path ? route.path + '/' : '') + 'index.html', origin + '/')
    const home = portable.match(/class="brand" href="([^"]+)"/)[1]
    assert.equal(new URL(home, base).pathname, href(route.locale) + 'index.html')
    assert.ok(source.includes('property="og:url" content="' + meta.canonical + '"'))
    assert.ok(meta.canonical.startsWith(origin + '/'))
  }
})

test('adding an English-only project and then a translation updates SEO and navigation', () => {
  const entry = {
    ...projects[0],
    id: 'new-project',
    anchor: 'sample',
    slug: 'new-project',
    order: 1000,
    featured: false,
    stories: { en: projects[0].stories.en },
    summaries: { en: 'Sample description' },
    repository: undefined,
    media: undefined,
    seo: { title: { en: 'Sample title' } },
  }
  const expanded = orderProjects([...projects, entry])
  const generated = routesFor(expanded)
  assert.equal(generated.length, routes.length + locales.length)
  const path = 'ja/projects/new-project'
  const target = generated.find((route) => route.path === path)
  const fallback = metadata(target, expanded)
  assert.equal(fallback.description, 'Sample description')
  assert.equal(fallback.canonical, origin + '/projects/new-project/')
  assert.equal(fallback.alternates.length, 0)
  assert.equal(JSON.parse(fallback.structuredData).codeRepository, undefined)
  assert.equal(sitemap(expanded).includes(path), false)
  assert.equal(neighbors(expanded, entry.id).next.id, projects[0].id)
  const localized = { ...entry, stories: { ...entry.stories, ja: entry.stories.en } }
  const translated = orderProjects([...projects, localized])
  assert.ok(sitemap(translated).includes(path))
  const japanese = metadata({ ...target, project: localized }, translated)
  assert.equal(japanese.canonical, origin + '/' + path + '/')
  assert.deepEqual(
    japanese.alternates.map((link) => link.lang),
    ['en', 'ja', 'x-default'],
  )
})
