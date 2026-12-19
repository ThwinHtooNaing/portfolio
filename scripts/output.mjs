import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { brotliCompressSync, brotliDecompressSync } from 'node:zlib'
import { orderProjects } from '../src/content/catalog.ts'
import { routesFor } from '../src/routes.ts'

const content = 'src/content/projects'
export const projects = orderProjects(
  readdirSync(content)
    .filter((file) => file.endsWith('.json'))
    .map((file) => JSON.parse(readFileSync(join(content, file), 'utf8'))),
)
export const routes = routesFor(projects)
export const output = '.astro/regression-site'
const snapshot = 'scripts/portable-pages.json.br'
export const installed = existsSync('node_modules/astro/package.json')
const resources = [
  'interactions.js',
  'portfolio.css',
  'robots.txt',
  'sitemap.xml',
  '404.html',
  'media-fixture/index.html',
  ...routes.map((route) => join(route.path, 'index.html').replaceAll('\\', '/')),
]

// The original portable preview also works on a fresh checkout without npm install.
// Store just text outputs. Images and the CV always come from public/.
export async function prepare(refresh = false) {
  if (!installed) {
    if (refresh) throw new Error('Install dependencies before refreshing the portable snapshot.')
    console.log(
      'Using the bundled portable snapshot. Install dependencies to render local source edits.',
    )
    const files = JSON.parse(brotliDecompressSync(readFileSync(snapshot)))
    for (const file of resources) {
      const target = join(output, file)
      mkdirSync(join(target, '..'), { recursive: true })
      writeFileSync(target, files[file])
    }
    return
  }
  const { build } = await import('astro')
  await build({
    outDir: output,
    logLevel: 'error',
    integrations: [
      {
        name: 'portfolio-media-fixture',
        hooks: {
          'astro:config:setup': ({ injectRoute }) =>
            injectRoute({
              pattern: '/media-fixture',
              entrypoint: './scripts/fixtures/Media.astro',
            }),
        },
      },
    ],
  })
  if (refresh) {
    const files = Object.fromEntries(resources.map((file) => [file, readOutput(file)]))
    writeFileSync(snapshot, brotliCompressSync(JSON.stringify(files)))
  }
}
export function readOutput(file) {
  return readFileSync(join(output, file), 'utf8')
}
export function html(route, portable = false) {
  const content = readOutput(join(route.path, 'index.html'))
  if (!portable) return content
  const root = route.path ? '../'.repeat(route.path.split('/').length) : './'
  return content
    .replace(/<script[^>]*src="\/_vercel\/insights\/script.js"[^>]*><\/script>/g, '')
    .replace(/<style>\s*@font-face[\s\S]*?<\/style>/g, '')
    .replace(/\b(href|src)="\/(?!\/)([^"#]*)(#[^"]*)?"/g, (_, attr, path, hash = '') => {
      const index = path === '' || path.endsWith('/') ? 'index.html' : ''
      return attr + '="' + root + path + index + hash + '"'
    })
}
export function page(route, portable = false) {
  const source = html(route, portable)
  return {
    head: source.match(/<head>([\s\S]*?)<\/head>/)[1],
    body: source.match(/<body>([\s\S]*?)<\/body>/)[1],
  }
}
