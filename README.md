# Thwin Htoo Naing · Portfolio

A static Astro 7 site with English, Japanese and Thai interfaces, interactive case studies and an original animated landscape. The default language is English. The canonical host is [www.thwinhtoonaing.me](https://www.thwinhtoonaing.me/). Vercel redirects the apex domain to this host with HTTP 308.

## Development

Use Node 24.13 or newer. From the project root, run the following commands. In Windows PowerShell use `npm.cmd` if scripts are restricted.

```sh
npm ci
npm run dev
```

| Command                                  | What it does                                                                     |
| ---------------------------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`                            | Start the Astro development server.                                              |
| `npm run build`                          | Write the static site to `dist/`.                                                |
| `npm run preview`                        | Serve the production build locally.                                              |
| `npm run check`                          | Run strict TypeScript and Astro diagnostics.                                     |
| `npm run lint`, `npm run lint:fix`       | Check JavaScript, TypeScript and Astro or apply safe lint fixes.                 |
| `npm run format`, `npm run format:check` | Format the source or check formatting without writes.                            |
| `npm test`                               | Build an isolated site and test the real HTML, content, navigation and scripts.  |
| `npm run validate`                       | Run check, lint, formatting checks, tests and the production build.              |
| `npm run offline`                        | Build a portable copy. Open `offline/index.html`.                                |
| `npm run offline:snapshot`               | Refresh the portable copy and the dependency-free snapshot after changes.        |
| `npm run test:browser`                   | Exercise the current production and offline outputs in locally installed Chrome. |

Run `npm run validate`, `npm run offline` and `npm run test:browser` in order for the full local review. To use Edge in PowerShell set `$env:BROWSER_CHANNEL='msedge'` before the browser command. The browser tests use Playwright Core, intercept analytics and external frames, and save nine full-page captures in `.astro/browser-shots/`. Test real third-party playback separately. Check keyboard focus, mobile navigation, gallery controls, reduced motion and all three appearance choices when changing interactions.

### Portable preview

The portable export uses relative file links, system fonts, classic JavaScript and no analytics. It copies assets from `public/`. With dependencies installed it renders the current sources through Astro. A fresh checkout with Node alone can still run `npm test` and `npm run offline` using `scripts/portable-pages.json.br`, a compressed set of generated text files. That mode checks the saved output and skips checks requiring Zod or SVGO. It cannot compile subsequent template changes. Regenerate the snapshot with dependencies installed before sharing a revised portable build. External players still need a network connection.

## Architecture

| Location                                   | Responsibility                                                                                  |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `src/pages/`, `src/layouts/Document.astro` | Static paths, 404, robots.txt, sitemap, shared document, early theme and favicon.               |
| `src/components/`                          | Typed Astro markup for navigation, hero, cards, media, case studies, walkthroughs and metadata. |
| `src/content.config.ts`, `src/content/`    | Astro collection, Zod schema, project JSON, catalogue rules, profile and technology icons.      |
| `src/i18n/`, `src/routes.ts`, `src/seo.ts` | Dictionaries, locale helpers, stable routes and metadata.                                       |
| `src/ui/`, `src/styles/`                   | SVG geometry, theme tokens, component rules, breakpoints and motion.                            |
| `src/client/`, `src/assets.ts`             | Document-local enhancements and esbuild bundles at the original CSS and JS URLs.                |
| `public/`                                  | Avatar, icons, illustrations, CV, screenshots and sharing image.                                |
| `scripts/`                                 | Tests, portable export, test-only combined media fixture and favicon generator.                 |

Astro renders HTML at build time. Native details, links and dialogs handle standard interactions. The enhanced controls require no framework hydration. Keep all project text in escaped Astro expressions. Only trusted SVG geometry and escaped JSON-LD use raw HTML. The site uses global styles for shared theme changes, cross-component selectors and embedded SVGs.

## Add a project

Copy `src/content/projects/university-intranet.json` to a new kebab-case filename. Change the ID, slug and anchor to unique values. Retain published slugs and anchors when renaming an existing project. Set numeric `order` and boolean `featured`. Lower order comes first, with ties broken by ID. The archive, compact list, neighbors, counts, routes and metadata follow the collection.

A minimal entry can look like this illustrative example.

```json
{
  "id": "sample",
  "slug": "sample",
  "anchor": "sample",
  "order": 70,
  "featured": false,
  "name": "Sample",
  "category": { "en": "Example" },
  "tags": ["Java"],
  "summaries": { "en": "A sample project description." },
  "stories": {
    "en": {
      "title": "Example case study",
      "problem": "Describe the problem.",
      "decision": "Explain the implementation.",
      "check": "Explain how you verified it.",
      "flows": [
        [
          "Example flow",
          [
            ["Input", "Receive the input."],
            ["Process", "Validate the request."],
            ["Output", "Return the result."]
          ]
        ]
      ]
    }
  }
}
```

Use the optional `repository` for a full URL. Other optional keys include `status`, `programmingLanguage`, `cover`, `media`, `articles` and `seo`. The named covers are `files` (default), `clinic`, `shop`, `campus`, `translation` and `cinema`. Artwork is independent of sort order. Use `features`, `architecture` and `relationships` arrays of label and explanation pairs for technical notes. Each flow has at least three labeled steps. The third step field can be `"seats"` for the existing seat example. The structured fields keep localized diagrams and interactive steps together.

### Technology, media and related reading

- Place a licensed SVG in `public/assets/tech/`, record the source in `SOURCES.txt` and update `techIcons` in `src/content/site.ts`. Use its display name in project tags or a skill group. The same module holds profile and contact links.
- For a gallery, put the WebP files in `public/assets/` and set `media` to an array such as `[{"type":"gallery","shots":[["dashboard",{"en":"Admin dashboard","ja":"管理画面"}]]}]`. Use filenames without extensions. The build rejects missing images.
- Use HTTPS links without embedded credentials. For a video use `{"type":"youtube","url":"https://youtu.be/VIDEO_ID","embed":"https://www.youtube-nocookie.com/embed/VIDEO_ID"}`. For the existing Streamlit integration use `type: "app"` with the public URL and embed URL. Review additional apps individually in `src/content/schema.ts`. Cards load a player only after activation. Detail pages use lazy frames. Always test direct links as well.
- For published developer articles add `"articles": [{"title":"Article title","url":"https://example.org/article"}]`. Only include real published links. No blog service is needed.

## Add an interface language or translate a case study

1. Copy a dictionary in `src/i18n/` and check its keys against `Dictionary`. Register the new import in `languages` in `src/i18n/index.ts` with its native name and direction. For example, a future Myanmar entry would be `my: { name: 'မြန်မာ', dir: 'ltr', dictionary: my }`. Leave the English default unprefixed.
2. Use `dictionary(locale)`, `localize(values, locale)` and `href(locale, 'projects/sample')` rather than assembling links. Use the Intl helpers in `format.ts` for dates, numbers and plurals. Review font coverage, line heights, logical alignment, long labels and mobile widths in `src/styles/`.
3. Translate the project’s `category`, `summaries` and gallery captions. Add a complete `stories.ja` or other locale only when that article is ready. The UI stays in its selected language if the article falls back to English. A saved language changes the order of choices without redirecting shared URLs.
4. Run validation and review translated copy. The page URL determines the interface. The article switch only changes the displayed story.

## Appearance and motion

Edit the light values and dark overrides in `src/styles/tokens.css`. Check the early theme decision in `Document.astro` and the runtime handling in `src/client/preferences.ts` if adding a preference. The transition curves and animation timings are in `motion.css`. Narrow layouts and language-specific typography are in `responsive.css`. The SVG uses one 1440 × 620 coordinate system. Change scenery in `src/ui/landscape.ts`, character and steam in `developer.ts` and covers in `art.ts`. Pointer effects are in `src/client/hero.ts`.

Run `node scripts/favicons.mjs` to regenerate the supplied avatar’s icons. The eye mask is specific to that source image. Inspect 16px and 32px before changing it. The inline favicon component resets on load, cancellation, visibility and motion changes. Native browser loading indicators can obscure it.

## SEO and deployment

Set the production `origin` in `src/content/site.ts` without a trailing slash. Astro uses it for the `site` setting. Canonical and alternate links, Open Graph URLs, the sharing image, structured data, the sitemap and the generated `robots.txt` all use the same value.

`src/seo.ts` builds page metadata, structured data and the sitemap from the same catalogue. Use localized `seo.title` for the social title and `seo.description` to override the summary. Browser titles use `tabTitle`. Missing article translations point to English, carry noindex and stay out of the sitemap. Only published translations receive alternate links and x-default.

For an authorized deployment, use Vercel’s Astro preset with Node 24, `npm ci`, `npm run build` and `dist/` as the output. Keep development dependencies installed during the build. The production HTML references Vercel Insights. Check the preview deployment’s localized routes, custom 404, analytics endpoint, sitemap, external embeds and downloads before publishing. Keep work on the feature branch and merge only after approval.

Before release, confirm that the canonical host serves the site directly, the secondary host redirects to it and slashless page URLs redirect to the matching trailing-slash URLs. Check the resolved Node version in the build log because the package engine range also permits newer majors.

See the [original migration record](docs/audit.md), [production readiness audit](docs/production-readiness-audit.md) and [Astro 7 migration](docs/astro-7-migration.md) for test results, dependency overrides, release checks and rollback steps.
