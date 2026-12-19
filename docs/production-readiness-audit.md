# Production readiness audit

19 December 2026 · `feature/portfolio-v2` · `28535e2` plus existing working-tree changes · Windows · Astro 6.4.8

## Executive summary

**CONDITIONALLY READY. Hold production promotion.** The static candidate builds consistently and its core journeys pass. The public domain currently leads to a different site. The Best Practices and interaction targets remain open, and both dependency audits still fail. The audit made no deployment, infrastructure change, project package upgrade or change to Git history or the index.

| Decision                            | Result     | Evidence and release action                                                                                                                                            |
| ----------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Candidate functionality             | PASS       | Six projects in three interfaces, 24 content pages, one shared error page, 26 automated tests and 24 portable pages.                                                   |
| Public URL alignment                | FAIL       | All ten sampled apex requests redirected to `www` with 308. The build names the apex as canonical. Confirm the host and slash policy before promotion.                 |
| Dependency audit                    | FAIL       | Six affected packages, including critical Astro and high sharp. Require an explicit decision on residual build risk or complete remediation separately before release. |
| Loading and automated accessibility | PASS       | All 12 final Lighthouse medians cleared Performance 95, Accessibility 100, SEO 100, LCP 2.5 s and CLS 0.1.                                                             |
| Best Practices and responsiveness   | FAIL       | Best Practices scored 92–96. Throttled touch INP exceeded 200 ms on home and City Star in the primary test. Recheck on the candidate host and a representative phone.  |
| External verification               | BLOCKED    | LinkedIn refused the automated request. Streamlit showed a sleep screen. Both projects with external players retain local case studies.                                |
| Deployed candidate and real users   | NOT TESTED | No hosted copy of this revision, physical iPhone, field metrics or analytics delivery verification.                                                                    |

PASS applies to the indicated scope. FAIL means an observed mismatch, BLOCKED means an external condition prevented verification, and NOT TESTED identifies missing evidence. A response from the existing site cannot establish how the new release will behave.

### Outstanding blockers

1. **Hosting owner** — Make the intended canonical URLs return 200 directly and redirect the other host to the same path. Preserve the requested `https://thwinhtoonaing.me` unless the owner deliberately chooses a different origin. Check slash normalization, error status, robots, social card and sitemap on an authorized candidate deployment.
2. **Build owner** — Review the exact advisory list and decide whether trusted inputs and isolated builds are acceptable until a separate Astro 7 migration. No risk acceptance was assumed.
3. **Release owner** — Reproduce the failed Best Practices and INP targets under hosted conditions. Resolve persistent first-party failures and explicitly document any accepted exceptions for provider issues. Keep the original scores when rechecking.

## Production performance

### Lighthouse

I saved the existing working tree’s production build before editing and built the candidate again after remediation. Both were served through Astro preview over loopback HTTP with gzip. Lighthouse 13.9.1 ran in headless Chrome 159.0.8154.108 with its default mobile simulation (412 × 823, 4× CPU slowdown, 150 ms RTT) and standard desktop preset (1350 × 940). Each of six routes ran three times per device per build, 36 before and 36 after. All runs completed without Lighthouse run warnings. Analytics and frames made normal requests. No blocking, injected success responses, scoring overrides or discarded runs were used for these measurements.

Each column is the median of three, rounded for display. P is Performance, A is Accessibility and BP is Best Practices. Timing columns are milliseconds. TTFB is Lighthouse’s simulated navigation time to first byte. Requests count HTTP(S) entries including failures and frames. KiB is total recorded transfer, including headers, rounded to the nearest KiB.

| Page and device     | P before → after |   A |  BP | SEO |  FCP |  LCP |     CLS | TBT | TTFB | Requests |  KiB |
| ------------------- | ---------------: | --: | --: | --: | ---: | ---: | ------: | --: | ---: | -------: | ---: |
| Home, mobile        |          99 → 99 | 100 |  96 | 100 |  906 |  906 | 0.00175 |  96 |  453 |       27 |  131 |
| Home, desktop       |        100 → 100 | 100 |  96 | 100 |  261 |  407 | 0.00189 |   0 |  124 |       27 |  131 |
| Archive, mobile     |         99 → 100 | 100 |  96 | 100 |  756 |  756 |       0 |  40 |  453 |       21 |  113 |
| Archive, desktop    |        100 → 100 | 100 |  96 | 100 |  224 |  348 | 0.00222 |   0 |  123 |       21 |  113 |
| Gallery, mobile     |          99 → 99 | 100 |  96 | 100 |  803 | 2036 | 0.00005 |  65 |  453 |       21 |  431 |
| Gallery, desktop    |        100 → 100 | 100 |  96 | 100 |  219 |  368 | 0.00002 |   0 |  124 |       21 |  431 |
| Booking, mobile     |        100 → 100 | 100 |  96 | 100 |  772 |  772 | 0.01865 |  49 |  454 |       14 |   68 |
| Booking, desktop    |        100 → 100 | 100 |  96 | 100 |  215 |  215 | 0.00012 |   0 |  123 |       14 |   68 |
| Video, mobile       |        100 → 100 | 100 |  92 | 100 | 1027 | 1027 | 0.01941 |  29 |  453 |       25 | 1281 |
| Video, desktop      |        100 → 100 | 100 |  92 | 100 |  276 |  276 | 0.00008 |   0 |  123 |       25 | 1277 |
| Translator, mobile  |        100 → 100 | 100 |  92 | 100 |  755 |  755 | 0.00004 |   0 |  452 |       95 |  893 |
| Translator, desktop |        100 → 100 | 100 |  92 | 100 |  206 |  206 | 0.00005 |   0 |  123 |       94 |  888 |

Routes in table order are `/`, `/ja/projects/`, `/th/projects/city-star/`, `/projects/movie-ticket/`, `/projects/khine-myanmar/` and `/projects/thai-english-translator/`. The sample covers the three languages, the heaviest gallery and both frame providers. The 404 and intentionally excluded translations were assessed separately for indexing.

- **PASS** — Even the slowest individual final LCP was 2,107 ms. Peak CLS was 0.01941 and peak TBT was 137 ms. The largest median LCP was unchanged at 2,036 ms. The small score differences do not establish a speedup.
- **FAIL** — Every run recorded a console error. Astro preview returned 404 for `/_vercel/insights/script.js`. On both embed routes Chrome also reported cookie issues in the inspector. These categories were unchanged from the baseline. The existing host serves an analytics script, but a perfect hosted score is unverified.
- **PASS for local delivery** — A separate Chrome crawl of all 24 pages measured a median of 3.8 ms for `responseStart - startTime` with a range of 2.9–33.4 ms. These times omit real visitor network and edge conditions.

### Interaction latency and animation

I used `web-vitals` 6.2.3 with `onINP` in fresh Chrome contexts. Each visit included real browser input events, with about 240 ms between actions and an 800 ms settling period. Desktop used a mouse and keyboard at 1366 × 768. Touch used 430 × 932, DPR 3 and 4× CPU throttling, with Escape to close menus. A separate repeat added Event Timing observation to locate delays. Each cell lists three visit INPs in ms followed by the median in bold.

| Journey                                            | Desktop                 | Throttled touch         | Touch repeat with instrumentation |
| -------------------------------------------------- | ----------------------- | ----------------------- | --------------------------------- |
| Home, appearance, language menu and gallery        | 440, 120, 136 → **136** | 160, 216, 256 → **216** | 200, 320, 280 → **280**           |
| City Star, thumbnails, arrows and article language | 64, 48, 48 → **48**     | 216, 208, 176 → **208** | 176, 192, 208 → **192**           |
| Booking, diagram paths, steps and seat toggle      | 48, 48, 48 → **48**     | 88, 152, 120 → **120**  | 160, 80, 104 → **104**            |

**FAIL** against the 200 ms lab target on two primary touch medians. The repeat’s desktop medians were 136, 48 and 48 ms. The first desktop appearance interaction was slow in both passes (440 and 432 ms). A 320 ms language-menu event had about 170 ms of input delay. A 280 ms dark-mode click spent about 145 ms in processing. Switching to the Thai article reached 208 ms. Profile those operations during theme motion and article reflow on device before changing CSS or event handling. The gallery result varied across the threshold. The observed delays have no proven single cause.

**NOT TESTED** for real-user INP. Lighthouse TBT is a loading metric. The [field INP criterion](https://web.dev/articles/inp) evaluates the 75th percentile of visits by device class. These short scripted visits cannot establish it.

**PASS for behavior** — A software-rendered Chrome theme change recorded 47 animation-frame samples over about 1.1 seconds, a median interval near 17 ms, a longest interval of 50 ms and no observed layout-shift entries in that trace. The earlier UI audit saw 38 and 52 samples with 83 and 50 ms gaps. Steam paused offscreen and resumed, the manual pause worked, and reduced motion stopped scene movement. Brief button color transitions remained visible to the animation API immediately after switching preferences. Pointer tilt, coffee hover, blink, packet, logo bounce and the sun/moon transition worked. Frame pacing on phone hardware and power use remain unmeasured.

### Payload and third-party loading

The output contains 89 files totaling 2,945,665 bytes. Sizes below are bytes. Gzip and Brotli are sums of per-file compression estimates for text. A navigation fetches a subset of these files.

| Resource                     | Count |       Raw |    Gzip |  Brotli |
| ---------------------------- | ----: | --------: | ------: | ------: |
| HTML including 404           |    25 |   824,711 | 250,985 | 201,197 |
| English home, included above |     1 |    74,395 |  18,704 |  14,275 |
| Shared JavaScript            |     1 |     7,718 |   2,908 |   2,583 |
| Shared CSS                   |     1 |    31,195 |   8,753 |   7,752 |
| External SVG files           |    28 |    37,811 |  18,928 |  17,253 |
| WebP gallery                 |    10 |   372,176 |       — |       — |
| PNG including avatar source  |    11 | 1,394,245 |       — |       — |
| ICO variants                 |     3 |    29,650 |       — |       — |
| JPEG sharing image           |     1 |    99,383 |       — |       — |
| WOFF2                        |     3 |    57,428 |       — |       — |
| PDF                          |     1 |    81,928 |       — |       — |

- Inline SVG accounts for 324,762 bytes across HTML, including 51,329 on home. Home also contains 1,911 bytes of favicon script, 676 bytes for theme initialization and 3,663 bytes of inline styles. The shared bundles are minified ES2022-targeted output.
- Plus Jakarta Sans Variable uses local WOFF2 with swap and system fallback. Every measured navigation requested only the 27,348-byte Latin subset from the site. Latin Extended and Vietnamese are 21,728 and 8,352 bytes. Japanese and Thai rely on available system glyphs. Offline pages use system fonts.
- WebPs range from 24,572 to 62,388 bytes. Lighthouse estimated 34 KiB savings on the home card using the 1,520 × 801 dashboard screenshot. Consider smaller card and thumbnail derivatives while retaining full-size gallery originals. The 1,314,466-byte `public/developer-avatar.png` is a favicon-generation input copied to production. It was absent from the tested navigation requests. Moving it would require updating the generator and reviewing the published URL.
- Home, archive, gallery and booking made zero off-origin HTTP requests during the Lighthouse loads. Cards defer embeds until activation. Lazy detail frames were close enough to load on navigation. YouTube accounted for 13 external requests and 1,180/1,176 KiB mobile/desktop. Streamlit accounted for 86/85 external requests and 833/828 KiB, even while asleep. Consider a user-activated detail player separately if data use or cookie exposure warrants the interaction change.

## SEO checklist

I parsed all generated documents and compared links, fragments, assets, language tags, canonical targets and structured data with the actual output. The table covers all 24 content URLs. Apply the prefix `/ja` or `/th` to the English path for the other interfaces. **Index** means self-canonical and in the sitemap. **Fallback** means an English story with localized controls, `noindex,follow`, the corresponding English canonical and no alternate links.

| Path                                 | English | Japanese | Thai     |
| ------------------------------------ | ------- | -------- | -------- |
| `/`                                  | Index   | Index    | Index    |
| `/projects/`                         | Index   | Index    | Index    |
| `/projects/unispace/`                | Index   | Index    | Fallback |
| `/projects/city-star/`               | Index   | Fallback | Index    |
| `/projects/khine-myanmar/`           | Index   | Fallback | Fallback |
| `/projects/university-intranet/`     | Index   | Fallback | Fallback |
| `/projects/thai-english-translator/` | Index   | Fallback | Fallback |
| `/projects/movie-ticket/`            | Index   | Fallback | Fallback |

| Check                            | Result       | Evidence                                                                                                                                                                                                                                                                                     |
| -------------------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Requested browser title          | PASS         | English, Japanese and Thai home tabs all read exactly `Thwin H. Naing`. The three archive titles and 18 project titles are individually distinct.                                                                                                                                            |
| Strict title uniqueness          | FAIL         | 22 distinct titles across 24 pages, up from 10. The three home titles intentionally match the requested name. Preserve that constraint. Localized descriptions and social titles add context. [Google title guidance](https://developers.google.com/search/docs/appearance/title-link)       |
| Description and social cards     | PASS         | 24 distinct descriptions. Each has Open Graph title, description, website type, canonical URL, absolute image URL and image alt, plus a large Twitter card. The shared `/share.jpg` is a valid 1200 × 630 JPEG. Hosted retrieval on the existing site fails.                                 |
| Canonicals and duplicate content | PASS locally | All 14 indexable URLs and 10 fallbacks follow the policy above. All use HTTPS and the configured origin. No localhost, preview host or development URLs detected. The current public redirect conflicts with this policy.                                                                    |
| Language variants                | PASS         | 44 alternate links include 14 English x-default targets. Published variants link to themselves and back to each other. No unavailable translations advertised. [Localized page guidance](https://developers.google.com/search/docs/specialty/international/localized-versions)               |
| Sitemap and robots               | PASS locally | XML parses in the sitemap namespace. Exactly 14 unique URLs match the three homes, three archives and eight translated or original articles. `robots.txt` allows crawling and names the apex sitemap. No 404 or fallback entries.                                                            |
| JSON-LD                          | PASS         | Parsed three Person, three ItemList and 18 SoftwareSourceCode blocks. Verified expected type, identity, list positions, repository and URL fields where applicable. Search engine acceptance and rich result eligibility are NOT TESTED.                                                     |
| Structure and links              | PASS         | One H1 per document and no skipped heading levels. All 451 internal links, including fragments, resolved. All 351 image elements had alt attributes, including empty alternatives for decorative images. All 45 distinct local asset references resolved.                                    |
| Icons                            | PASS         | ICO, 16/32/48 PNG and 180px touch metadata on every document. ICO contents and blink states checked. Delaying a controlled request exposed half-closed and closed icons before restoration. Native tab display varies by browser.                                                            |
| Custom 404                       | PASS locally | Unknown trailing-slash paths returned HTTP 404. The shared page has noindex, no canonical, description, social card or JSON-LD. JavaScript translated the title, H1 and home link for Japanese and Thai. The static document defaults to English. Direct `/404.html` returned 200 as a file. |
| Slashless access                 | FAIL locally | Generated page links use trailing slashes. Astro preview returned a generic 404 for `/projects` and `/missing-page`. The corresponding slash paths returned 200 and the custom 404. Vercel routing for this revision is NOT TESTED.                                                          |

### Public domain observation

Read-only GETs to [the supplied domain](https://thwinhtoonaing.me/) returned 308 to the matching `www` paths. The [current destination](https://www.thwinhtoonaing.me/) returned 200 with title “Thwin Htoo Naing · Software Developer” and no detected canonical. Both archive spellings, `/ja/`, `/th/`, `/projects/city-star/`, `/share.jpg`, `/sitemap.xml` and a deliberately missing path returned plain-text 404s there. The live robots file returned 200 with additional content signals. These checks establish a release integration risk. The new files exist in the candidate.

## External services and fallbacks

| Destination                                                         | Result  | Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GitHub                                                              | PASS    | HTTP 200 for the [profile](https://github.com/ThwinHtooNaing), [UniSpace](https://github.com/ThwinHtooNaing/UniSpace-Backend), [City Star](https://github.com/ThwinHtooNaing/cityStar), [Khine Myanmar](https://github.com/ThwinHtooNaing/KhineMyanmar-THN-), [University Intranet](https://github.com/ThwinHtooNaing/intranet_backend), [Translator](https://github.com/ThwinHtooNaing/Bayesian-Translation-Model-Simple) and [Movie Ticket](https://github.com/ThwinHtooNaing/movie_ticket). |
| [LinkedIn](https://www.linkedin.com/in/thwin-htoo-naing-a5075b17b/) | BLOCKED | HTTP 999 on the automated request, consistent with bot protection. Verify the profile in an ordinary browser before changing the URL.                                                                                                                                                                                                                                                                                                                                                          |
| [YouTube](https://youtu.be/hrvLo_q8H3k)                             | PASS    | Redirect completed with 200. After clicking play in the real privacy-enhanced frame, the video time advanced from 3.63 to 8.68 to 13.69 seconds. Audio, captions and full playback are NOT TESTED.                                                                                                                                                                                                                                                                                             |
| [Streamlit](https://bayesian-stastictical-thwin.streamlit.app/)     | BLOCKED | Direct HTML returned 200. The embedded app showed the wake prompt. No successful translation verified. The service’s Heap script 404 and event endpoint 403 are separate provider failures recorded during the audit.                                                                                                                                                                                                                                                                          |
| CV and local resources                                              | PASS    | Chrome downloaded `Thwin-Htoo-Naing-CV.pdf`. All 81,928 bytes matched the source and existing hosted copy. The 64 non-HTML build files each returned 200 with matching bytes over HTTP. PDF accessibility is NOT TESTED.                                                                                                                                                                                                                                                                       |
| Unavailable players                                                 | PASS    | With both providers deliberately unreachable, the direct URL and local reading path remained available. All 12 home/archive × language × provider case-study links landed on the correct detail with focus below the fixed header. Offline navigation also worked.                                                                                                                                                                                                                             |

Cards offer direct links without JavaScript. Enhanced previews retain the direct link and now also offer the localized case study. The translator retains its startup hint. A blocked cross-origin frame can still appear empty. The links remain available regardless of whether the frame reports an error.

## Vercel production configuration

| Area                    | Result                       | Assessment                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build                   | PASS                         | [Astro preset](https://vercel.com/docs/frameworks/frontend/astro), static output, toolbar disabled, root base, `trailingSlash: 'always'`. Install with `npm ci` including development tools, build with `npm run build`, publish only `dist/`. No SSR adapter or runtime secrets required.                                                                                                                                   |
| Reproducibility         | PASS                         | Node 24.13.0, npm 11.14.1. Dependency tree and CI dry run passed. A separate clean install added 463 locked packages and rebuilt all 89 files byte for byte. No project manifest or lock change.                                                                                                                                                                                                                             |
| Node selection          | PASS locally                 | `engines.node` is `>=24.13.0`. A second build with isolated Node 26.15.1 and the installed tree matched all 89 files. [Vercel’s version policy](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) allows broad ranges to select a newer major. Verify the resolved version in the build log. Hosted Linux installation remains NOT TESTED.                                                                |
| Routing                 | NOT TESTED on candidate host | No repository Vercel override. Confirm the [trailing-slash policy](https://vercel.com/docs/project-configuration/vercel-json#trailingslash) normalizes extensionless routes without altering files or analytics paths. Verify real HTTP 404s with the shared error page. Avoid an SPA catch-all.                                                                                                                             |
| Caching and compression | NOT TESTED on candidate host | Existing `www` HTML showed Cloudflare, Vercel cache HIT, Brotli and `public, max-age=0, must-revalidate`. CV and robots showed 14,400 seconds. Confirm both caching layers. Revalidate HTML, sitemap, stable JS/CSS, CV and icons. Reserve long immutable lifetimes for fingerprinted assets such as fonts. Verify gzip/Brotli negotiation for text. [Cache controls](https://vercel.com/docs/caching/cache-control-headers) |
| Analytics               | BLOCKED locally              | Production pages defer `/_vercel/insights/script.js`. The 404 and offline export omit it. The existing host returned JS with 200. Confirm [Web Analytics](https://vercel.com/docs/analytics/quickstart) is enabled and that an authorized visit records once on the new deployment. No event was manually submitted.                                                                                                         |
| Environment and headers | NOT TESTED on candidate host | No project environment variable is required to build. The existing homepage sent HSTS for 63,072,000 seconds. No CSP, X-Frame-Options, nosniff or Referrer-Policy header was observed there. Dashboard, DNS and proxy settings were untouched.                                                                                                                                                                               |

## Security risk assessment

**FAIL for dependency health.** Both `npm.cmd audit --offline=false --json` and the same command with `--omit=dev` exited 1. Both returned the same six affected package entries and 15 direct advisories as the [security review](security-audit.md). The production dependency tree retains Astro’s build tooling. The public artifact is static and has no upload, SSR, image transformation or development-server endpoint. Build inputs and the machines that process them still need protection.

| Severity | Component                                    | Exposure and action                                                                                                                                                                                                                                                  |
| -------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Critical | Astro 6.4.8                                  | Eight direct advisories including [untrusted AVIF processing](https://github.com/advisories/GHSA-26w7-cxv4-gfx2). Keep builds isolated, review source media and restrict privileged builds to trusted revisions. Assess all fixes in the separate Astro 7 migration. |
| High     | sharp 0.34.5                                 | Three native image-processing advisories, including [libvips](https://github.com/advisories/GHSA-f88m-g3jw-g9cj). The favicon generator uses a local PNG. Do not feed it unreviewed files.                                                                           |
| Moderate | css-what 7.0.0, css-select 6.0.0, svgo 4.1.0 | Three selector issues inherited through the SVG toolchain. Review SVG inputs. Recheck compatible upstream versions together.                                                                                                                                         |
| Low      | esbuild 0.27.7                               | [Windows file server advisory](https://github.com/advisories/GHSA-g7r4-m6w7-qqqr). The asset endpoints use the build API. Keep the development server private.                                                                                                       |

- **PASS** — The existing strict schema requires credential-free HTTPS links, restricts video embeds to YouTube’s privacy-enhanced host and permits the exact translator origin. The installed schema tests and JSON-LD escaping regression passed. Raw artwork comes from local rendering functions. Direct new-tab media links use `noopener`.
- **PASS within scan limits** — Checked all 89 production files for credential patterns, private keys, development origins, preview URLs, sourcemaps, test fixtures, debug statements and unexpected files. No matches. Public contact details and the CV are intentional. A pattern scan cannot certify the absence of every possible secret.
- **Header compatibility** — Test a [report-only CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) first. Account for inline theme, icon and localized 404 scripts, styles, analytics and both frame origins. Regenerate hashes from the exact build when using hashes. Check inline styles and fullscreen behavior. Verify correct MIME types before enabling nosniff, preserve the player referrer and test framing restrictions. No header, DNS, analytics or environment settings changed.

## Browser compatibility and regression results

The repository browser suite uses controlled analytics and frame responses and reads built files. The additional regression probes also used controlled requests for deterministic layout, animation and keyboard tests. The HTTP crawl, Lighthouse and live provider checks used normal requests. Failure simulations are labeled separately.

| Coverage                                                                          | Result              | Evidence                                                                                                                                                                                                                                                                                                            |
| --------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chrome 159.0.8154.108 and Edge 159.0.4402.55                                      | PASS                | `npm.cmd run test:browser` on both channels. Nine captures each, light/dark/system, keyboard, navigation, gallery, diagrams, motion, dialogs, portable navigation and every offline project with JavaScript disabled.                                                                                               |
| Firefox 162.0.1, WebKit 27.2, Chrome and Edge                                     | PASS                | Eight common journeys per engine. Skip link, preferences, active navigation, back/forward, mobile controls, gallery keyboard wrap, expanded fallback and localized project navigation all passed.                                                                                                                   |
| Six projects × three interfaces                                                   | PASS                | Chrome checked all 18 detail pages, 192 step selections and 30 localized thumbnails. Tests checked every previous/next destination and wraparound. The saved language reorders choices and shared paths retain their own language.                                                                                  |
| History restoration                                                               | PASS                | A supplemental probe first lost its archive element during a concurrent rebuild. With output stable, the unchanged probe restored the archive to 540 px in 12/12 Chrome and WebKit trials over controlled and HTTP navigation.                                                                                      |
| Responsive layouts                                                                | PASS                | 1,215 Chrome geometry states plus 120 enlarged-text and 120 spacing states. Another 108 states per other engine. No detected horizontal overflow or geometry violations. All 120 Chrome zoom cases from 100% through 400% fit.                                                                                      |
| Keyboard and accessibility controls                                               | PASS within scope   | 1,319 Chrome focus observations with none fully hidden. All 18 preview openings at 320 × 256 kept focus inside with no horizontal overflow. axe-core 4.14.1 reported zero violations in 63 states plus six pause-menu cases sampled during and after motion. Contrast and frame checks produced incomplete results. |
| iPhone 14 Pro Max emulation                                                       | PASS                | Playwright WebKit, touch and DPR 3. Tested 430 × 740, 814 × 380, 430 × 932 and 932 × 430 on 24 content pages and three missing paths, 108 combinations. Also tested menus, persisted preferences, gallery taps, rotation, close and blocked-provider reading links.                                                 |
| Browser console                                                                   | FAIL for zero noise | No application exceptions. Controlled Chrome and Edge runs were clean. The live-request Chrome crawl logged 24 analytics 404s, two provider Heap 404s and one Windows graphics warning. Lighthouse also observed the Streamlit event 403.                                                                           |
| Physical iPhone, Safari on Apple hardware, assistive technology and field metrics | NOT TESTED          | Emulated WebKit, automated checks and desktop timing do not establish device behavior, screen reader usability or WCAG conformance.                                                                                                                                                                                 |

## Changes implemented

- [Metadata](../src/seo.ts) adds the existing localized case-study label to Japanese and Thai project titles. Home, archive and English project title conventions are preserved.
- [Project previews](../src/components/ProjectMedia.astro) link directly to the focusable [case-study section](../src/components/ProjectDetail.astro) in the selected interface. The links use existing translations and require no extra JavaScript.
- [Title tests](../scripts/characterization.test.mjs), [SEO checks](../scripts/portfolio.test.mjs) and [browser journeys](../scripts/browser.mjs) now check title identity and distinctness, reciprocal alternates, sitemap membership, production URLs, preview links, focus and offline reading. The exact expected title assertion was updated for the localized suffix.
- Refreshed `scripts/portable-pages.json.br` and clarified host and Node verification in the [README](../README.md). Only the 24 content HTML files changed in production versus the saved build. HTML grew from 819,989 to 824,711 bytes. The 404, sitemap, scripts, styles, media and fonts were byte-identical.

## Validation and earlier baselines

| Command                                                  | Result | Evidence                                                                                                                                                                      |
| -------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm.cmd run check`                                      | PASS   | 50 files, zero errors, warnings or hints.                                                                                                                                     |
| `npm.cmd run lint`                                       | PASS   | ESLint completed cleanly.                                                                                                                                                     |
| `npm.cmd run format:check`                               | PASS   | Prettier found no formatting differences.                                                                                                                                     |
| `npm.cmd test`                                           | PASS   | 26 passed with dependencies installed.                                                                                                                                        |
| `npm.cmd run build`                                      | PASS   | 25 HTML pages, 89 files, 14 sitemap entries.                                                                                                                                  |
| `npm.cmd run validate`                                   | PASS   | All five stages passed together, including 26 tests and a 25-page build.                                                                                                      |
| `npm.cmd run offline:snapshot` and `npm.cmd run offline` | PASS   | All 29 snapshot text entries matched. A separate snapshot-only copy passed 24 tests, skipped two schema checks as designed and matched all 85 exported files across 24 pages. |
| `npm.cmd run test:browser`                               | PASS   | Chrome and Edge, including offline output.                                                                                                                                    |
| Extra diagnostics                                        | PASS   | TypeScript `--noEmit --noUnusedLocals --noUnusedParameters` and Git whitespace checks.                                                                                        |

| Reference                                                | Comparison with this release candidate                                                                                                                                                                                                                                                                                 |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Migration](audit.md)                                    | 13 original tests rose to 20 after migration and 26 now. The 25-page production and 24-page portable counts remain stable. Post-migration JS/CSS were 7,161/29,349 bytes. That review had no comparable Web Vitals data.                                                                                               |
| [Security](security-audit.md)                            | 22 tests then. Same six package findings and 15 advisories. Restricted media, escaped structured data and the analytics-free export still pass.                                                                                                                                                                        |
| [Architecture](architecture-audit.md)                    | 23 tests, 89 files, 14 sitemap URLs and 7,227/29,676 bytes of JS/CSS then. Localized errors, disabled-script walkthroughs and strict language validation remain covered.                                                                                                                                               |
| [UI, UX and accessibility](ui-ux-accessibility-audit.md) | 24 tests then. The incoming 7,718/31,195-byte JS/CSS bundles did not grow. Repeated 63 clean automated scans, four engines, 1,215 Chrome geometry states and 100 accessibility scores. This audit expanded Lighthouse to six routes and both device presets with live requests. LinkedIn and Streamlit remain blocked. |

### Repository hygiene and remaining technical debt

No tracked build directory, loose browser captures, local environment file, log or dependency directory was found. The compressed portable snapshot is an intentional exception. The existing audit reports and `docs/ui-ux-evidence/` are handoff material. Preserve them when preparing a future commit. Review the previously untracked reports alongside this one so local documentation links remain valid.

`.gitignore` covers `.astro/`, `dist/`, `offline/`, `.vercel/`, dependencies, local environment files and logs. No obvious unused direct dependency or dead client branch was found by inspection and diagnostics. Keep the build, linting, browser, type, favicon and test tools available. Runtime coverage remains partial. The portable exporter overlays its destination, so compare against a fresh output when retiring pages. Keep the offline snapshot synchronized. Review the avatar source, gallery derivatives and third-party data costs separately.

Local evidence is under `.astro/production-audit/` and is excluded from Git and the public build. It includes the before/after builds, raw Lighthouse JSON, metric summaries, interaction traces, SEO inventory, response results, browser checks and screenshots. Existing browser captures and the prior offline directory were copied aside first. The previous audit folders were preserved. The four isolated tool installations used for Lighthouse, browsers, Node 26 and the clean install were removed after verification, freeing about 974 MB. Do not publish raw diagnostics or browser profiles.

## Manual iPhone checklist

**NOT TESTED on hardware.** Use an iPhone 14 Pro Max in Safari and record iOS, browser version, network and orientation.

- [ ] Check the browser bars expanded and collapsed, safe areas, portrait, landscape and pinch zoom. Confirm that menu and dialog close buttons remain reachable.
- [ ] Tap the theme and language controls during the sky transition. Reload, change iOS appearance and reopen a shared link in another language. Check Reduce Motion and the scene pause control.
- [ ] Open the archive, follow project neighbors, swipe back and forward, and verify scroll position. Try the clinic gallery, expansion, rotation, exit and restored focus.
- [ ] Switch the clinic story to Thai, choose a booking seat and inspect all diagram steps. Use VoiceOver and enlarged text to check order, labels, state and focus.
- [ ] Play YouTube with sound and captions. Try a harmless translation once Streamlit is awake. Block connectivity and make sure the reading path is discoverable. Open the CV, social profiles and a localized error URL.
- [ ] Record responsiveness with a suitable profiler or field instrumentation. Include a low-power or constrained-network pass and inspect favicon behavior in Safari.

## Pre-deployment checklist

- [ ] Resolve the three release decisions in the executive summary. Review the full working tree, including prior unstaged changes, report links and the snapshot.
- [ ] On the exact release revision, run a clean locked install, `npm.cmd run validate`, `npm.cmd run offline` and both browser channels. Recheck advisories and verify the built Node major, production origin, `dist/` contents and analytics setting.
- [ ] When authorized, verify the candidate on Vercel. Test all localized links, slash redirects, missing paths, cache headers, compression and security policies. Keep preview URLs out of metadata. Retest Lighthouse with normal requests.
- [ ] Complete the phone checks, LinkedIn verification and live translator test. Record unresolved provider limitations and confirm local alternatives remain usable.
- [ ] Identify the previous known-good production deployment, verify rollback access and record domain, proxy, environment and cache settings. Obtain release authorization.

## Post-deployment verification checklist

- [ ] Confirm HTTPS, the expected host, one-way redirects, query preservation, no loops and no mixed content. Fetch all 24 pages, real unknown paths and representative slashless URLs. Check the requested home tab title.
- [ ] Fetch robots, sitemap, all 14 canonical URLs, the social JPEG, CV, favicon variants, fonts, CSS and JS. Check content types, hashes and freshness through the proxy. Verify reciprocal alternates and the ten excluded pages.
- [ ] Inspect response headers and browser errors. Confirm analytics delivery once per intended visit. Exercise playback, translation, unavailable-provider links, navigation, language and theme persistence on desktop and phone.
- [ ] Repeat the same Lighthouse routes and interaction sequences. Monitor 404s, loading failures and real-user p75 LCP, CLS and INP by device as data accumulates. Verify discovery and indexing through the owner’s search tooling.

## Rollback procedure

This is a proposed procedure for an authorized operator. **NOT TESTED** against production.

1. If primary routes, assets, navigation or downloads fail, redirects loop, or sensitive material appears, pause promotion. Record the deployment ID, failing URLs, headers, timestamps and last known-good version. Escalate any exposure separately.
2. In the Vercel project, use [Instant Rollback](https://vercel.com/docs/instant-rollback) to select the verified prior production deployment available on the plan. Check the target and domains before confirming. If unavailable, use the project’s approved known-good deployment recovery path.
3. Verify the domain assignment and any independently managed Cloudflare redirects or cached files. Restore changed external settings separately with authorization and invalidate affected stale assets if required. Check the restored release against its own route inventory.
4. Repeat the critical HTTP, download, navigation and analytics checks. Record the recovery. Automatic production domain assignment can remain paused after rollback. Promote a corrected, validated deployment only after approval.
