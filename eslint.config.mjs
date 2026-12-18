import js from '@eslint/js'
import astro from 'eslint-plugin-astro'
import globals from 'globals'
import ts from 'typescript-eslint'
import { defineConfig } from 'eslint/config'

export default defineConfig(
  {
    ignores: [
      'dist/**',
      'offline/**',
      '.astro/**',
      '.vercel/**',
      '.github/modernize/**',
      'public/**',
    ],
  },
  js.configs.recommended,
  { files: ['**/*.mjs'], languageOptions: { globals: globals.node } },
  { files: ['**/*.ts', '**/*.astro'], extends: ts.configs.recommended },
  ...astro.configs['flat/recommended'],
  { files: ['**/*.astro'], languageOptions: { parserOptions: { parser: ts.parser } } },
  {
    files: ['**/*.astro/*.js', '**/*.astro/*.ts', 'scripts/browser.mjs'],
    languageOptions: { globals: globals.browser },
  },
)
