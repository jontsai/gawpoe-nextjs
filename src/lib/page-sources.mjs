import { readFileSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import {
  renderArticle,
  pressList,
  latestPress,
  archiveCards,
  escapeHtml,
} from "./content-renderer.mjs";
const common = ["title", "description", "layout", "legacy", "updated"];
const articleKeys = [
  ...common,
  "seoTitle",
  "date",
  "dateLabel",
  "pressTitle",
  "image",
  "thumbnail",
  "imageLayout",
  "imageCaption",
  "author",
  "excerpt",
  "archiveImage",
  "archiveDateLabel",
  "order",
  "sidebarOrder",
];
const pageKeys = [...common, "collection", "author", "page", "person"];
function requireString(data, key, file) {
  if (
    typeof data[key] !== "string" ||
    (key !== "description" && !data[key].trim())
  )
    throw Error(`${file}: ${key} must be a string`);
}
export function parseSource(
  source,
  file,
  { article = false, layouts = {}, authors = {} } = {},
) {
  if (!source.startsWith("---\n"))
    throw Error(`${file}: missing YAML frontmatter`);
  const { data, content } = matter(source);
  for (const key of Object.keys(data))
    if (!(article ? articleKeys : pageKeys).includes(key))
      throw Error(`${file}: unknown field ${key}`);
  for (const key of ["title", "description", "layout"])
    requireString(data, key, file);
  if (!Object.hasOwn(layouts, data.layout))
    throw Error(`${file}: unknown layout ${data.layout}`);
  if (article && data.layout !== "article")
    throw Error(`${file}: article layout required`);
  if (article) {
    if (
      typeof data.date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(data.date) ||
      Number.isNaN(Date.parse(data.date))
    )
      throw Error(`${file}: invalid date (quote YYYY-MM-DD)`);
    if (
      new Date(data.date.slice(0, 10) + "T12:00:00Z")
        .toISOString()
        .slice(0, 10) !== data.date.slice(0, 10)
    )
      throw Error(`${file}: invalid calendar date`);
    for (const key of [
      "seoTitle",
      "dateLabel",
      "pressTitle",
      "imageCaption",
      "excerpt",
      "archiveDateLabel",
    ])
      if (data[key] !== undefined && typeof data[key] !== "string")
        throw Error(`${file}: ${key} must be a string`);
    if (data.imageLayout && !["compact", "wide"].includes(data.imageLayout))
      throw Error(`${file}: invalid imageLayout`);
    for (const key of ["image", "thumbnail", "archiveImage"])
      if (data[key]) {
        const image = data[key];
        if (typeof image !== "object" || Array.isArray(image))
          throw Error(`${file}: ${key} must be an image object`);
        for (const name of Object.keys(image))
          if (
            !["src", "alt", "width", "height", "srcset", "sizes"].includes(name)
          )
            throw Error(`${file}: unknown image field ${name}`);
        if (
          typeof image.src !== "string" ||
          !image.src.startsWith("/") ||
          image.src.startsWith("//") ||
          typeof image.alt !== "string"
        )
          throw Error(`${file}: invalid local image or missing alt`);
        for (const dim of ["width", "height"])
          if (
            image[dim] !== undefined &&
            (!Number.isInteger(image[dim]) || image[dim] < 1)
          )
            throw Error(`${file}: invalid image ${dim}`);
      }
    if (
      data.order !== undefined &&
      (!Number.isFinite(data.order) || data.order < 0)
    )
      throw Error(`${file}: invalid order`);
  }
  if (data.updated !== undefined) validateUpdated(data.updated, file);
  if (data.person !== undefined) requireString(data, "person", file);
  if (data.author && !Object.hasOwn(authors, data.author))
    throw Error(`${file}: unknown author ${data.author}`);
  if (data.collection && !["author", "category"].includes(data.collection))
    throw Error(`${file}: invalid collection`);
  if (
    data.page !== undefined &&
    (!Number.isInteger(data.page) || data.page < 1)
  )
    throw Error(`${file}: invalid page`);
  if (!content.trim()) throw Error(`${file}: empty content`);
  return { data, content };
}
export function validateUpdated(value, file) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    Number.isNaN(Date.parse(value)) ||
    new Date(value).toISOString().slice(0, 10) !== value
  )
    throw Error(`${file}: invalid updated date (quote YYYY-MM-DD)`);
}
export function readSiteContent(root = process.cwd()) {
  const dir = path.join(root, "src/content");
  const layouts = JSON.parse(
    readFileSync(path.join(dir, "templates/layouts.json"), "utf8"),
  );
  const authors = JSON.parse(
    readFileSync(path.join(dir, "authors.json"), "utf8"),
  );
  const pages = [],
    articles = [];
  function walk(directory, article = false) {
    if (!existsSync(directory)) return;
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      if (entry.isSymbolicLink()) throw Error(`Symlink in content: ${file}`);
      if (entry.isDirectory()) {
        walk(file, article);
        continue;
      }
      if (entry.name === "page.json") throw Error(`Retired page.json: ${file}`);
      if (!entry.name.endsWith(article ? ".md" : ".html")) continue;
      if (!article && entry.name !== "index.html")
        throw Error(`Pages must use index.html: ${file}`);
      const { data, content } = parseSource(readFileSync(file, "utf8"), file, {
        article,
        layouts,
        authors,
      });
      const relative = path
        .relative(path.join(dir, article ? "articles" : "pages"), file)
        .split(path.sep)
        .join("/");
      const slug = article
        ? relative.replace(/\.md$/, "")
        : relative.replace(/(?:^|\/)index\.html$/, "");
      const route = slug ? `/${slug}/` : "/";
      const presentation = layouts[data.layout];
      const page = {
        ...presentation,
        ...data,
        path: route,
        headline: data.title,
        title: data.seoTitle || data.title,
        content,
        sourceFilePath: file,
      };
      if (article) {
        page.html = renderArticle(page, root);
        articles.push(page);
      } else page.html = content;
      pages.push(page);
    }
  }
  walk(path.join(dir, "articles"), true);
  walk(path.join(dir, "pages"));
  // Existing editorial ordering is explicit; new unranked articles appear first, newest first.
  articles.sort(
    (a, b) =>
      (a.order ?? -1) - (b.order ?? -1) ||
      b.date.slice(0, 10).localeCompare(a.date.slice(0, 10)) ||
      a.path.localeCompare(b.path),
  );
  for (const prototype of [...pages].filter(
    (p) => p.collection && p.page === 1,
  )) {
    const count = articles.filter(
      (a) => prototype.collection !== "author" || a.author === prototype.author,
    ).length;
    for (let number = 2; number <= Math.ceil(count / 10); number++) {
      const route = prototype.path + "page/" + number + "/";
      if (!pages.some((p) => p.path === route))
        pages.push({
          ...prototype,
          path: route,
          page: number,
          title: prototype.title.replace(" – ", " – Page " + number + " – "),
        });
    }
  }
  if (new Set(pages.map((p) => p.path)).size !== pages.length)
    throw Error("Duplicate content route");
  for (const p of pages) {
    if (p.collection) {
      const list = articles.filter(
        (a) => p.collection !== "author" || a.author === p.author,
      );
      // Preserve the existing archive URLs; each page shows ten records.
      p.html = p.html.replace(
        "<!--collection:archive-->",
        archiveCards(list.slice((p.page - 1) * 10, p.page * 10), root, authors),
      );
      const base = p.path.replace(/page\/\d+\/$/, "");
      const count = Math.ceil(list.length / 10);
      let nav = Array.from({ length: count }, (_, i) => i + 1)
        .map((n) =>
          n === p.page
            ? `<span aria-current="page" class="page-numbers current">${n}</span>`
            : `<a class="page-numbers" href="${escapeHtml(n === 1 ? base : base + "page/" + n + "/")}">${n}</a>`,
        )
        .join(" ");
      if (p.page > 1)
        nav =
          `<a class="wp-block-query-pagination-previous" href="${p.page === 2 ? base : base + "page/" + (p.page - 1) + "/"}">Previous Page</a> ` +
          nav;
      if (p.page < count)
        nav += ` <a class="wp-block-query-pagination-next" href="${base + "page/" + (p.page + 1) + "/"}">Next Page</a>`;
      p.html = p.html.replace(
        /<nav\b[^>]*wp-block-query-pagination[^>]*>[\s\S]*?<\/nav>/,
        `<nav class="wp-block-query-pagination is-layout-flex" aria-label="Pagination">${nav}</nav>`,
      );
    }
    p.html = p.html.replace("<!--collection:press-->", pressList(articles));
    p.generatedFragments = { "latest-press": latestPress(articles, p.path) };
  }
  const site = JSON.parse(readFileSync(path.join(dir, "site.json"), "utf8"));
  validateUpdated(site.updated, "site.json");
  const latestArticleUpdate = articles
    .flatMap((a) => [a.updated, a.date.slice(0, 10)].filter(Boolean))
    .sort()
    .at(-1);
  for (const page of pages) {
    // Shared contact/navigation updates affect every page. Never use build time.
    const dates = [site.updated, page.updated, page.date?.slice(0, 10)];
    if (
      page.collection ||
      page.path === "/press/" ||
      page.html.includes("<!--fragment:latest-press-->")
    )
      dates.push(latestArticleUpdate);
    page.lastModified = dates.filter(Boolean).sort().at(-1);
  }
  return {
    ...site,
    pages: pages.sort((a, b) => a.path.localeCompare(b.path)),
    articles,
  };
}
