import { en, type Dictionary } from './en.ts'
import { ja } from './ja.ts'
import { th } from './th.ts'

export const defaultLocale = 'en'
export const languages = {
  en: { name: 'English', dir: 'ltr', dictionary: en },
  ja: { name: '日本語', dir: 'ltr', dictionary: ja },
  th: { name: 'ไทย', dir: 'ltr', dictionary: th },
} satisfies Record<string, { name: string; dir: 'ltr' | 'rtl'; dictionary: Partial<Dictionary> }>
export type Locale = keyof typeof languages
export const locales = Object.keys(languages) as Locale[]
export function resolveLocale(input?: string): Locale {
  return locales.find((key) => key === input) ?? defaultLocale
}
export function dictionary(locale?: string): Dictionary {
  const selected: Partial<Dictionary> = languages[resolveLocale(locale)].dictionary
  return {
    ...en,
    ...selected,
    headings: { ...en.headings, ...selected.headings },
    errors: { ...en.errors, ...selected.errors },
  }
}
export type Localized<T> = { en: T } & Partial<Record<Locale, T>>
export function localize<T>(translations: Localized<T>, locale: Locale): T {
  return translations[locale] ?? translations.en
}
export function routePath(language: string, slug = '') {
  const locale = resolveLocale(language)
  return [locale === defaultLocale ? '' : locale, slug].filter(Boolean).join('/')
}
export function href(language: string, slug = '') {
  const path = routePath(language, slug)
  return path ? '/' + path + '/' : '/'
}
