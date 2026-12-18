import { getCollection } from 'astro:content'
import { existsSync } from 'node:fs'
import { orderProjects, validateMedia } from './catalog.ts'
export async function loadProjects() {
  const entries = await getCollection('projects')
  const projects = orderProjects(entries.map((entry) => entry.data))
  for (const project of projects)
    validateMedia(project, (file) => existsSync('public/assets/' + file))
  return projects
}
