import { build } from 'esbuild'

// Preserve the original stable URLs and classic scripts for file:// previews.
export async function asset(entry: string, contentType: string) {
  const result = await build({
    entryPoints: [entry],
    bundle: true,
    write: false,
    minify: true,
    target: 'es2022',
  })
  return new Response(result.outputFiles[0].text, {
    headers: { 'Content-Type': contentType + '; charset=utf-8' },
  })
}
