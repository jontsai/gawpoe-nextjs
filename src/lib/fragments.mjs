import { load } from "cheerio";
/** Shared presentation only. Navigation state derives from the URL, not captured IDs. */
export function renderPageHtml(page, fragments) {
  fragments = { ...fragments, ...page.generatedFragments };
  return page.html.replace(/<!--fragment:([a-z0-9-]+)-->/g, (_, name) => {
    if (!Object.hasOwn(fragments, name))
      throw Error(`Missing shared fragment: ${name}`);
    if (!["header", "footer"].includes(name)) return fragments[name];
    const $ = load(fragments[name], null, false);
    $("a[href]").each((_, el) => {
      if ($(el).attr("href") === page.path) {
        $(el).attr("aria-current", "page");
        $(el).closest("li").addClass("current-menu-item");
      }
    });
    return $.html();
  });
}
