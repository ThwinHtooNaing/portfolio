import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { projectSchema } from './content/schema.ts'

export const collections = {
  projects: defineCollection({
    loader: glob({
      pattern: '*.json',
      base: './src/content/projects',
      generateId: ({ entry }) => entry.replace(/\.json$/, ''),
    }),
    schema: projectSchema,
  }),
}
