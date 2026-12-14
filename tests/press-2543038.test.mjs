import { readSiteContent } from "../src/lib/page-sources.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { load } from "cheerio";
const route = "/5-hour-energy-sellers-ask-9th-circ-to-revive-antitrust-fight/";
const title = "5-Hour Energy Sellers Ask 9th Circ. To Revive Antitrust Fight";
test("Law360 2543038 has one route, verified copy, metadata and press links", () => {
  const capture = readSiteContent();
  assert.equal(capture.pages.filter((p) => p.path === route).length, 1);
  const $ = load(readFileSync(`out${route}index.html`));
  assert.equal($(".wp-block-post-title").text(), title);
  assert.match($(".wp-block-post-content").text(), /October 27, 2026/);
  assert.equal(
    $(".wp-block-post-content a")
      .filter((_, el) => $(el).text() === "Read more")
      .attr("href"),
    "https://www.law360.com/california/articles/2543038",
  );
  assert.doesNotMatch(
    $(".wp-block-post-content").text(),
    /Randolph|Randy|Gaw|Poe/,
  );
  const image = $(".wp-site-blocks > .wp-block-post-featured-image img");
  assert.equal(
    image.attr("src"),
    "/images/press/james-r-browning-courthouse.webp",
  );
  assert.equal($(".wp-block-post-content img").length, 0);
  assert.equal(image.attr("style"), "object-fit:cover;");
  assert.equal(image.attr("width"), "1844");
  assert.equal(image.attr("height"), "930");
  assert.match(image.attr("alt"), /James R. Browning/);
  assert.match($(".press-photo-credit").text(), /Sanfranman59 \/ Mike Hofmann/);
  assert.equal(
    $(".press-photo-credit a").last().attr("href"),
    "https://creativecommons.org/licenses/by-sa/4.0/",
  );
  assert.match($(".press-photo-credit").text(), /Converted to WebP; no crop/);
  assert.equal($("figcaption").length, 0);
  assert.equal($(".wp-block-post-content > .press-photo-credit").length, 1);
  assert.match(
    $(".press-photo-credit").text(),
    /Illustrative courthouse photograph/,
  );
  assert.equal($(".blk-about-gaw-poe").length, 1);
  for (const page of capture.pages) {
    const fragment = load(page.generatedFragments["latest-press"]);
    assert.equal(
      fragment(`a[href="${route}"] img`).attr("src"),
      "/images/press/james-r-browning-courthouse.webp",
    );
  }
  const press = load(readFileSync("out/press/index.html"));
  assert.equal(
    press(`a.wp-block-latest-posts__post-title[href="${route}"]`).length,
    1,
  );
  const item = press(".wp-block-latest-posts__list > li").filter(
    (_, el) => press(el).find(`a[href="${route}"]`).length > 0,
  );
  assert.equal(
    item.find(".wp-block-latest-posts__featured-image img").attr("src"),
    "/images/press/james-r-browning-courthouse.webp",
  );
  assert.equal(
    item.find(".wp-block-latest-posts__featured-image a").attr("href"),
    route,
  );
});
