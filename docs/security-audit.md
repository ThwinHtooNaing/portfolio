# Portfolio security audit

19 December 2026 · `feature/portfolio-v2` · `28535e2` · Node 24.13.0 · npm 11.14.1

## Executive summary

**Conditional readiness for static hosting.** Validation passed and the generated site is byte-identical. Both npm audits still fail. The critical Astro finding requires processing an untrusted AVIF image. No visitor-controlled path to that operation was found in this build. Publish only reviewed static artifacts from trusted inputs, with explicit acceptance of the open build risks. Seek approval for a coordinated upgrade before adding SSR, uploads, remote image processing or untrusted content. Keep development servers private.

The working tree started clean, one commit ahead of the remote feature branch. Reviewed `README.md`, `docs/audit.md`, both npm manifests, Astro configuration, source and generated files. Astro emits static files with trailing slashes. There is no Vercel configuration file, server adapter or runtime image endpoint in the output. No live service was probed or changed.

## Baseline and final results

| Check                                              | Before                    | After                     |
| -------------------------------------------------- | ------------------------- | ------------------------- |
| `npm.cmd run validate`, including production build | PASS · 20 tests, 25 pages | PASS · 22 tests, 25 pages |
| `npm.cmd audit`                                    | FAIL · 6                  | FAIL · 6                  |
| `npm.cmd audit --omit=dev`                         | FAIL · 6                  | FAIL · 6                  |
| `npm.cmd ls --all`                                 | PASS                      | PASS · identical tree     |

All four online audit runs returned exit 1 with **1 critical, 1 high, 3 moderate and 1 low**. These six package entries cover 15 advisories, including two packages flagged solely through their dependencies. Omitting development dependencies retains Astro's build tree. None of the six packages runs on the static host or ships in the client bundle.

**Pre-existing failures.** Only the dependency audits failed project checks. The first sandbox attempts were BLOCKED by Windows subprocess restrictions and offline npm settings. Validation passed on retry. The offline audit's zero counts were discarded. Online `npm.cmd outdated` returned exit 1 for seven newer versions. Only `eslint-plugin-astro` 1.3.1 → 1.7.0 was within the present ranges. The others were Astro, sharp, esbuild, TypeScript, Node types and the deliberately pinned Astro checker.

## Dependency findings

Versions below are installed versions. Linked advisories give the first fixed releases for each issue.

### Astro 6.4.8 · critical

Direct production dependency used at build time. Static rendering uses reviewed content, fixed components and a heading choice limited to `h2` or `h3`. The site's animations use CSS and client code.

| Advisory and severity                                                               | First fix | Relevance here                                                                                  |
| ----------------------------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------- |
| [GHSA-26w7-cxv4-gfx2](https://github.com/advisories/GHSA-26w7-cxv4-gfx2) · critical | 7.2.8     | AVIF processing can execute code through sharp. No untrusted image optimization or upload path. |
| [GHSA-f48w-9m4c-m7f5](https://github.com/advisories/GHSA-f48w-9m4c-m7f5) · moderate | 7.0.6     | No content-supplied spread attribute names.                                                     |
| [GHSA-7pw4-f3q4-r2p2](https://github.com/advisories/GHSA-7pw4-f3q4-r2p2) · low      | 7.0.4     | No hydrated islands with transition directives.                                                 |
| [GHSA-4g3v-8h47-v7g6](https://github.com/advisories/GHSA-4g3v-8h47-v7g6) · moderate | 7.1.0     | No server-generated View Transition properties.                                                 |
| [GHSA-376h-93r7-7g6f](https://github.com/advisories/GHSA-376h-93r7-7g6f) · moderate | 7.2.4     | Root base and public pages. No authorization middleware.                                        |
| [GHSA-98hj-9722-w3j8](https://github.com/advisories/GHSA-98hj-9722-w3j8) · moderate | 7.3.2     | No JSX or MDX script or style rendering.                                                        |
| [GHSA-mh32-jxcr-mh9f](https://github.com/advisories/GHSA-mh32-jxcr-mh9f) · low      | 7.4.5     | Dynamic heading names are hard-coded.                                                           |
| [GHSA-r3h5-4585-7x3w](https://github.com/advisories/GHSA-r3h5-4585-7x3w) · moderate | 7.4.7     | No `@astrojs/node` image endpoint.                                                              |

**Upgrade BLOCKED pending approval.** 6.4.8 is the latest v6. The eight direct fixes require at least 7.4.7 together. Evaluate 7.5.2 with its [release history](https://github.com/withastro/astro/blob/main/packages/astro/CHANGELOG.md) and [v7 migration guide](https://docs.astro.build/en/guides/upgrade-to/v7/). Retest Vite 8 bundling, content schemas, pinned diagnostics, CSS, routes and the portable export. The newer Astro still declares SVGO 4.

### Native and build tools

Both are direct development dependencies also installed through Astro. Updating only the root copies could leave vulnerable nested versions.

- **sharp 0.34.5 · high.** Optional Astro dependency and manual favicon tool. High advisories affect [libvips](https://github.com/advisories/GHSA-f88m-g3jw-g9cj) before 0.35.0, [libheif](https://github.com/advisories/GHSA-rgj7-g3m4-5g8c) before 0.35.4 and [librsvg](https://github.com/advisories/GHSA-wq5f-xc86-pv6w) before 0.35.5. Untrusted image decoding creates the risk. This generator reads a checked-in PNG. Use [0.35.5 or later](https://sharp.pixelplumbing.com/changelog/v0.35.5/) across the tree, preferably 0.35.6 after approval. Astro 6 requests `^0.34.0`. Check native binaries on Windows and Linux and compare generated icons.
- **esbuild 0.27.7 · low.** [GHSA-g7r4-m6w7-qqqr](https://github.com/advisories/GHSA-g7r4-m6w7-qqqr) affects the Windows esbuild file server. This project calls `build()` for JS and CSS and uses Astro/Vite for development. Avoid esbuild's server. [0.28.1](https://github.com/evanw/esbuild/releases/tag/v0.28.1) fixes it. Test 0.28.2 after approval, checking minification and classic offline scripts. Astro 6 requires `^0.27.3`.

### SVG tooling · three moderate entries

Transitive production dependencies used by Astro's build tooling. Illustrations are trusted inline geometry and public SVGs are copied unchanged. The site accepts no visitor-supplied selectors or SVGs.

- **css-what 7.0.0** has three moderate issues affecting [selector escaping](https://github.com/advisories/GHSA-4x64-245j-54h4), [nested parsing](https://github.com/advisories/GHSA-2xp8-p559-r942) and [nested serialization](https://github.com/advisories/GHSA-9j36-46c5-8qff). [8.1.0](https://github.com/fb55/css-what/releases/tag/v8.1.0) fixes all three. Check selector output after migration.
- **css-select 6.0.0** inherits those issues through `css-what ^7`. [7.0.0](https://github.com/fb55/css-select/releases/tag/v7.0.0) permits 8.1.0 through `^8.0.0` and changes exports and selector behavior. Verify the resolved version.
- **svgo 4.1.0** inherits the same issues directly and through css-select. The [latest release](https://github.com/svg/svgo/releases) still [requires both older majors](https://github.com/svg/svgo/blob/main/package.json). A compatible upstream fix is BLOCKED. Track a release supporting both updates and compare optimized SVGs. Avoid forced overrides.

## Confirmed gaps and changes

- The schema accepted arbitrary HTTP(S) iframe hosts and credentials in public URLs. Only repository contributors supply this content. Existing links were safe. `src/content/schema.ts` now requires credential-free HTTPS, YouTube video links with privacy-enhanced embeds and the specific [Streamlit app](https://docs.streamlit.io/deploy/streamlit-community-cloud/share-your-app/embed-your-app). Review new destinations explicitly. Updated `README.md` and added URL and localized JSON-LD regression tests in `scripts/content.test.mjs`.
- `scripts/favicons.mjs` now [restricts native loaders](https://sharp.pixelplumbing.com/api-utility/) to PNG files in its standalone process. Isolated regeneration matched all 13 icons. This reduces exposure in that script only.
- Added this report. No patched dependency fits the current ranges. `package.json`, `package-lock.json`, the snapshot, public assets and hosting settings remain unchanged.

## Defensive review

- **Rendering.** Astro escapes translated text and attributes. Raw markup is limited to internal SVG/artwork and JSON-LD with less-than signs escaped. The 404 selects a known locale. Walkthroughs and captions use `textContent`. Slugs and gallery filenames are constrained. Only theme and language preferences use local storage, with fallbacks for invalid values and blocked storage.
- **Third parties.** New tabs have `noopener`. Cards defer frames and unload them on close. Lazy detail frames can contact providers without a click. Both grant fullscreen, encrypted media and picture-in-picture. Keep the player controls and fallback links. Revisit unnecessary Streamlit grants after live testing. Production pages load [Vercel Insights](https://vercel.com/docs/analytics/quickstart) from the same origin. Offline pages omit it.
- **Exposure.** Reviewed all 58 public files and generated outputs. Pattern checks, SVG and PDF screening and local screenshot OCR found no apparent credentials, active SVG scripts, exposed environment files or source maps. Only the production flag affects rendered scripts. Screening is heuristic. Confirm that clinic screenshots use publishable sample data and that public CV contact details remain intentional.
- **Supply chain.** All 553 lockfile entries use the npm registry with SHA-512 integrity. Install hooks include sharp, esbuild and platform-specific fsevents. An isolated `npm.cmd ci --dry-run --ignore-scripts --no-audit` passed. Use locked installs with development tooling, review dependency changes and keep secrets out of untrusted builds.

## HTTP headers

No production changes. The following candidate passed a local Chrome simulation with third-party responses stubbed. Verify existing host headers first and trial CSP in report-only mode before enforcement.

- **[CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP).** Use self for default, script, style, image, connection and form sources. Deny base URIs, objects and parent frames. Limit `frame-src` to `https://www.youtube-nocookie.com` and `https://bayesian-stastictical-thwin.streamlit.app`. Generate SHA-256 hashes from emitted theme, favicon and 404 scripts plus the inline font stylesheet on every build. Allow inline style attributes for SVG animation delays. The first trial with self-only fonts failed. `font-src 'self' data:` preserved the embedded WOFF2. No inline script exception was needed beyond hashes.
- **[HSTS](https://vercel.com/docs/headers/response-headers).** Vercel documents a two-year default. Verify the custom domain over HTTPS before considering changes. Avoid preload or broader subdomain coverage without checking all hosts.
- **[Response protection](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html).** Use `X-Content-Type-Options: nosniff` with correct asset MIME types and `Referrer-Policy: strict-origin-when-cross-origin` for [YouTube identification](https://developers.google.com/youtube/terms/required-minimum-functionality). If no parent site needs to embed this portfolio, use `frame-ancestors 'none'` and `X-Frame-Options: DENY`. Outbound embeds remain possible.
- **[Permissions-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy).** The trial denied camera, microphone and geolocation. Preserve fullscreen for the gallery and media permissions for the frames. Verify redirects, referrer behavior and analytics before tightening iframe sandboxing or enforcing headers.

## Regression checklist

| Result     | Verification after remediation                                                                                                                                                                           |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PASS       | `npm.cmd run check`, `lint`, `format:check`, `npm.cmd test`, `build` and `validate`. All 22 tests passed.                                                                                                |
| PASS       | Three homepages, three archives, 18 project details and 404 at 320 and 1280 px. No overflow. English, Japanese, Thai, fallback stories, diagrams, seat interaction and gallery controls.                 |
| PASS       | Chrome and Edge browser suite, desktop, tablet and mobile navigation, keyboard, system/light/dark, persistence, fullscreen fallback, frame activation and unload. No console warnings.                   |
| PASS       | Coffee hover, steam, pointer tilt, eye motion, reduced motion and loading favicon states. SEO, canonicals, alternates, structured data, robots and 14 sitemap URLs.                                      |
| PASS       | All 89 production files and 85 offline files matched baseline hashes. `npm.cmd run offline` built 24 pages. Snapshot fallback produced identical files and passed 21 tests with the schema test skipped. |
| NOT TESTED | Live YouTube playback, Streamlit execution, analytics delivery, deployed headers, production infrastructure and browsers beyond Chrome and Edge.                                                         |
