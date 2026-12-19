import { origin } from './src/content/site.ts'
import { defineConfig } from 'astro/config'
export default defineConfig({
  site: origin,
  output: 'static',
  trailingSlash: 'always',
  // Preserve spaces between inline content across Astro 7's JSX whitespace change.
  compressHTML: true,
  devToolbar: { enabled: false },
})
