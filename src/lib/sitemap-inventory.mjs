import path from "node:path";
import { readFileSync } from "node:fs";
import { readSiteContent } from "./page-sources.mjs";
export function sitemapInventory(root = process.cwd()) {
  const original = JSON.parse(
    readFileSync(path.join(root, "src/data/wp-sitemap.json"), "utf8"),
  );
  const routes = new Map(original.routes.map((r) => [r.path, r]));
  const content = readSiteContent(root);
  for (const article of content.articles)
    if (!routes.has(article.path))
      routes.set(article.path, {
        path: article.path,
        sourceUrl: "https://www.gawpoe.com" + article.path,
        sitemap: "https://www.gawpoe.com/wp-sitemap-posts-post-1.xml",
      });
  const pages = new Map(content.pages.map((page) => [page.path, page]));
  const result = {
    ...original,
    routes: [...routes.values()].map((route) => ({
      ...route,
      ...(pages.get(route.path)?.lastModified
        ? { lastModified: pages.get(route.path).lastModified }
        : {}),
    })),
  };
  return result;
}
