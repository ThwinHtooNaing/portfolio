import type { Project } from './schema.ts'

export function orderProjects(entries: Project[]) {
  for (const key of ['id', 'slug', 'anchor'] as const) {
    const seen = new Set<string>()
    for (const item of entries) {
      if (seen.has(item[key])) throw new Error('Duplicate project ' + key + ': ' + item[key])
      seen.add(item[key])
    }
  }
  return entries.toSorted((a, b) => a.order - b.order || a.id.localeCompare(b.id, 'en'))
}
export function featuredProjects(entries: Project[]) {
  return entries.filter((item) => item.featured)
}
export function neighbors(entries: Project[], id: string) {
  const index = entries.findIndex((item) => item.id === id)
  if (index < 0) throw new Error('Unknown project ' + id)
  return {
    prev: entries[(index + entries.length - 1) % entries.length],
    next: entries[(index + 1) % entries.length],
  }
}

export function validateMedia(project: Project, exists: (file: string) => boolean) {
  const files = project.cover === 'clinic' ? ['dashboard.webp'] : []
  for (const media of project.media ?? []) {
    if (media.type === 'gallery') for (const [file] of media.shots) files.push(file + '.webp')
  }
  for (const file of files)
    if (!exists(file)) throw new Error(project.id + ': missing asset ' + file)
}
