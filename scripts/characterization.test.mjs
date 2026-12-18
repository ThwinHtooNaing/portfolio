import { test } from 'node:test'
import assert from 'node:assert/strict'
import { routes, page, projects } from './output.mjs'
import { locales, dictionary } from '../src/i18n/index.ts'
import { tabTitle } from '../src/content/site.ts'

test('public routes, existing anchors, featured identities and document titles', () => {
  const anchors = ['unispace', 'clinic', 'khine', 'intranet', 'translator', 'movie-ticket']
  for (const locale of locales) {
    const home = page(routes.find((r) => r.locale === locale && !r.slug))
    for (const id of ['main', 'top', 'projects', 'about', 'skills', 'contact', ...anchors])
      assert.ok(home.body.includes('id="' + id + '"'), id)
    for (const id of anchors.slice(0, 3))
      assert.ok(home.body.includes('class="card" id="' + id + '"'))
    assert.match(home.body, /href="[^"]*Thwin-Htoo-Naing-CV.pdf" download/)
    assert.match(home.body, /class="siteHeader overlay"/)
  }
  for (const route of routes) {
    const { head, body } = page(route)
    const project = projects.find((p) => route.slug === 'projects/' + p.slug)
    assert.ok(
      head.includes(
        '<title>' +
          tabTitle(route.slug === 'projects' ? dictionary(route.locale).projects : project?.name) +
          '</title>',
      ),
    )
    assert.match(body, /class="skip" href="#main"/)
    assert.match(body, /class="mobile"/)
    for (const locale of locales) {
      const target = routes.find((r) => r.locale === locale && r.slug === route.slug)
      assert.ok(
        body.includes(
          'href="/' + (target.path ? target.path + '/' : '') + '" data-lang="' + locale + '"',
        ),
      )
    }
    if (project) {
      assert.match(body, /<noscript>/)
      assert.match(body, /aria-live="polite"/)
      assert.equal(body.includes('class="notice"'), !project.stories[route.locale])
    }
  }
})

test('gallery controls and modal fallbacks have accessible labels', () => {
  const { body } = page(routes.find((r) => r.path === 'projects'))
  const clinic = body.match(/<article class="card" id="clinic">([\s\S]*?)<\/article>/)[1]
  assert.equal(clinic.match(/data-shot="/g)?.length, 10)
  assert.match(body, /aria-label="Fullscreen"/)
  assert.match(body, /aria-atomic="true"/)
  assert.match(body, /aria-haspopup="dialog"/)
  assert.match(body, /<form method="dialog">/)
  assert.match(body, /aria-label="Close"/)
})
