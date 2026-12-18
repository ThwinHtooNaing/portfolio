import { loadProjects } from '../content/projects.ts'
import { sitemap } from '../seo.ts'
export async function GET() {
  return new Response(sitemap(await loadProjects()), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  })
}
