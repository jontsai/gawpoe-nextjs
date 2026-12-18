# Gaw | Poe LLP

Static Next.js website for [www.gawpoe.com](https://www.gawpoe.com/).

## Develop and verify

Node.js 22 or newer:

```sh
npm ci
npm run dev
npm run lint
npm run build
npm test
npm run typecheck
npx playwright install chromium
npm run test:browser
```

`npm run build` exports to `out/` and copies the publication output to `docs/`.
GitHub Pages publishes `docs/` from merged `master`. A branch build is not a
production deployment. `npm run preview` serves the export locally.

## Add or edit an article

Each article is one Markdown file in `src/content/articles/`. Its filename defines
its permanent URL: `clear-eyes-case.md` becomes `/clear-eyes-case/`. Do not rename
an existing file without adding a permanent redirect.

```markdown
---
title: Oral arguments in the Clear Eyes case
description: A brief search-engine description.
layout: article
date: "2026-12-14"
image:
  src: /images/clear-eyes.jpg
  alt: Clear Eyes eye drops
  width: 1000
  height: 667
imageLayout: compact
thumbnail:
  src: /images/clear-eyes-thumbnail.jpg
  alt: Clear Eyes eye drops
  width: 300
  height: 200
---

The article's **content** goes here, with [links](https://example.com).
```

- `title`, `description`, `layout` and quoted ISO `date` are required. Unknown
  fields, invalid dates, missing image alt text, and unknown authors/layouts fail
  the build with the source filename.
- Optional `seoTitle` preserves a different browser/search title. `pressTitle`
  overrides the listing title; otherwise both derive from `title`.
- Optional `dateLabel` and `archiveDateLabel` preserve editorial display wording.
  `date` is the listing/publication date, not necessarily an event date in the
  article body. Existing source discrepancies are preserved, not silently guessed.
- `image` is the article hero; `thumbnail` falls back to it. `archiveImage` is an
  optional archive-specific crop. Image objects accept `src`, `alt`, `width`,
  `height`, `srcset` and `sizes`. Assets are local under `public/`.
- `imageLayout: compact` keeps a hero within 640px width / 360px height.
- `author` refers to `src/content/authors.json`; `excerpt` is the archive summary.
- Optional `order` preserves existing editorial listing order, lowest first.
  New articles without an order appear before ranked articles, newest first.
  No other files need renumbering when adding an article. Optional `sidebarOrder`
  overrides only sidebar placement (preserving an existing featured story).
- Plain prose uses Markdown. Special media/credited figures may use readable
  HTML; no MDX/JavaScript execution is needed to author an article.

The loader derives the article route, Press listing, six-item sidebar, category
and author archives, pagination, and new article sitemap entries from this one
collection. Do not copy article cards into another page or fragment.

## One firm blurb, everywhere

Edit **`src/content/fragments/about-firm.html`** once. The shared
`src/content/templates/article.html` inserts it exactly once in every article.
Never paste the blurb into an article body. Tests check both single insertion and
that changing the fragment updates all articles.

## Custom pages and presentation

Custom pages use `src/content/pages/<route>/index.html`, with YAML frontmatter at
the top and their readable HTML below. The directory defines the URL; the home
page is `src/content/pages/index.html`.

```html
---
title: About Gaw | Poe LLP
description: Meet the firm.
layout: about
---

<!-- page-specific markup; shared fragment markers are supported -->
```

Presentation belongs to `src/content/templates/` and shared fragments, not
article metadata. The small `layouts.json` registry selects styles and body
classes for named layouts. It contains no per-page fragment bindings or generated
layout IDs. Header/footer navigation state derives from the current URL.

The refactor deliberately retains the existing site's visual CSS and its class
names inside presentation templates/custom-page HTML. This is a content-system
refactor, not a visual redesign. Existing custom layouts retain their stylesheet;
articles share one stylesheet, with shared header/footer rules in `chrome.css`.
There are no `page.json` files and no stored text-hash/link-list contracts.

## Release verification

```sh
node scripts/check-content-parity.mjs REVIEWED_BASE_COMMIT
```

This independently compares titles, descriptions, canonicals, primary text,
images, embeds and links against a reviewed committed export. It reports the
intentional derived-archive changes and two duplicate boilerplate removals
separately. Browser tests cover responsive layout, navigation and media. Inspect
production/dev screenshots as well; source-derived checks alone cannot approve
editorial changes or visual fidelity.

Legacy WordPress URLs, feeds, redirects and media paths remain supported. The
historical sitemap inventory provides a compatibility floor; new article URLs
are added automatically. Capture/import commands remain disabled: production is
an output, never an authoring source.

## Search metadata and honest freshness

`src/content/site.json` owns the firm identity used in JSON-LD and the shared
footer. Keep it aligned with the visible Contact page when details change.
Attorney biography frontmatter uses `person` for the person's displayed name.
Person metadata deliberately omits unverified external identity links and claims.
Article metadata uses existing titles, dates and images; legacy CMS uploader IDs
are not treated as verified authors. No fabricated ratings or legal specialties
are added. JSON-LD is rendered into static HTML with script-safe serialization.

Optional quoted `updated: "YYYY-MM-DD"` frontmatter records a substantive page
revision. The site's `updated` date records a substantive shared-content change
(such as footer contact/navigation), not deployment or build time. It affects all
pages; page/article dates can advance it. Press/archive/sidebar pages also track
article revisions. Both sitemap families use these dates. Do not change dates
merely to signal freshness, and do not represent these as attorney review dates.
