import { cpSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { html, prepare, readOutput, routes } from './output.mjs'

await prepare(process.argv.includes('--snapshot'))
const destination = 'offline'
cpSync('public', destination, { recursive: true })
for (const route of routes) {
  const dir = join(destination, route.path)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), html(route, true))
}
for (const file of ['interactions.js', 'portfolio.css', 'robots.txt', 'sitemap.xml'])
  writeFileSync(join(destination, file), readOutput(file))
console.log('Built ' + routes.length + ' local pages. Open offline/index.html.')
