import { readFileSync, writeFileSync } from "node:fs";
import { load } from "cheerio";
import { sitemapInventory } from "../src/lib/sitemap-inventory.mjs";
const inventory = sitemapInventory();
for (const url of inventory.childSitemaps) {
  const file = "public" + new URL(url).pathname;
  const $ = load(readFileSync(file, "utf8"), { xml: true });
  const present = new Set(
    $("loc")
      .map((_, e) => $(e).text())
      .get(),
  );
  for (const route of inventory.routes.filter((r) => r.sitemap === url))
    if (!present.has(route.sourceUrl)) {
      const element = $("<url><loc></loc></url>");
      element.find("loc").text(route.sourceUrl);
      $("urlset").append(element);
    }
  const dates = new Map(
    inventory.routes.map((route) => [route.sourceUrl, route.lastModified]),
  );
  $("url").each((_, element) => {
    const date = dates.get($(element).find("loc").text());
    $(element).find("lastmod").remove();
    if (date) $(element).append($("<lastmod></lastmod>").text(date));
  });
  writeFileSync(file, $.xml());
}
