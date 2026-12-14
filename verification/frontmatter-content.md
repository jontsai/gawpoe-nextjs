# Frontmatter refactor verification

Baseline: merged image correction `035d576a7cc9583369e13d85a9995bd3977076d3`.

- 95 Markdown articles, 40 colocated frontmatter/HTML pages; all 135 existing routes retained.
- One additional derived category pagination route covers the complete 95-article collection.
- No `page.json` files, persisted content checksums, captured link inventories, or per-page fragment/layout-ID bindings.
- One shared article template and firm blurb. An edit-propagation test verifies the blurb changes on all 95 articles and occurs once per article.
- 25 content/schema tests; 36 desktop/mobile browser checks; build, lint and typecheck pass.
- Independent comparison against the baseline export: no unexplained title, description, canonical, primary text, primary-image, embed or link differences across 135 existing routes.
- Intentional differences: archives now derive from the full article collection, including newly published stories; one extra pagination route; two old releases lose a duplicated in-body firm blurb while keeping the common footer blurb, contact details and source links.
- Eight representative routes at 1440px and 390px were compared against the baseline: header, page-title, primary-content and footer bounds match within 1px. Screenshots use deterministic animation settings and exclude external video/widget loading; embed URLs and media loading have separate assertions.

The existing site's CSS and custom-page visual markup remain presentation compatibility code. This is not a visual redesign or a claim that all historical WordPress class names have been removed. Authoring metadata contains no such implementation details.
