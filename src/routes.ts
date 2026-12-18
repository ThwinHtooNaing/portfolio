import { locales, routePath, type Locale } from './i18n/index.ts'
import type { Project } from './content/schema.ts'
export interface Route {
  locale: Locale
  slug: string
  path: string
  project?: Project
}
export const projectPath = (project: Project) => 'projects/' + project.slug
export function routesFor(projects: Project[]): Route[] {
  return locales.flatMap((locale) => {
    function route(slug: string, project?: Project): Route {
      return { locale, slug, path: routePath(locale, slug), project }
    }
    return [
      route(''),
      route('projects'),
      ...projects.map((project) => route(projectPath(project), project)),
    ]
  })
}
export const translated = ({ project, locale }: Route) =>
  !project || Boolean(project.stories[locale])
