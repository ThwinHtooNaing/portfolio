import { origin } from './src/content/site.ts'
import { defineConfig } from 'astro/config'
export default defineConfig({
  site: origin,
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
})
