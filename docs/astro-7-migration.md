# Astro 7 migration and dependency security review

19 December 2026 · `upgrade/astro-7` · Windows x64 · npm 11.14.1

## Decision

**PASS for local migration.** Astro 7.5.2 builds the same portfolio, the application regression tests pass, and both online npm audits now report zero findings. The Firefox automation timeouts detailed below also occurred on the Astro 6 checkpoint. No new application regression was identified.

**Production promotion remains conditional.** This is a local upgrade. The [production readiness audit](production-readiness-audit.md) still calls for verification of the canonical host, redirects, hosted analytics, performance on physical devices and external services. No production deployment, infrastructure change, commit, push or merge was performed.

The clean starting commit was `5925889c98da260eec3ae4c443d5d40a7f1c005f` on `feature/portfolio-v2`. I created the local upgrade branch at that commit before changing files. The original branch is the recovery point. The inputs were the [README](../README.md), [original migration](audit.md), [security](security-audit.md), [architecture](architecture-audit.md), [UI and accessibility](ui-ux-accessibility-audit.md) and [production](production-readiness-audit.md) reviews.

## Versions and compatibility

| Package                       | Checkpoint      | Migrated      | Reason                                                                                                                                                                                                                              |
| ----------------------------- | --------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Astro                         | 6.4.8           | 7.5.2         | Stable npm latest at the audit date. Includes the eight applicable framework fixes. The [release notes](https://github.com/withastro/astro/releases/tag/astro%407.5.2) also describe a static-build performance fix.                |
| Vite                          | 7.3.8           | 8.4.4         | Required by Astro 7. [Vite 8](https://vite.dev/guide/migration) uses Rolldown and Oxc and changes CSS minification. No project Vite plugin or Rollup configuration required porting.                                                |
| sharp                         | 0.34.5          | 0.35.6        | Patched native libraries. One resolved version satisfies Astro’s optional dependency and the local icon tool. [Changes in 0.35](https://sharp.pixelplumbing.com/changelog/v0.35.0/) include native installation and option changes. |
| esbuild                       | 0.27.7          | 0.28.2        | Includes the [Windows server fix](https://github.com/evanw/esbuild/releases/tag/v0.28.1). The two site asset endpoints still use its build API for classic offline-compatible JS and CSS.                                           |
| SVGO                          | 4.1.0           | 4.1.0         | Latest stable release at review. Its [declared selector dependencies](https://github.com/svg/svgo/blob/v4.1.0/package.json) do not yet admit the complete security fix.                                                             |
| css-select / css-what         | 6.0.0 / 7.0.0   | 7.0.0 / 8.1.0 | Exact overrides scoped to `svgo@4.1.0`. Compatibility checks and retirement conditions follow below.                                                                                                                                |
| Zod, TypeScript               | 4.6.7, 5.9.3    | Unchanged     | The [JSON collection loader](https://docs.astro.build/en/guides/content-collections/), strict locale, media and story schemas stay intact.                                                                                          |
| Astro Check / language server | 0.9.6 / 2.16.16 | Unchanged     | Retained the existing diagnostic pin after the prior WASM issue. [Astro diagnostics](https://docs.astro.build/en/guides/typescript/) passed on 50 files. Lint, formatter, font and Playwright versions stayed fixed.                |

**Approved transitive exceptions.** All direct dependencies are stable. All eleven stable Astro releases from 7.4.7 through 7.5.2 required a prerelease of `get-tsconfig`. Astro 7.5.2 imports `readTsconfig`, absent from stable 4.14.8. The owner allowed only upstream-required transitive pins. The checkpoint’s `get-tsconfig` 5.0.0-beta.4 became 5.0.0-beta.7. Optional WASM compiler bindings pin `@emnapi/core` and `@emnapi/runtime` 2.0.0-beta.3. These WASM copies were in the lockfile and absent from the installed Windows x64 tree. No experimental Astro flags or prerelease direct packages were introduced.

### Breaking changes and implementation

- **Whitespace regression fixed.** The [Astro 7 upgrade guide](https://docs.astro.build/en/guides/upgrade-to/v7/) documents JSX whitespace as the default. Despite passing the original 26 tests, the default build rendered `1 / 10· Admin dashboard` on the clinic detail page. All three languages lost the space before the separator. Setting [`compressHTML: true`](../astro.config.mjs) preserves HTML-aware whitespace. Added a regression assertion for initial captions in cards and detail pages.
- **Compiler and routing.** The Rust compiler accepted the existing templates. No reserved `src/fetch.ts`, removed transition internals, database integration, or remark/rehype configuration was present. The Sätteri Markdown default does not change the JSON projects. The [build API](https://docs.astro.build/en/reference/programmatic-reference/) and [test-only route injection](https://docs.astro.build/en/reference/integrations-reference/) continued to work. The development server returned HTTP 200 on four representative pages, both asset endpoints and the sitemap. Analytics was absent in development.
- **CSS and output.** Lightning CSS compressed each inline font stylesheet from 3,663 to 3,606 bytes, including equivalent Unicode range syntax. Font files and the external CSS were identical. The 25 HTML documents changed serialization. No other production file changed. The 24 offline HTML documents changed only in whitespace. The refreshed portable snapshot contains matching build output. No component, translation, content, client code or artwork edit was needed.
- **Runtime and hosting.** Node 24.13.0 and 26.15.1 produced identical 89-file builds. The project keeps `>=24.13.0`, above Astro’s 22.23.4 minimum and compatible with Vite 8. [Vercel’s supported Node versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) include both, and an open engine range can select 26.x. Use the [static Astro deployment](https://docs.astro.build/en/guides/deploy/vercel/) with `npm ci` including development dependencies, `npm run build` and `dist/`. Linux x64 native packages are present in the lockfile. Vercel Linux execution and hosted routing are **NOT TESTED**.

## Dependency security

The npm configuration defaults to offline in this workspace. I enabled registry access for the audit commands in their child processes. The full `npm.cmd audit` and production-only `npm.cmd audit --omit=dev` agreed at the checkpoint and after migration.

| Stage                                                                     | Critical | High | Moderate | Low | Total | Status |
| ------------------------------------------------------------------------- | -------: | ---: | -------: | --: | ----: | ------ |
| Clean checkpoint                                                          |        1 |    1 |        3 |   1 |     6 | FAIL   |
| Selector remediation on Astro 6                                           |        1 |    1 |        0 |   1 |     3 | FAIL   |
| Astro 7, sharp and esbuild with upstream SVGO ranges, lockfile simulation |        0 |    0 |        4 |   0 |     4 | FAIL   |
| Final clean install, full audit                                           |        0 |    0 |        0 |   0 |     0 | PASS   |
| Final clean install, `--omit=dev`                                         |        0 |    0 |        0 |   0 |     0 | PASS   |

The original six package entries represented 15 advisories. The [previous advisory inventory](security-audit.md) maps each identifier to the affected code paths. Four simulated moderate entries arose because npm propagated the selector findings through css-select, SVGO and Astro.

| Finding                                 | Resolution and exposure                                                                                                                                                                                                                                                                                                                                                                                           |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Astro, critical                         | 7.5.2 exceeds the [AVIF processing fix](https://github.com/advisories/GHSA-26w7-cxv4-gfx2) in 7.2.8 and all seven other fixes through [7.4.7](https://github.com/advisories/GHSA-r3h5-4585-7x3w). Those cover spread attributes, two transition cases, base-path authorization, JSX/MDX escaping, dynamic tags and the Node image endpoint. The portfolio ships static files without an upload or image endpoint. |
| sharp, high                             | 0.35.6 includes fixes for [libvips](https://github.com/advisories/GHSA-f88m-g3jw-g9cj), [libheif](https://github.com/advisories/GHSA-rgj7-g3m4-5g8c) and [librsvg](https://github.com/advisories/GHSA-wq5f-xc86-pv6w). The local generator retains its PNG-only loader policy.                                                                                                                                    |
| esbuild, low                            | 0.28.2 removes the [affected server version](https://github.com/advisories/GHSA-g7r4-m6w7-qqqr). The site uses the bundler and does not publish an esbuild file server.                                                                                                                                                                                                                                           |
| css-what, css-select and SVGO, moderate | [css-what 8.1.0](https://github.com/fb55/css-what/releases/tag/v8.1.0) fixes selector delimiter escaping and the nested parse and serialization issues. [css-select 7](https://github.com/fb55/css-select/releases/tag/v7.0.0) accepts that version. No older selector copy remains.                                                                                                                              |

### Why the scoped overrides are acceptable here

SVGO 4.1.0 imports `is`, `selectOne`, `selectAll`, `parse` and `isTraversal` through ES modules. It does not use the removed deprecated selector exports. I compared the old and patched stacks in isolation on 53 inputs, including all 28 local SVG files, distinct inline SVG samples and selector fixtures. All 106 comparisons matched across default optimization and multipass optimization with ID prefixing. A [permanent test](../scripts/content.test.mjs) resolves SVGO from Astro and checks child, attribute and negation selectors.

**Residual maintenance risk.** The override crosses two upstream major-version ranges and is specific to SVGO 4.1.0. Future SVG or selector features can behave differently. When SVGO changes, inspect its declared ranges, remove the overrides once the patched versions resolve natively, and repeat the optimization, screenshot and audit checks. Continue to review build inputs. Zero npm findings reflects the registry at the time of testing.

The final lock has 548 package entries excluding the root, down from 553. All resolved artifacts use the npm registry with SHA-512 integrity. The incremental Windows install initially reported an old Rollup binary locked by an active baseline preview. After that preview exited, clean `npm.cmd ci` succeeded and `npm ls --all` passed. No forced fixes, advisory exclusions or audit suppression were used for the project’s validation.

## Regression verification

PASS records an observed success, FAIL an unmet assertion, BLOCKED an external obstacle and NOT TESTED a missing measurement.

| Area                                | Result                                                                 | Comparison                                                                                                                                                                                                                                                                                                              |
| ----------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build and tests                     | PASS                                                                   | 26/26 before, 27/27 after. `npm.cmd run check`, `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd test`, `npm.cmd run build` and `npm.cmd run validate` passed. Existing assertions remain in place.                                                                                                             |
| Public files and routes             | PASS                                                                   | Same 89 files and 25 HTML paths, comprising 3 homes, 3 archives, 18 details and one shared error document. All 64 non-HTML files were byte-identical. Normal HTTP returned the 24 content pages and all 64 assets, including a matching CV.                                                                             |
| Content and search                  | PASS                                                                   | Identical parsed SEO inventories. Same 451 internal references, 44 language alternates, 14 sitemap entries and 10 English fallbacks. The three home tabs still say `Thwin H. Naing`. No broken fragments, development hostnames or new unexpected files detected.                                                       |
| Document comparison                 | PASS                                                                   | For 25 pages at 390 and 1440 CSS pixels, Chrome compared visible text, element geometry, body element attributes, metadata, links, scripts, and parsed font ranges. Zero differences after the whitespace fix. The 24 portable documents matched structurally after whitespace normalization.                           |
| Offline export                      | PASS                                                                   | `npm.cmd run offline` produced 24 pages and 85 files. All 29 regenerated snapshot entries matched the template build. The dependency-free copy produced all 85 files byte for byte and passed 24 tests, skipping only the two installed schema tests and new installed SVGO test. No analytics in the export.           |
| Chrome and Edge                     | PASS                                                                   | `npm.cmd run test:browser` passed on both builds in Chrome 159.0.8154.108 and Edge 159.0.4402.55, including keyboard, themes, saved language, diagrams, gallery, history, modal fallback and local file navigation. No application console errors in the controlled runs.                                               |
| WebKit 27.2                         | PASS                                                                   | The same assertions ran using an isolated WebKit launcher. Both builds passed, including the JavaScript-disabled walkthroughs. Touch emulation on the migrated version covered 108 page and orientation combinations and all 12 blocked-provider reading links. This was not a physical iPhone test.                    |
| Firefox 162.0.1                     | PASS for shared journeys, FAIL for the complete Chromium-oriented test | Details below. No new failure relative to the checkpoint.                                                                                                                                                                                                                                                               |
| Responsive layout and accessibility | PASS                                                                   | Chrome passed 1,215 layout cases from 320 to 3,840 CSS pixels plus 120 enlarged-text and 120 text-spacing checks. Firefox, WebKit and Edge passed 108 layout cases each. The same 63 axe-core 4.14.1 states produced zero violations before and after. Automated scans leave some contrast and frame checks incomplete. |
| Media, animation and preferences    | PASS for site behavior                                                 | Steam, coffee hover, eye and packet animations, logo bounce, pointer tilt, reduced motion, offscreen pause, manual pause and the animated favicon worked. Real YouTube playback advanced from 3.32 to 13.37 seconds. The Streamlit wake prompt remained visible, so a live translation was BLOCKED.                     |
| Real-request console                | FAIL for zero noise                                                    | No application exceptions. Both versions logged the missing Vercel Insights endpoint on local preview and provider errors. The new build still defers `/_vercel/insights/script.js` on production pages. Hosted analytics delivery is NOT TESTED.                                                                       |

### Browser differences investigated

The project launcher targets Chromium. I used isolated copies of the browser checks to run Firefox and WebKit without changing the checked-in suite. The four-engine journey checks cover skip focus, appearance, back/forward, mobile controls, local gallery wraparound and expansion, and localized project navigation. The detailed Chrome checks include all 18 story pages, 192 step selections and 30 thumbnail selections.

On both versions, Firefox received the automated pointer movement while a page transition still covered the hero. Hit testing returned the document root, so the tilt assertion timed out. Waiting until the hero was actually under the pointer let the online assertions pass. The extended test also timed out navigating from the Japanese offline video preview with intercepted frame responses. When the provider request failed directly, both builds navigated to the expected local file, focused `#case-study` and reported no page exception. Mouse and keyboard activation worked in separate checks. All 18 JavaScript-disabled case studies passed in fresh Firefox tabs. Firefox also reported unsupported iframe permission warnings and a skipped transition in the rapid-navigation test. The full adapted run remains recorded as a failure.

The comparison used nine paired full-page screenshots per engine with reduced motion. All dimensions matched. Chrome showed pixel changes in three captures, Edge in one, Firefox in three and WebKit in none. Similar variations occurred on the intermediate selector-only build with byte-identical site files. In the separate software-rendered Chrome pass, eight captures matched exactly. The remaining 390px dark home differed in 192 pixels in a small area of the illustration. Only 27 pixels differed by at least four channel values. No changed text, layout, SVG source or missing asset was found.

### Bundles and images

| Bytes                           |           Astro 6 |           Astro 7 |
| ------------------------------- | ----------------: | ----------------: |
| Shared JS, raw / gzip           |     7,718 / 2,908 |     7,718 / 2,908 |
| Shared CSS, raw / gzip          |    31,195 / 8,753 |    31,195 / 8,753 |
| All production HTML, raw / gzip | 824,711 / 250,985 | 825,099 / 250,835 |
| English home, raw               |            74,395 |            74,517 |
| Inline SVG across HTML          |           324,762 |           324,762 |
| Portable snapshot               |            39,983 |            39,942 |

Gzip figures are per-file estimates. Both minified application bundles matched byte for byte. Isolated favicon regeneration with sharp 0.35.6 produced different compressed PNG bytes for the small sizes and therefore different ICO containers. Decoded RGBA pixels matched in every image and blink state. The checked-in images were preserved.

### Lighthouse performance

Lighthouse 13.9.1 ran on Chrome 159.0.8154.108 against each production build over loopback Astro preview. Six URLs × mobile and desktop presets × three runs yielded 36 runs per build. Each value below is a three-run median, Astro 6 → Astro 7. The runs used normal requests, including the external embeds and Vercel analytics URL. No Lighthouse request or result was suppressed.

| URL                                  | Preset  | Performance |     LCP, ms |   TBT, ms |               CLS |
| ------------------------------------ | ------- | ----------: | ----------: | --------: | ----------------: |
| `/`                                  | mobile  |    100 → 99 |   907 → 908 |  80 → 125 | 0.00175 → 0.00175 |
| `/`                                  | desktop |   100 → 100 |   408 → 406 |     0 → 0 | 0.00189 → 0.00189 |
| `/ja/projects/`                      | mobile  |     99 → 99 |   758 → 758 | 115 → 114 | 0.00000 → 0.00000 |
| `/ja/projects/`                      | desktop |   100 → 100 |   348 → 350 |     0 → 0 | 0.00222 → 0.00222 |
| `/th/projects/city-star/`            | mobile  |     99 → 99 | 2108 → 2107 |   88 → 73 | 0.00005 → 0.00005 |
| `/th/projects/city-star/`            | desktop |   100 → 100 |   367 → 448 |     0 → 0 | 0.00002 → 0.00002 |
| `/projects/movie-ticket/`            | mobile  |   100 → 100 | 1039 → 1057 |   51 → 52 | 0.01865 → 0.01865 |
| `/projects/movie-ticket/`            | desktop |   100 → 100 |   206 → 206 |     0 → 0 | 0.00012 → 0.00012 |
| `/projects/khine-myanmar/`           | mobile  |   100 → 100 |   759 → 817 |   77 → 53 | 0.01941 → 0.01941 |
| `/projects/khine-myanmar/`           | desktop |   100 → 100 |   212 → 209 |     0 → 0 | 0.00008 → 0.00008 |
| `/projects/thai-english-translator/` | mobile  |   100 → 100 |  1011 → 755 |     0 → 0 | 0.00004 → 0.00004 |
| `/projects/thai-english-translator/` | desktop |   100 → 100 |   205 → 274 |     0 → 0 | 0.00005 → 0.00005 |

**PASS for loading and automated accessibility.** Performance medians stayed in the 99–100 range. Accessibility and SEO were 100 in each group. The slowest median LCP moved from 2,108 to 2,107 ms. The highest median CLS stayed at 0.01941. Home mobile lost one performance point and median blocking time rose 45 ms. Desktop gallery LCP increased 81 ms but remained within the earlier 366–514 ms observed range. Media timings varied in both directions. With identical application bundles, identical assets and overlapping samples, this small lab sample shows no material loading regression. It cannot establish real-user INP or eliminate the prior mobile interaction concerns.

**FAIL for the prior Best Practices goal of 100.** Scores stayed at 96 on the first four routes and 92 on the two embedded routes. Local preview returned 404 for Vercel Insights. Chrome also flagged provider cookie issues. Streamlit-related analytics requests included 404 and 403 responses. These occurred in both builds. The controlled browser tests use separate intercepted requests to isolate application behavior.

## Remaining risks and deployment checks

- Keep the scoped SVG overrides under review. Recheck the upstream prerelease pins when Astro changes. Test native packages in the eventual Vercel build environment.
- Repeat the browser checks on physical Safari and Firefox with a normal user profile. Test the translator when awake and confirm the analytics request on an authorized deployment. No hosted project settings changed.
- Recheck both domain variants and the slash policy. The previous production audit observed an apex redirect to a different `www` site. This task did not change the configured domain or verify a hosted candidate.
- Keep any future content security policy hashes aligned with the exact emitted inline styles and scripts. The inline font CSS changed. Keep the PNG-only generator and current external media allowlist.

## Rollback

1. The local migration is intentionally uncommitted. Switching branches with a dirty tree may carry edits along. Preserve the migration separately before switching, or use an independent, detached worktree at `5925889c98da260eec3ae4c443d5d40a7f1c005f` for comparison.
2. In the recovery worktree, use the checkpoint’s own manifest, lock, config, tests and portable snapshot together. Run `npm.cmd ci`, `npm.cmd run validate`, `npm.cmd run offline` and `npm.cmd run test:browser` using Node 24.13.0. Verify 26 passing tests, 25 built pages, 24 portable pages and 14 sitemap entries.
3. The previous version reintroduces the six dependency findings. Keep its build inputs trusted and reassess the risks before any release. The original branch and current production deployment were left untouched.

Local evidence is preserved under the ignored `.astro/migrate7/` directory. It includes a copy of the checkpoint inputs, baseline and migrated outputs, raw Lighthouse JSON, browser comparisons, inventory and audit results. The data are local and excluded from the public site.
