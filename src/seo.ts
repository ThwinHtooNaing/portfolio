import { owner, tabTitle, github, linkedin, origin } from './content/site.ts'
import type { Project } from './content/schema.ts'
import { dictionary, localize, defaultLocale, href, locales } from './i18n/index.ts'
import { projectPath, routesFor, translated, type Route } from './routes.ts'
const absolute = (path: string) => origin + path
export function sitemap(projects: Project[]) {
  const urls = routesFor(projects)
    .filter(translated)
    .map(({ locale, slug }) => '<url><loc>' + absolute(href(locale, slug)) + '</loc></url>')
  return (
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.join('') +
    '</urlset>'
  )
}
export function metadata(route: Route, projects: Project[]) {
  const { locale, slug, project } = route
  const t = dictionary(locale)
  const listing = slug === 'projects'
  const canonical = absolute(href(translated(route) ? locale : defaultLocale, slug))
  const alternates: { lang: string; url: string }[] = translated(route)
    ? locales
        .filter((lang) => !project || project.stories[lang])
        .map((lang) => ({ lang, url: absolute(href(lang, slug)) }))
    : []
  if (alternates.length)
    alternates.push({ lang: 'x-default', url: absolute(href(defaultLocale, slug)) })
  const description = project
    ? localize(project.seo?.description ?? project.summaries, locale)
    : listing
      ? t.allIntro(projects.length)
      : t.role + ' ' + t.bio
  const socialTitle = project
    ? project.seo?.title
      ? localize(project.seo.title, locale)
      : project.name
    : listing
      ? t.all
      : t.jobTitle
  const projectTitle =
    project && locale !== defaultLocale ? project.name + ' · ' + t.detail : project?.name
  const title = tabTitle(listing ? t.projects : projectTitle)
  const data = project
    ? {
        '@type': 'SoftwareSourceCode',
        name: project.name,
        description,
        codeRepository: project.repository,
        programmingLanguage: project.programmingLanguage,
        keywords: project.tags,
        url: canonical,
        author: { '@type': 'Person', name: owner },
      }
    : listing
      ? {
          '@type': 'ItemList',
          name: t.all,
          numberOfItems: projects.length,
          itemListElement: projects.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            url: absolute(href(locale, projectPath(item))),
          })),
        }
      : {
          '@type': 'Person',
          name: owner,
          url: origin,
          sameAs: [github, linkedin],
          jobTitle: t.occupation,
        }
  return {
    title,
    canonical,
    alternates,
    description,
    socialTitle: socialTitle + ' | ' + owner,
    shareAlt: t.shareAlt,
    structuredData: JSON.stringify({ '@context': 'https://schema.org', ...data }).replaceAll(
      '<',
      '\\u003c',
    ),
  }
}
