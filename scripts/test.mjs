import { prepare } from './output.mjs'
await prepare()
await import('./portfolio.test.mjs')
await import('./characterization.test.mjs')
await import('./content.test.mjs')
