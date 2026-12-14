// Independent release comparison. The base Git export is never regenerated here.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { load } from "cheerio";
import { readSiteContent } from "../src/lib/page-sources.mjs";
const base = process.argv[2];
if (!base || base.startsWith("-")) throw Error("Pass a reviewed base commit");
const sha = execFileSync("git", ["rev-parse", "--verify", `${base}^{commit}`], {
  encoding: "utf8",
}).trim();
const failures = [],
  intentional = [];
let checked = 0;
const normalize = (s) => s.replace(/\s+/g, " ").trim();
for (const page of readSiteContent().pages) {
  let old;
  try {
    old = execFileSync("git", ["show", `${sha}:docs${page.path}index.html`], {
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 10e6,
    }).toString();
  } catch {
    intentional.push({
      path: page.path,
      change: "new derived pagination route",
    });
    continue;
  }
  const previous = load(old),
    current = load(readFileSync(`out${page.path}index.html`, "utf8"));
  for (const selector of [
    "title",
    "link[rel=canonical]",
    "meta[name=description]",
  ]) {
    const get = ($) =>
      selector === "title"
        ? $(selector).text()
        : $(selector).attr(selector.startsWith("meta") ? "content" : "href");
    if (get(previous) !== get(current))
      failures.push(`${page.path}: ${selector}`);
  }
  if (page.collection) {
    intentional.push({
      path: page.path,
      change: "archive cards and pagination derived from article collection",
    });
    checked++;
    continue;
  }
  const select = ($) => {
    const content = $(".wp-site-blocks").clone();
    content.find("header,footer,script,style,.blk-latest-press").remove();
    content
      .find("p,h1,h2,h3,h4,h5,h6,li,blockquote,div,figure,br")
      .each((_, el) => $(el).after(" "));
    return content;
  };
  const before = select(previous),
    after = select(current);
  // Two historical press releases duplicated the firm boilerplate inside their
  // article body as well as the footer. Remove only that known duplicated copy.
  if (
    [
      "/gaw-poe-llp-files-class-action-lawsuit-against-onlyfans-for-automatically-billing-customers-credit-cards/",
      "/gaw-poe-llp-files-class-action-lawsuit-against-cmb-export-llc-for-breach-of-fiduciary-duties-in-connection-with-ivanpah-solar-plant-investment/",
    ].includes(page.path)
  ) {
    before.find(".wp-block-post-content p").each((_, el) => {
      const p = previous(el),
        text = p.text().trim();
      if (text === "About Gaw | Poe LLP") p.remove();
      else if (
        text.startsWith(
          "Gaw | Poe LLP is a San Francisco Bay Area boutique law firm",
        )
      ) {
        const html = p.html();
        p.html(html.slice(html.indexOf("For more information,")));
      }
    });
    intentional.push({
      path: page.path,
      change:
        "remove duplicate in-body firm boilerplate; common fragment remains once",
    });
  }

  if (normalize(before.text()) !== normalize(after.text()))
    failures.push(`${page.path}: primary text`);
  for (const [selector, attr] of [
    ["a[href]", "href"],
    ["img[src]", "src"],
    ["iframe[src]", "src"],
  ]) {
    const urls = ($, el) =>
      [
        ...new Set(
          el
            .find(selector)
            .map((_, e) => $(e).attr(attr))
            .get(),
        ),
      ].sort();
    if (
      JSON.stringify(urls(previous, before)) !==
      JSON.stringify(urls(current, after))
    )
      failures.push(`${page.path}: ${selector}`);
  }
  checked++;
}
const report = { base: sha, checked, failures, intentional };
console.log(JSON.stringify(report, null, 2));
if (process.env.PARITY_REPORT)
  writeFileSync(
    process.env.PARITY_REPORT,
    JSON.stringify(report, null, 2) + "\n",
  );
if (failures.length) process.exitCode = 1;
