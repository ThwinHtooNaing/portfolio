# Thwin Htoo Naing · Portfolio

Astro static pages, TypeScript content and a hand-drawn SVG landscape. A small browser script controls appearance, the illustration, technical walkthroughs and the screenshot gallery.

## Local preview

Use Node 24.13 or newer. Run `npm test` and `npm run offline` without installing dependencies. Open `offline/index.html`. The portable preview uses system fonts and relative file links. Analytics are excluded.

For the full development server run `npm install`, then `npm run dev`. Run `npm run build` followed by `npm run preview` to inspect the production output in `dist/`. Deploy with the Astro preset. The canonical host is https://thwinhtoonaing.me.

## Editing

- `src/content/site.ts` contains interface labels, language choices, skills, contact links and gallery captions.
- `src/content/projects.ts` contains summaries, case studies and interactive flow steps. Each project has an English story. Add a story under the same key for another supported language to publish its translation. Optional `articles` entries accept a title and a published URL.
- `src/render.ts` generates the same markup for Astro and the offline preview. Text comes from trusted repository content. Escape untrusted inputs before connecting an external CMS.
- `src/ui/landscape.mjs` and `src/ui/art.ts` draw the artwork. Theme tokens and motion rules live in `public/portfolio.css`. Screenshots and CV stay at their original public URLs.
- The URL selects the interface language. Missing article translations use English with a notice, a canonical link to the English page and no indexing. Only genuine translations enter the sitemap.

## Review before merging

Keep changes on `feature/portfolio-v2`. Verify phone and desktop layouts, all three appearance modes, keyboard focus, reduced motion, project languages, downloadable CV and links in the browser. Review Japanese and Thai copy. Merge only after approval.
