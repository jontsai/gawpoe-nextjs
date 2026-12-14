import { readFileSync } from "node:fs";
import path from "node:path";
import { marked } from "marked";
export const escapeHtml = (value = "") =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const attr = escapeHtml;
export function imageHtml(image, extra = "") {
  if (!image) return "";
  return `<img ${Object.entries(image)
    .filter(([k]) =>
      ["src", "alt", "width", "height", "srcset", "sizes"].includes(k),
    )
    .map(([k, v]) => `${k}="${attr(v)}"`)
    .join(" ")} decoding="async" ${extra}>`;
}
export function articleHero(article) {
  if (!article.image) return "";
  const compact = article.imageLayout === "compact";
  return `<figure class="aligncenter wp-block-post-featured-image"${compact ? ' style="max-width:640px;width:calc(100% - 64px);margin:100px auto 1em;"' : ""}>${imageHtml(article.image, compact ? 'style="object-fit:contain;max-height:360px;"' : 'style="object-fit:cover;"')}${article.imageCaption ? `<figcaption>${article.imageCaption}</figcaption>` : ""}</figure>`;
}
export function pressList(articles, { compact = false, current = "" } = {}) {
  return `<ul class="wp-block-latest-posts__list is-grid columns-${compact ? 2 : 4} has-dates ${compact ? "alignfull" : "alignwide blk-latest-press"} wp-block-latest-posts">${articles.map((a) => `<li><div class="wp-block-latest-posts__featured-image aligncenter"><a href="${attr(a.path)}">${imageHtml(a.thumbnail || a.image, 'loading="lazy"')}</a></div><a class="wp-block-latest-posts__post-title" href="${attr(a.path)}"${a.path === current ? ' aria-current="page"' : ""}>${escapeHtml(a.pressTitle || a.headline)}</a><time datetime="${attr(a.date)}" class="wp-block-latest-posts__post-date">${escapeHtml(a.dateLabel || formatDate(a.date))}</time></li>`).join("\n")}</ul>`;
}
export const latestPress = (articles, current) =>
  `<div class="wp-block-group blk-latest-press has-global-padding is-layout-constrained wp-block-group-is-layout-constrained"><h4 class="wp-block-heading h-standard">Latest Press</h4>${pressList([...articles].sort((a, b) => (a.sidebarOrder ?? a.order ?? -1) - (b.sidebarOrder ?? b.order ?? -1)).slice(0, 6), { compact: true, current })}<p class="more"><a href="/press/">More Press</a></p></div>`;
export function formatDate(date, short = false) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: short ? "short" : "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(date.slice(0, 10) + "T12:00:00Z"));
}
export function fillTemplate(template, values) {
  return template.replace(/\{\{([a-zA-Z]+)\}\}/g, (_, key) => {
    if (!(key in values)) throw Error(`Missing template value: ${key}`);
    return values[key];
  });
}
export function renderArticle(article, root) {
  return fillTemplate(
    readFileSync(path.join(root, "src/content/templates/article.html"), "utf8"),
    {
      title: escapeHtml(article.headline),
      hero: articleHero(article),
      content: marked.parse(article.content, { gfm: false, breaks: false }),
    },
  );
}
export function archiveCards(articles, root, authors) {
  const template = readFileSync(
    path.join(root, "src/content/templates/archive-card.html"),
    "utf8",
  );
  return articles
    .map((a) =>
      fillTemplate(template, {
        url: attr(a.path),
        title: escapeHtml(a.headline),
        date: attr(a.date),
        archiveDateLabel: escapeHtml(
          a.archiveDateLabel || formatDate(a.date, true),
        ),
        excerpt: escapeHtml(a.excerpt || a.headline),
        archiveImage: `<a href="${attr(a.path)}">${imageHtml(a.archiveImage || a.image, 'style="width:100%;height:100%;object-fit:cover;" loading="lazy"')}</a>`,
        author: a.author
          ? `<a href="/author/${attr(a.author)}/" class="wp-block-post-author-name__link">${escapeHtml(authors[a.author])}</a>`
          : "",
      }),
    )
    .join("\n");
}
