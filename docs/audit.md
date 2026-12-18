# Portfolio audit and regression record

## Starting point

On feature/portfolio-v2 the working tree already contained uncommitted content, art, interactions, CSS, favicon assets, tests, lockfile and documentation. The baseline included these edits. Node 24.13.0, Astro 6.4.8, Plus Jakarta Sans Variable 5.3.1. All 13 tests, the 25-page build and the 24-page portable export passed. Chrome reported duplicate iframe fullscreen permissions. No baseline test failed.

## Behavior to preserve

- English root, Japanese and Thai prefixes, trailing slashes, home and archive, six project routes per language, 404, robots and sitemap. Keep all page titles, canonical and alternate links, social cards, Person, ItemList and SoftwareSourceCode data, noindex on untranslated stories and production-only Vercel analytics.
- Skip link, sticky and blurred header, active section tracking, brand scroll reset, Home, Projects, About, Contact and View projects anchors, language and appearance popups, mobile menu, Escape and outside dismissal, cyclic project neighbors, back to top, CV, GitHub and LinkedIn.
- System, light and dark appearance with early initialization, saved choices, OS changes and storage failure handling. Language links retain page identity. Saved language is offered first. English fallback notices and article selectors are independent of the UI language.
- Responsive scene, seeded stars and trees, day/night crossfade, fireflies, sky, packet, pointer movement, character eyes, coffee hover and steam. Animated navigation, cards, skills, tags, clapperboard, ticket and walkthrough steps. Reduced motion, open-eye static icon and cancellable loading blink.
- Three featured cards and three compact links, six archive cards, original anchors, covers, descriptions, technologies, source links, multilingual articles, optional notes, architecture and relationships, selectable diagrams, seat example, related articles and no-script descriptions.
- Ten clinic screenshots, live captions, thumbnails, next and previous, arrows, fullscreen and dialog fallback. Deferred video and Streamlit embeds on cards, lazy detail embeds, close and unload, and direct fallback links. Portable relative paths, system fonts and no analytics.

## Findings and decisions

- The renderer mixed routes, SEO, translation and markup. Replace page markup with static Astro layouts and typed components. Keep the original SVG geometry. Use the same generated HTML for the portable version to avoid maintaining two sets of templates.
- Array positions determined labels, artwork and featured status. Give each entry stable identifiers, explicit ordering, a named cover and localized labels. Validate content and assets before publishing. Preserve structured walkthrough data rather than converting interactive tuples to Markdown.
- Move interface dictionaries, regional formatting, language resolution and links into one locale module. Preserve the default unprefixed URLs. Keep page language independent from story availability.
- Split the global stylesheet along existing cascade boundaries. Keep shared theme and transition rules global. Separate document-bound enhancements and keep the site usable without hydration.
- Add strict diagnostics, lint, formatting, characterization tests and browser comparisons. Compare static screens with reduced motion to avoid false differences, then test motion separately. Browser checks isolate external requests to avoid submitting analytics or depending on third-party uptime.

## Migration map

| Before                                                             | After                                                                                                            |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `src/render.ts`, `src/ui/media.ts` and a catch-all Astro shell     | `src/layouts/Document.astro`, `src/components/`, `src/routes.ts`, `src/seo.ts` and a static catch-all route      |
| Project arrays in `src/content/projects.ts` and `movie-ticket.ts`  | `src/content/projects/*.json`, collection config, schema, catalogue and loader                                   |
| Dictionaries in `src/content/site.ts` and headings in the renderer | `src/i18n/{en,ja,th,index,format}.ts`                                                                            |
| `public/portfolio.css` and `public/interactions.js`                | `src/styles/`, `src/client/` and two static endpoints with identical public filenames                            |
| `src/ui/landscape.mjs` and `src/favicon.ts`                        | `src/ui/{landscape,developer}.ts` and `src/components/Favicon.astro`                                             |
| Direct calls to template functions from export and tests           | One Astro output, with a test-only media fixture, a relative-link converter and a compressed no-install fallback |

The seven replaced files were retired once their responsibilities moved. The six original project records were compared field by field, including stories, diagrams, translations and media. The movie-ticket case study originally recorded its implementation review on master at `ce7c8f1739d03e5a1c426c967d0e2ac8d542be91`. The 58 remaining public files were byte-identical to the baseline.

### Files changed relative to the starting working tree

- Modified `README.md`, `package.json`, `package-lock.json`, `astro.config.mjs`, `tsconfig.json`, `scripts/{favicons,offline,portfolio.test}.mjs`, `src/content/{projects,site}.ts`, `src/pages/{404.astro,[...path].astro,sitemap.xml.ts}` and `src/ui/art.ts`.
- Added `.editorconfig`, `.prettierrc.json`, `.prettierignore`, `eslint.config.mjs`, this report, `scripts/{browser,characterization.test,content.test,output,test}.mjs`, `scripts/fixtures/Media.astro` and `scripts/portable-pages.json.br`.
- Added the directories and source files in the migration map, plus `src/assets.ts`, `src/content.config.ts`, `src/content/{catalog,schema}.ts`, `src/pages/{interactions.js,portfolio.css}.ts`. The README describes each directory and gives concrete editing examples.

### Tooling and dependencies

The runtime dependencies remain unchanged. No previously locked package changed version. The development additions are TypeScript, Node types and Astro Check for diagnostics, ESLint, @eslint/js, typescript-eslint, globals and eslint-plugin-astro for linting, Prettier and prettier-plugin-astro for formatting, and playwright-core for local browser tests. The two existing transitive dependencies esbuild and sharp are declared directly for asset bundling and the favicon generator. Zod comes from Astro. No additional hydration framework is shipped.

Astro Check 0.9.12's WASM converter failed to expose its TSX functions on this machine. The checker is pinned to 0.9.6 with the 2.16.16 language server. The 1.x Astro lint plugin supports the project's Node 24.13 minimum. Recheck both constraints with future tooling updates.

The design follows Astro's [component model](https://docs.astro.build/en/basics/astro-components/), [static collections](https://docs.astro.build/en/guides/content-collections/), [v6 Zod guidance](https://docs.astro.build/en/guides/upgrade-to/v6/), [default-language URL conventions](https://docs.astro.build/en/guides/internationalization/) and [type checking guidance](https://docs.astro.build/en/guides/typescript/). The existing locale routes remain explicit so English fallback articles can be served under the requested interface without automatic redirects.

## Regression checklist

| Check                                                                         | Before     | After      | Evidence and scope                                                                                                                                             |
| ----------------------------------------------------------------------------- | ---------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Existing suite                                                                | PASS       | PASS       | All 13 original behaviors retained. Markup checks now inspect compiled HTML.                                                                                   |
| Additional regression tests                                                   | NOT TESTED | PASS       | Two characterization tests first passed against the old renderer. Five further tests cover content, language, missing assets, SEO and catalogue changes.       |
| Static production build                                                       | PASS       | PASS       | 24 localized pages and one 404, plus CSS, JS and sitemap.                                                                                                      |
| Strict diagnostics, ESLint, formatting                                        | NOT TESTED | PASS       | Added project-wide commands.                                                                                                                                   |
| Stored language, system, dark and light                                       | PASS       | PASS       | Chrome, theme changes and persistence, blocked storage simulation, localized equivalent links.                                                                 |
| Desktop, phone and tablet layouts                                             | PASS       | PASS       | Nine paired Chrome full-page captures with reduced motion, identical bytes under software rendering. Separate GPU captures varied in gradient rasterization.   |
| Narrow and desktop page geometry                                              | PASS       | PASS       | Compared 24 localized URLs at 320 and 1025px. Same link targets, control and content boxes, page language and titles. No horizontal overflow.                  |
| Navigation, active header and anchor links                                    | PASS       | PASS       | Sticky positioning and blur, hero scroll, section links, brand reset, mobile Escape, cyclic neighbors.                                                         |
| Hero, character, coffee and technology motion                                 | PASS       | PASS       | Steam and eye animation names, hover, pointer tilt, sun/moon transition end states and reduced motion.                                                         |
| Favicon and browser titles                                                    | PASS       | PASS       | Timers, interruption, reduced motion, ICO and PNG contents, all document titles. Browsers control their loading spinner.                                       |
| Case studies and independent story languages                                  | PASS       | PASS       | Story buttons, fallback notice, diagram selection and seat interaction.                                                                                        |
| Gallery and embed controls                                                    | PASS       | PASS       | Arrow keys, modal open and close, expansion, deferred players, unload and fallback links.                                                                      |
| Viewport fallback when native fullscreen is unavailable                       | NOT TESTED | PASS       | Disabled fullscreen in the test document, checked overlay, Escape and focus return.                                                                            |
| Keyboard skip link and named controls                                         | NOT TESTED | PASS       | Focus-visible skip link, keyboard activation, labeled buttons, summaries and links.                                                                            |
| CV and no-script behavior                                                     | PASS       | PASS       | Downloaded from a loopback HTTP server and matched PDF bytes. Verified static icon links, preview links and fallback descriptions with JS disabled.            |
| URLs, metadata, assets and analytics markup                                   | PASS       | PASS       | All 25 pages compared for href values, IDs, canonical and alternate links, titles and descriptions. Sitemap identical. Vercel script only in production pages. |
| Portable preview                                                              | PASS       | PASS       | 24 relative-link pages, navigation and appearance. Also exercised the bundled snapshot without local dependencies.                                             |
| Browser console free of warnings                                              | FAIL       | PASS       | Baseline duplicate fullscreen permissions removed. No page errors or warnings in the isolated Chrome and Edge suite.                                           |
| Real YouTube playback, Streamlit service and analytics delivery               | NOT TESTED | NOT TESTED | Tests isolate third parties.                                                                                                                                   |
| Firefox, Safari, assistive technology review and full WCAG 2.2 AA conformance | NOT TESTED | NOT TESTED | Browser and keyboard checks alone cannot establish conformance.                                                                                                |
| Live Vercel deployment                                                        | NOT TESTED | NOT TESTED | No deployment authorized.                                                                                                                                      |

## Remaining work

- npm audit reports six affected package entries already present at the same versions in the starting lockfile, one critical, one high, three moderate and one low. They involve Astro, esbuild, sharp, svgo, css-select and css-what. Assess the [Astro advisory](https://github.com/advisories/GHSA-f48w-9m4c-m7f5) and other findings against the static build before a separately tested upgrade. No forced fixes or framework upgrade were applied.
- The portable snapshot is a generated fallback. Refresh it after source changes. Without installed dependencies it represents the saved build. The installed export and production rendering always use the current sources.
- Light and dark colors, cover gradients and geometry were retained. Future RTL locales need a visual review of directional illustrations and typography. Keep reviewing Japanese and Thai phrasing with fluent readers.
- The shared JS bundle went from 8,547 to 7,161 bytes and CSS from 29,849 to 29,349 bytes. Network performance and Core Web Vitals were not measured.
