import { z } from 'astro/zod'
import { locales } from '../i18n/index.ts'

const text = z.string().trim().min(1)
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const link = z.url({ protocol: /^https$/, abort: true }).refine((value) => {
  const { username, password } = new URL(value)
  return !username && !password
}, 'Public links must not contain credentials')
// Streamlit subdomains are independently controlled. Approve each app explicitly.
const translator = 'https://bayesian-stastictical-thwin.streamlit.app/'
const notes = z.array(z.tuple([text, text])).min(1)
const step = z.tuple([text, text.min(5), z.literal('seats').optional()])
const story = z.strictObject({
  title: text,
  problem: text,
  decision: text,
  check: text,
  features: notes.optional(),
  architecture: notes.optional(),
  relationships: notes.optional(),
  challenges: z.array(text).min(1).optional(),
  flows: z.array(z.tuple([text, z.array(step).min(3)])).min(1),
})
function localized<T extends z.ZodType>(value: T) {
  // Zod reconciles unknown keys across an intersection. A stripping object here
  // would silently discard typos that the locale record also rejects.
  return z.intersection(z.strictObject({ en: value }), z.partialRecord(z.enum(locales), value))
}
const media = z.discriminatedUnion('type', [
  z.strictObject({
    type: z.literal('youtube'),
    url: link.regex(
      /^https:\/\/(?:youtu\.be\/|(?:www\.)?youtube\.com\/watch\?v=)[\w-]+(?:[?&#].*)?$/,
    ),
    embed: link.regex(/^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]+(?:\?.*)?$/),
  }),
  z.strictObject({
    type: z.literal('app'),
    url: z.literal(translator),
    embed: z.literal(translator + '?embed=true'),
  }),
  z.strictObject({
    type: z.literal('gallery'),
    shots: z.array(z.tuple([slug, localized(text)])).min(1),
  }),
])
export const projectSchema = z.strictObject({
  id: slug,
  slug,
  anchor: slug,
  order: z.number().int().nonnegative(),
  featured: z.boolean(),
  name: text,
  category: localized(text),
  status: text.optional(),
  cover: z.enum(['files', 'clinic', 'shop', 'campus', 'translation', 'cinema']).optional(),
  repository: link.optional(),
  programmingLanguage: text.optional(),
  tags: z.array(text),
  media: z.array(media).optional(),
  summaries: localized(text),
  stories: localized(story),
  articles: z.array(z.strictObject({ title: text, url: link })).optional(),
  seo: z
    .strictObject({ title: localized(text).optional(), description: localized(text).optional() })
    .optional(),
})
export type Project = z.infer<typeof projectSchema>
export type Story = z.infer<typeof story>
export type ProjectMedia = z.infer<typeof media>
